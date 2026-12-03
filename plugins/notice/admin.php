<?php
declare(strict_types=1);

return static function (array $settings): string {
    $label = $settings['label'] === '' ? 'By widget tone' : $settings['label'];
    return '<dl><dt>Published notice label</dt><dd>' . escape($label) . '</dd></dl>';
};
