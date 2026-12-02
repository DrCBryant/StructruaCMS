<?php
declare(strict_types=1);

return static function (BlockRegistry $registry, Hooks $hooks, array $configuration): void {
    $registry->register('notice/notice', 'Notice', 'Content', 1, [
        'title' => ['type' => 'text', 'label' => 'Notice title', 'default' => '', 'maxLength' => 200],
        'message' => ['type' => 'textarea', 'label' => 'Notice message', 'default' => '', 'maxLength' => 4000],
        'tone' => ['type' => 'select', 'label' => 'Notice tone', 'default' => 'info', 'options' => ['info', 'success', 'warning']],
    ], static function (array $settings) use ($configuration): string {
        if (trim($settings['title']) === '' && trim($settings['message']) === '') return '';
        $heading = trim($settings['title']) === '' ? '' : '<h2>' . escape($settings['title']) . '</h2>';
        $message = trim($settings['message']) === '' ? '' : '<p class="copy">' . escape($settings['message']) . '</p>';
        $label = ['info' => 'Information', 'success' => 'Success', 'warning' => 'Warning'][$settings['tone']];
        if (($configuration['label'] ?? '') !== '') $label = escape($configuration['label']);
        return '<aside class="panel widget-notice widget-notice-' . $settings['tone'] . '"><p><strong>'
            . $label . '</strong></p>' . $heading . $message . '</aside>';
    });
};
