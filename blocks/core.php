<?php
declare(strict_types=1);

function registerCoreBlocks(BlockRegistry $registry): void
{
    $registry->register('core/heading', 'Heading', 'Typography', 1, [
        'text' => ['type' => 'text', 'label' => 'Heading text', 'default' => '', 'maxLength' => 500],
        'level' => ['type' => 'select', 'label' => 'Heading level', 'default' => 2, 'options' => [2, 3, 4, 5, 6]],
    ], static function (array $settings): string {
        $tag = 'h' . $settings['level'];
        return '<' . $tag . '>' . escape($settings['text']) . '</' . $tag . '>';
    });

    $registry->register('core/button', 'Button', 'Content', 1, [
        'label' => ['type' => 'text', 'label' => 'Button label', 'default' => 'Learn more', 'maxLength' => 200],
        'destination' => ['type' => 'url', 'label' => 'Destination URL', 'default' => '', 'maxLength' => 2048],
        'appearance' => ['type' => 'select', 'label' => 'Appearance', 'default' => 'filled',
            'options' => ['filled', 'outline', 'text']],
        'alignment' => ['type' => 'select', 'label' => 'Alignment', 'default' => 'start',
            'options' => ['start', 'center', 'end', 'full']],
    ], static function (array $settings): string {
        if ($settings['destination'] === '' || trim($settings['label']) === '') {
            return '';
        }
        return '<div class="widget-button-align-' . $settings['alignment'] . '"><a class="widget-button widget-button-'
            . $settings['appearance'] . '" href="' . escape($settings['destination']) . '">'
            . escape($settings['label']) . '</a></div>';
    });

    $registry->register('core/image', 'Image', 'Images', 1, [
        'source' => ['type' => 'image-url', 'label' => 'Image URL (site path or HTTPS)', 'default' => '', 'maxLength' => 2048],
        'alt' => ['type' => 'text', 'label' => 'Alternative text (blank for decorative images)', 'default' => '', 'maxLength' => 500],
        'caption' => ['type' => 'text', 'label' => 'Caption', 'default' => '', 'maxLength' => 500],
        'width' => ['type' => 'select', 'label' => 'Maximum width (%)', 'default' => 100, 'options' => [25, 50, 75, 100]],
        'alignment' => ['type' => 'select', 'label' => 'Alignment', 'default' => 'start',
            'options' => ['start', 'center', 'end']],
    ], static function (array $settings): string {
        if ($settings['source'] === '') {
            return '';
        }
        $caption = $settings['caption'] === '' ? '' : '<figcaption>' . escape($settings['caption']) . '</figcaption>';
        return '<figure class="widget-image widget-image-width-' . $settings['width'] . ' widget-image-align-'
            . $settings['alignment'] . '"><img src="' . escape($settings['source']) . '" alt="'
            . escape($settings['alt']) . '" loading="lazy" decoding="async" referrerpolicy="no-referrer">'
            . $caption . '</figure>';
    });

    $registry->register('core/divider', 'Divider', 'Utilities', 1, [
        'line' => ['type' => 'select', 'label' => 'Line style', 'default' => 'solid',
            'options' => ['solid', 'dashed', 'dotted']],
        'width' => ['type' => 'select', 'label' => 'Width (%)', 'default' => 100,
            'options' => [25, 50, 75, 100]],
    ], static fn (array $settings): string => '<hr class="widget-divider widget-divider-' . $settings['line']
        . ' widget-divider-width-' . $settings['width'] . '">');

    $registry->register('core/spacer', 'Spacer', 'Layout', 1, [
        'height' => ['type' => 'select', 'label' => 'Height (rem)', 'default' => 2,
            'options' => [1, 2, 3, 4, 6, 8]],
    ], static fn (array $settings): string => '<div aria-hidden="true" class="widget-spacer-'
        . $settings['height'] . '"></div>');

    $registry->register('core/text', 'Text', 'Content', 1, [
        'text' => ['type' => 'textarea', 'label' => 'Text', 'default' => '', 'maxLength' => 10000],
    ], static fn (array $settings): string => '<p class="copy">' . escape($settings['text']) . '</p>');
}
