<?php
$description = $page['seoDescription'] ?? '';
$canonical = empty($missing) ? ($page['canonical'] ?? '') : '';
$sharing = [];
if ($page !== null && empty($missing)) {
    $sharing = [
        'og:type' => 'website',
        'og:title' => ($page['seoTitle'] ?? '') !== '' ? $page['seoTitle'] : $page['title'],
        'og:site_name' => $site['title'],
        'og:description' => $description,
        'og:url' => $canonical,
        'og:image' => $page['sharingImage'] ?? '',
    ];
    $structuredPage = array_filter([
        '@context' => 'https://schema.org',
        '@type' => 'WebPage',
        'name' => $sharing['og:title'],
        'description' => $description,
        'url' => $canonical,
        'image' => $sharing['og:image'],
    ], static fn (string $value): bool => $value !== '');
}
$heading = (($page['seoTitle'] ?? '') ?: ($page['title'] ?? 'Page not found')) . ' · ' . $site['title'];
require __DIR__ . '/header.php';

$children = Pages::children($records, $paths, 'published');
$navigation = function (?string $parent = null) use (&$navigation, $children, $paths, $records, $site): void {
    if (empty($children[$parent ?? ''])) {
        return;
    }
    echo '<ul>';
    foreach ($children[$parent ?? ''] as $key) {
        if (!($records[$key]['published']['navigationVisible'] ?? true)) {
            continue;
        }
        echo '<li><a href="' . escape(pageUrl($key, $paths[$key], $site)) . '">'
            . escape($records[$key]['published']['title']) . '</a>';
        $navigation($key);
        echo '</li>';
    }
    echo '</ul>';
};
?>
<header class="bar">
<a href="<?= escape(url()) ?>"><?= escape($site['title']) ?></a>
<a href="<?= escape(url(['search' => ''])) ?>">Search</a>
</header>
<?php $fullWidth = ($page['template'] ?? 'default') === 'full-width'; ?>
<div class="<?= $fullWidth ? 'page-full-width' : 'workspace' ?>">
<?php if (!$fullWidth): ?>
<nav aria-label="Site navigation" class="panel"><?php $navigation(); ?></nav>
<?php endif; ?>
<main id="main" class="panel">
<?php if ($preview): ?><p>Draft preview</p><?php endif; ?>
<h1><?= escape($page['title'] ?? 'Page not found') ?></h1>
<?php if ($page !== null && $page['body'] !== ''): ?><div class="copy"><?= escape($page['body']) ?></div><?php endif; ?>
<?= $layout['body'] ?>
<?php foreach ($layout['scripts'] as $script): ?>
<script src="<?= escape($script) ?>" defer></script>
<?php endforeach; ?>
</main>
</div>
<?php require __DIR__ . '/footer.php'; ?>
