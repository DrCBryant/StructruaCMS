<?php
declare(strict_types=1);

final class Design
{
    public const DEFAULTS = ['background' => '#f4f7f4', 'text' => '#182821', 'link' => '#1a513e', 'bar' => '#153d30', 'font' => 'system'];

    public static function validate(mixed $design, mixed $version): void
    {
        if (!is_int($version) || $version < 0) throw new DomainException('Invalid design version.');
        if ($design === null) return;
        if (!is_array($design) || count($design) !== count(self::DEFAULTS)
            || array_diff_key($design, self::DEFAULTS) !== [] || array_diff_key(self::DEFAULTS, $design) !== []) {
            throw new DomainException('Invalid design settings.');
        }
        foreach (['background', 'text', 'link', 'bar'] as $key) {
            if (!is_string($design[$key]) || !preg_match('/\A#[a-fA-F0-9]{6}\z/', $design[$key])) {
                throw new DomainException('Choose valid six-digit colors.');
            }
        }
        if (!in_array($design['font'], ['system', 'serif'], true)) throw new DomainException('Choose a valid font.');
    }

    public static function css(?array $design): string
    {
        if ($design === null) return '';
        $font = $design['font'] === 'serif' ? 'Georgia,serif' : 'system-ui,sans-serif';
        return ':root{--site-background:' . $design['background'] . ';--site-text:' . $design['text']
            . ';--site-link:' . $design['link'] . ';--site-bar:' . $design['bar'] . ';--site-font:' . $font . ';}';
    }
}
