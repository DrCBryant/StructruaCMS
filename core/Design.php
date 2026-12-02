<?php
declare(strict_types=1);

final class Design
{
    public const DEFAULTS = ['background' => '#f4f7f4', 'text' => '#182821', 'link' => '#1a513e', 'bar' => '#153d30', 'font' => 'system'];

    public const TOKENS = [
        'textSize' => ['Text size', '--site-text-size', ['Small' => '.9375rem', 'Standard' => '1rem', 'Large' => '1.125rem']],
        'layoutGap' => ['Layout gap', '--site-layout-gap', ['Compact' => '.5rem', 'Standard' => '1rem', 'Spacious' => '2rem']],
        'phoneGap' => ['Phone layout gap', '--site-phone-gap', ['Compact' => '.5rem', 'Standard' => '1rem', 'Spacious' => '2rem']],
        'borderRadius' => ['Panel corners', '--site-panel-radius', ['Square' => '0', 'Soft' => '.5rem', 'Rounded' => '1rem']],
        'shadow' => ['Panel shadow', '--site-panel-shadow', ['None' => 'none', 'Soft' => '0 .25rem 1rem rgb(0 0 0 / .12)']],
    ];

    public static function validate(mixed $design, mixed $version): void
    {
        if (!is_int($version) || $version < 0) throw new DomainException('Invalid design version.');
        if ($design === null) return;
        if (!is_array($design) || array_diff_key($design, self::DEFAULTS, self::TOKENS) !== []
            || array_diff_key(self::DEFAULTS, $design) !== []) {
            throw new DomainException('Invalid design settings.');
        }
        foreach (['background', 'text', 'link', 'bar'] as $key) {
            if (!is_string($design[$key]) || !preg_match('/\A#[a-fA-F0-9]{6}\z/', $design[$key])) {
                throw new DomainException('Choose valid six-digit colors.');
            }
        }
        if (!in_array($design['font'], ['system', 'serif'], true)) throw new DomainException('Choose a valid font.');
        foreach (self::TOKENS as $key => [$_, $property, $options]) {
            if (!array_key_exists($key, $design)) continue;
            if (!is_string($design[$key]) || !array_key_exists($design[$key], $options)) {
                throw new DomainException('Choose a valid design token.');
            }
        }
    }

    public static function validateThemeDesigns(mixed $settings): void
    {
        if (!is_array($settings) || count($settings) > 50) throw new DomainException('Invalid theme design library.');
        foreach ($settings as $id => $design) {
            if (!Themes::validId($id) || !is_array($design)) throw new DomainException('Invalid theme design.');
            self::validate($design, 0);
        }
    }

    public static function forTheme(array $site, string $theme): ?array
    {
        $base = $site['design'] ?? null;
        $overrides = $site['themeDesigns'][$theme] ?? null;
        return $overrides === null ? $base : array_replace($base ?? [], $overrides);
    }

    public static function css(?array $design): string
    {
        if ($design === null) return '';
        $font = $design['font'] === 'serif' ? 'Georgia,serif' : 'system-ui,sans-serif';
        $tokens = '';
        foreach (self::TOKENS as $key => [$_, $property, $options]) {
            if (isset($design[$key])) $tokens .= $property . ':' . $options[$design[$key]] . ';';
        }
        return ':root{--site-background:' . $design['background'] . ';--site-text:' . $design['text']
            . ';--site-link:' . $design['link'] . ';--site-bar:' . $design['bar'] . ';--site-font:' . $font . ';' . $tokens . '}';
    }
}
