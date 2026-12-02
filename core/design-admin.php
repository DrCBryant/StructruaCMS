<?php
declare(strict_types=1);

if ($post) {
    try {
        if (!in_array($action, ['save', 'reset'], true)) throw new DomainException('Choose a valid design action.');
        $store->locked(function () use ($store, $action): void {
            $site = $store->read('site');
            Design::validate($site['design'] ?? null, $site['designVersion'] ?? 0);
            if ((string) ($site['designVersion'] ?? 0) !== field($_POST, 'version')) throw new DomainException('Design settings changed. Reload and try again.');
            $design = null;
            if ($action === 'save') {
                $design = [];
                foreach (array_keys(Design::DEFAULTS) as $key) $design[$key] = field($_POST, $key);
                foreach (Design::TOKENS as $key => $_) {
                    if (array_key_exists($key, $_POST) && !is_string($_POST[$key])) throw new DomainException('Choose a valid design token.');
                    $value = array_key_exists($key, $_POST) ? field($_POST, $key) : ($site['design'][$key] ?? '');
                    if ($value !== '') $design[$key] = $value;
                }
                Design::validate($design, 0);
            }
            if ($design === null) unset($site['design']);
            else $site['design'] = $design;
            $site['designVersion'] = ($site['designVersion'] ?? 0) + 1;
            $store->write('site', $site);
        }, true);
        go(['route' => 'design']);
    } catch (DomainException $error) {
        http_response_code(422);
        $problem = $error->getMessage();
    }
}
$site = $store->locked(fn () => $store->read('site'));
Design::validate($site['design'] ?? null, $site['designVersion'] ?? 0);
$design = $site['design'] ?? Design::DEFAULTS;
render('design', compact('site', 'design', 'problem'));
