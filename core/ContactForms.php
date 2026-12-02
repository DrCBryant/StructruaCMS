<?php
declare(strict_types=1);

final class ContactForms
{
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
            $ids[$item['id']] = true;
        }
    }
}
