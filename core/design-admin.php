<?php
declare(strict_types=1);

$themeScope = field($_GET, 'scope') === 'theme';
if ($post) {
    try {
        if (!in_array($action, ['save', 'reset'], true)) throw new DomainException('Choose a valid design action.');
        $store->locked(function () use ($store, $action, $themeScope): void {
            $site = $store->read('site');
            Design::validate($site['design'] ?? null, $site['designVersion'] ?? 0);
            if ((string) ($site['designVersion'] ?? 0) !== field($_POST, 'version')) throw new DomainException('Design settings changed. Reload and try again.');
            $theme = $themeScope ? Themes::activeId($site) : null;
            if ($theme !== null && field($_POST, 'theme') !== $theme) throw new DomainException('The active theme changed. Reload and try again.');
            $themeDesigns = $site['themeDesigns'] ?? [];
            Design::validateThemeDesigns($themeDesigns);
            $previous = $theme === null ? ($site['design'] ?? []) : ($themeDesigns[$theme] ?? []);
            $design = null;
            if ($action === 'save') {
                $design = [];
                foreach (array_keys(Design::DEFAULTS) as $key) $design[$key] = field($_POST, $key);
                foreach (Design::TOKENS as $key => $_) {
                    if (array_key_exists($key, $_POST) && !is_string($_POST[$key])) throw new DomainException('Choose a valid design token.');
                    $value = array_key_exists($key, $_POST) ? field($_POST, $key) : ($previous[$key] ?? '');
                    if ($value !== '') $design[$key] = $value;
                }
                Design::validate($design, 0);
            }
            if ($theme === null) {
                if ($design === null) unset($site['design']);
                else $site['design'] = $design;
            } else {
                if ($design === null) unset($themeDesigns[$theme]);
                else $themeDesigns[$theme] = $design;
                Design::validateThemeDesigns($themeDesigns);
                if ($themeDesigns === []) unset($site['themeDesigns']);
                else $site['themeDesigns'] = $themeDesigns;
            }
            $site['designVersion'] = ($site['designVersion'] ?? 0) + 1;
            $store->write('site', $site);
        }, true);
        go(['route' => 'design'] + ($themeScope ? ['scope' => 'theme'] : []));
    } catch (DomainException $error) {
        http_response_code(422);
        $problem = $error->getMessage();
    }
}
$site = $store->locked(fn () => $store->read('site'));
Design::validate($site['design'] ?? null, $site['designVersion'] ?? 0);
$theme = $themeScope ? Themes::activeId($site) : null;
$design = ($theme === null ? ($site['design'] ?? null) : Design::forTheme($site, $theme)) ?? Design::DEFAULTS;
$tokenDesign = $theme === null ? $design : ($site['themeDesigns'][$theme] ?? []);
render('design', compact('site', 'design', 'tokenDesign', 'problem', 'theme'));
