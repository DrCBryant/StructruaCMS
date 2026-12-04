<?php
declare(strict_types=1);

require dirname(__DIR__) . '/core/ReleaseUpdate.php';
require dirname(__DIR__) . '/core/Plugins.php';

function expectResolution(array $installed, array $active, array $order, array $issues): void
{
    [$ordered, $errors] = Plugins::resolve($installed, $active);
    if (array_keys($ordered) !== $order || $errors !== $issues) {
        throw new RuntimeException('Unexpected plugin resolution: ' . json_encode([array_keys($ordered), $errors]));
    }
}

$manifest = static fn (array $requires): array => ['compatible' => true, 'version' => '1.0.0', 'requires' => $requires];
$installed = [
    'article' => $manifest(['catalog' => '1.0.0']),
    'catalog' => $manifest(['base' => '1.0.0']),
    'base' => $manifest([]),
    'unrelated' => $manifest([]),
];
expectResolution($installed, ['article', 'catalog', 'base', 'unrelated'], ['base', 'catalog', 'article', 'unrelated'], []);

$missing = 'Requires active plugin base version 1.0.0 or newer.';
expectResolution($installed, ['catalog', 'article', 'unrelated'], ['unrelated'], ['catalog' => $missing, 'article' => $missing]);

$installed['base'] = $manifest(['article' => '1.0.0']);
$cycle = 'Plugin dependencies contain a cycle.';
expectResolution($installed, ['article', 'catalog', 'base', 'unrelated'], ['unrelated'],
    ['base' => $cycle, 'catalog' => $cycle, 'article' => $cycle]);

$configurable = ['id' => 'notice', 'settings' => ['label' => ['default' => 'Default']]];
if (Plugins::configured($configurable, ['old' => 'Retained']) !== ['label' => 'Default']
    || Plugins::configured($configurable, ['label' => '']) !== ['label' => '']) {
    throw new RuntimeException('Plugin setting defaults were not resolved correctly.');
}
Plugins::validateSettings(['uninstalled' => ['label' => 'Portable setting']]);
foreach ([['label' => []], ['label' => "invalid\nline"], ['unexpected' => 'value']] as $invalid) {
    try {
        Plugins::submittedSettings($configurable, $invalid);
        throw new RuntimeException('Accepted invalid submitted settings.');
    } catch (DomainException) {
    }
}
echo 'Plugin dependency and settings checks passed.', PHP_EOL;
