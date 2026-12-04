<?php
declare(strict_types=1);

final class ContactForms
{
    public static function networkLimit(array $site): int
    {
        $limit = $site['contactNetworkLimit'] ?? 30;
        if (!is_int($limit) || $limit < 1 || $limit > 60) {
            throw new DomainException('Choose a network limit from 1 to 60 submissions per minute.');
        }
        return $limit;
    }

    public static function reserveSubmission(Store $store, array $site, string $remoteAddress, int $now): void
    {
        $window = intdiv($now, 60);
        $bucket = $store->read('contact-throttle');
        if (($bucket['minute'] ?? -1) !== $window) $bucket = ['schemaVersion' => 1, 'minute' => $window, 'total' => 0, 'networks' => []];

        $address = @inet_pton($remoteAddress);
        if (is_string($address) && strlen($address) === 16) {
            $mapped = str_repeat("\0", 10) . "\xff\xff";
            $address = str_starts_with($address, $mapped) ? substr($address, 12) : substr($address, 0, 8);
        }
        $key = hash_hmac('sha256', $window . ':' . ($address ?: ''), $site['passwordHash']);
        $count = $bucket['networks'][$key] ?? 0;
        if ($count >= self::networkLimit($site) || $bucket['total'] >= 120) {
            throw new DomainException('Please wait before sending another message.');
        }
        $bucket['networks'][$key] = $count + 1;
        ++$bucket['total'];
        $store->write('contact-throttle', $bucket);
    }

    public static function retentionDays(array $site): int
    {
        $days = $site['submissionRetentionDays'] ?? 0;
        $version = $site['submissionRetentionVersion'] ?? 0;
        if (!is_int($days) || $days < 0 || $days > 3650 || !is_int($version) || $version < 0) {
            throw new DomainException('Invalid contact retention settings.');
        }
        return $days;
    }

    public static function retainedSubmissions(array $items, int $days, int $now): array
    {
        if ($days === 0) return $items;
        $cutoff = $now - $days * 86400;
        return array_values(array_filter($items, static fn (array $item): bool => $item['created'] >= $cutoff));
    }

    public static function purgeExpired(Store $store, array $site, int $days, int $now): int
    {
        if ($days === 0) return 0;
        $items = $store->submissions($site);
        $retained = self::retainedSubmissions($items, $days, $now);
        $removed = count($items) - count($retained);
        if ($removed > 0) $store->replaceSubmissions($site, $retained);
        return $removed;
    }

    public static function runRetentionMaintenance(Store $store): ?array
    {
        return $store->locked(function () use ($store): ?array {
            $site = $store->read('site');
            if ($site === null) throw new DomainException('Install the site before running maintenance.');
            $days = self::retentionDays($site);
            if ($days === 0) return null;

            $now = time();
            $result = [
                'schemaVersion' => 1,
                'completedAt' => $now,
                'removed' => self::purgeExpired($store, $site, $days, $now),
            ];
            $store->write('contact-maintenance', $result);
            return $result;
        }, true);
    }

    public static function publishedWidget(Store $store, string $pageId, string $widgetId): ?array
    {
        if (!preg_match('/\A[a-f0-9]{32}\z/', $pageId) || !preg_match('/\A[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}\z/', $widgetId)) return null;
        $page = $store->read('pages/' . $pageId);
        if ($page === null || $page['published'] === null) return null;
        foreach (Layout::blocks($page['published']['layout']) as $block) {
            if ($block['id'] !== $widgetId) continue;
            if ($block['type'] === 'core/global-block') {
                $site = $store->read('site');
                GlobalBlocks::validate($site['globalBlocks'] ?? [], $site['globalBlocksVersion'] ?? 0);
                $reference = $block['attributes']['reference'] ?? '';
                if (!is_string($reference)) return null;
                $block = $site['globalBlocks'][$reference]['block'] ?? null;
            }
            if (is_array($block) && $block['type'] === 'core/contact-form') {
                return blockRegistry()->attributes($block);
            }
        }
        return null;
    }

    public static function choices(string $options): array
    {
        $choices = array_map('trim', preg_split('/\R/u', $options));
        return array_values(array_filter($choices, static fn (string $choice): bool => $choice !== ''));
    }

    public static function validateFields(array $fields): void
    {
        $labels = [];
        foreach ($fields as $field) {
            $label = trim($field['label']);
            if ($label === '' || isset($labels[$label])) throw new DomainException('Additional field labels must be unique and nonempty.');
            $labels[$label] = true;
            if ($field['type'] === 'select') {
                $choices = self::choices($field['options']);
                if ($choices === [] || count($choices) > 20 || count(array_unique($choices)) !== count($choices)) {
                    throw new DomainException('Select fields need up to 20 distinct choices.');
                }
                foreach ($choices as $choice) {
                    if (strlen($choice) > 200) throw new DomainException('A select choice is too long.');
                }
            }
        }
    }

    public static function fieldSignature(array $fields): string
    {
        return hash('sha256', json_encode($fields, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE));
    }

    public static function answers(array $fields, array $request): array
    {
        $answers = [];
        foreach ($fields as $index => $field) {
            $value = trim(field($request, 'extra_' . $index));
            if ($field['type'] === 'checkbox') {
                if ($value !== '' && $value !== 'yes') throw new DomainException('Invalid checkbox response.');
                if ($field['required'] === 'yes' && $value !== 'yes') throw new DomainException('Complete the required fields.');
                $value = $value === 'yes' ? 'Yes' : 'No';
            } else {
                if ($field['required'] === 'yes' && $value === '') throw new DomainException('Complete the required fields.');
                $limit = match ($field['type']) { 'textarea' => 2000, 'email' => 254, default => 200 };
                if (strlen($value) > $limit || preg_match('//u', $value) !== 1
                    || ($field['type'] === 'email' && $value !== '' && !filter_var($value, FILTER_VALIDATE_EMAIL))
                    || ($field['type'] === 'select' && $value !== '' && !in_array($value, self::choices($field['options']), true))) {
                    throw new DomainException('Enter a valid response for ' . $field['label'] . '.');
                }
            }
            $answers[] = ['label' => trim($field['label']), 'type' => $field['type'], 'value' => $value];
        }
        return $answers;
    }

    public static function validateSubmissions(mixed $submissions): void
    {
        if (!is_array($submissions) || !array_is_list($submissions) || count($submissions) > 500) {
            throw new DomainException('Invalid contact submissions.');
        }
        $ids = [];
        foreach ($submissions as $item) {
            if (!is_array($item) || !is_string($item['id'] ?? null)
                || !preg_match('/\A[a-f0-9]{32}\z/', $item['id']) || isset($ids[$item['id']])
                || !is_int($item['created'] ?? null) || $item['created'] < 1
                || (isset($item['receivedOrder']) && (!is_string($item['receivedOrder'])
                    || !preg_match('/\A[0-9]{13}\.[0-9]{6}\z/', $item['receivedOrder'])
                    || (int) substr($item['receivedOrder'], 0, 13) !== $item['created']))
                || !is_string($item['page'] ?? null) || !preg_match('/\A[a-f0-9]{32}\z/', $item['page'])
                || !is_string($item['widget'] ?? null) || !preg_match('/\A[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}\z/', $item['widget'])
                || !is_string($item['form'] ?? null) || trim($item['form']) === '' || strlen($item['form']) > 200
                || !is_string($item['name'] ?? null) || trim($item['name']) === '' || strlen($item['name']) > 200
                || !is_string($item['email'] ?? null) || strlen($item['email']) > 254 || !filter_var($item['email'], FILTER_VALIDATE_EMAIL)
                || !is_string($item['message'] ?? null) || trim($item['message']) === '' || strlen($item['message']) > 4000
                || preg_match('//u', $item['form'] . $item['name'] . $item['message']) !== 1) {
                throw new DomainException('Invalid contact submission.');
            }
            if (array_key_exists('answers', $item)) {
                if (!is_array($item['answers']) || !array_is_list($item['answers']) || count($item['answers']) > 12) {
                    throw new DomainException('Invalid contact submission answers.');
                }
                foreach ($item['answers'] as $answer) {
                    if (!is_array($answer) || !is_string($answer['label'] ?? null) || trim($answer['label']) === ''
                        || strlen($answer['label']) > 120 || !in_array($answer['type'] ?? null, ['text', 'textarea', 'email', 'select', 'checkbox'], true)
                        || !is_string($answer['value'] ?? null) || strlen($answer['value']) > 2000
                        || preg_match('//u', $answer['label'] . $answer['value']) !== 1
                        || ($answer['type'] !== 'textarea' && strlen($answer['value']) > ($answer['type'] === 'email' ? 254 : 200))
                        || ($answer['type'] === 'email' && $answer['value'] !== '' && !filter_var($answer['value'], FILTER_VALIDATE_EMAIL))
                        || ($answer['type'] === 'checkbox' && !in_array($answer['value'], ['Yes', 'No'], true))) {
                        throw new DomainException('Invalid contact submission answer.');
                    }
                }
            }
            $ids[$item['id']] = true;
        }
    }
}
