<?php
declare(strict_types=1);

final class ReusableLayouts
{
    public static function validate(mixed $layouts, mixed $version): void
    {
        if (!is_int($version) || $version < 0 || !is_array($layouts) || count($layouts) > 50) {
            throw new DomainException('Invalid reusable layout library.');
        }
        foreach ($layouts as $id => $item) {
            if (!is_string($id) || !preg_match('/\A[a-f0-9]{32}\z/', $id) || !is_array($item)
                || !is_string($item['title'] ?? null) || trim($item['title']) === ''
                || strlen($item['title']) > 200 || preg_match('//u', $item['title']) !== 1
                || !is_array($item['layout'] ?? null)) {
                throw new DomainException('Invalid reusable layout.');
            }
            Layout::validate($item['layout']);
            if (strlen(json_encode($item['layout'], JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE)) > 500000) {
                throw new DomainException('Reusable layout is too large.');
            }
        }
    }

    public static function validateRegions(mixed $regions, array $layouts): void
    {
        if (!is_array($regions) || array_diff(array_keys($regions), ['header', 'footer']) !== []) {
            throw new DomainException('Invalid theme regions.');
        }
        foreach ($regions as $id) {
            if (!is_string($id) || !isset($layouts[$id])) throw new DomainException('Choose a saved layout for each region.');
            foreach (Layout::allBlocks($layouts[$id]['layout']) as $block) {
                if (in_array($block['type'], ['core/contact-form', 'core/global-block'], true)) {
                    throw new DomainException('Theme regions cannot contain contact forms or global blocks.');
                }
            }
        }
    }

    public static function mediaUsage(array $layouts): array
    {
        $usage = [];
        foreach ($layouts as $id => $item) {
            foreach (Media::references($item['layout']) as $mediaId) $usage[$mediaId][$id] = true;
        }
        return $usage;
    }
}
