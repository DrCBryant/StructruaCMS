<?php
declare(strict_types=1);

require __DIR__ . '/../core/Web.php';
require __DIR__ . '/../core/Hooks.php';
require __DIR__ . '/../core/BlockRegistry.php';
require __DIR__ . '/../core/Layout.php';
require __DIR__ . '/../core/Collections.php';
require __DIR__ . '/../core/ContactForms.php';
require __DIR__ . '/../blocks/core.php';

function check(bool $condition): void
{
    if (!$condition) {
        throw new RuntimeException('Layout test failed.');
    }
}

$filterLayout = static fn (array $blocks): array => ['rows' => [['id' => 'row', 'columns' => [['id' => 'column', 'width' => 100, 'blocks' => $blocks]]]]];
foreach (['core/collection-list', 'core/blog', 'core/recent-posts', 'core/post-carousel', 'core/post-loop'] as $type) {
    $query = ['id' => 'query', 'type' => $type, 'version' => 1, 'attributes' => ['collection' => 'news', 'category' => 'events']];
    $nested = ['id' => 'nested', 'type' => 'core/layout-builder', 'version' => 1, 'attributes' => ['layout' => $filterLayout([$query])]];
    $layout = $filterLayout([$nested]);
    $page = ['draft' => ['layout' => $filterLayout([])], 'published' => null, 'revisions' => [1 => ['layout' => $layout]]];
    check(Collections::categoryUsedByWidgets([$page], [], 'news', 'events'));
    check(!Collections::categoryUsedByWidgets([$page], [], 'other', 'events'));
    check(!Collections::categoryUsedByWidgets([$page], [], 'news', 'other'));
    check(Collections::categoryUsedByWidgets([], ['reusableLayouts' => [['layout' => $layout]]], 'news', 'events'));
    check(Collections::categoryUsedByWidgets([], ['globalBlocks' => [['block' => $nested]]], 'news', 'events'));
    check(Collections::categoryUsedByWidgets([], ['blockPresets' => [['block' => $nested]]], 'news', 'events'));
}

$hooks = new Hooks();
$order = [];
$hooks->on('sample.action', static function () use (&$order): void { $order[] = 'late'; }, 20);
$hooks->on('sample.action', static function () use (&$order): void { $order[] = 'first'; }, 5);
$hooks->on('sample.action', static function () use (&$order): void { $order[] = 'second'; }, 5);
$hooks->emit('sample.action');
check($order === ['first', 'second', 'late']);
$hooks->on('sample.filter', static fn (string $value): string => $value . 'A');
$hooks->on('sample.filter', static fn (string $value): string => $value . 'B');
check($hooks->filter('sample.filter', 'start') === 'startAB');
$filterRegistry = new BlockRegistry();
registerCoreBlocks($filterRegistry);
$filterRegistry->hooks()->on('block.rendered', static fn (): array => []);
try {
    $filterRegistry->render(['type' => 'core/text', 'version' => 1, 'attributes' => ['text' => 'test']]);
    throw new RuntimeException('Accepted a non-string render filter result.');
} catch (UnexpectedValueException) {}
try { $hooks->on('../invalid', static function (): void {}); throw new RuntimeException('Accepted invalid hook name.'); }
catch (InvalidArgumentException) {}

$registry = new BlockRegistry();
registerCoreBlocks($registry);
$heading = ['id' => 'heading', 'type' => 'core/heading', 'version' => 1,
    'attributes' => ['text' => '<em>Welcome</em>', 'level' => 3]];
$unknown = ['id' => 'unknown', 'type' => 'extension/missing', 'version' => 1,
    'attributes' => ['text' => 'Preserve this value']];
$layout = ['rows' => [['id' => 'row', 'columns' => [
    ['id' => 'first', 'width' => 67, 'blocks' => [$heading]],
    ['id' => 'second', 'width' => 33, 'blocks' => [$unknown]],
]]]];
Layout::validate($layout);
$invalidVisibility = $layout;
$invalidVisibility['rows'][0]['columns'][0]['blocks'][0]['hiddenOn'] = ['tablet'];
try { Layout::validate($invalidVisibility); throw new RuntimeException('Accepted invalid device visibility.'); }
catch (DomainException) {}
$preview = Layout::render($layout, $registry, true);
$public = Layout::render($layout, $registry, false);
check(str_contains($preview['body'], 'Unavailable widget: extension/missing'));
check(!str_contains($public['body'], 'extension/missing'));
check(str_contains($public['body'], '<h3>&lt;em&gt;Welcome&lt;/em&gt;</h3>'));
check(str_contains($public['css'], 'minmax(0,67fr) minmax(0,33fr)'));
check($layout['rows'][0]['columns'][1]['blocks'][0] === $unknown);
$responsive = $layout;
foreach (['phone' => '', 'tablet' => 'layout-stack-tablet', 'never' => 'layout-stack-never'] as $value => $class) {
    $responsive['rows'][0]['stackAt'] = $value;
    Layout::validate($responsive);
    $markup = Layout::render($responsive, $registry, false)['body'];
    check($class === '' ? !str_contains($markup, 'layout-stack-') : str_contains($markup, $class));
}
foreach (['desktop', '', null, 1, ['phone'], 'phone" onmouseover="alert(1)'] as $invalid) {
    $responsive['rows'][0]['stackAt'] = $invalid;
    try { Layout::validate($responsive); throw new RuntimeException('Accepted invalid row stacking setting.'); }
    catch (DomainException) {}
}
$bad = $layout;
$bad['rows'][0]['columns'][0]['width'] = 66;
try {
    Layout::validate($bad);
    throw new RuntimeException('Accepted invalid column widths.');
} catch (DomainException) {
}
$heading['attributes']['level'] = 10;
try {
    $registry->render($heading);
    throw new RuntimeException('Accepted invalid heading level.');
} catch (DomainException) {
}
$button = ['type' => 'core/button', 'version' => 1, 'attributes' => [
    'label' => 'Read & learn', 'destination' => '?page=about&ref=home', 'appearance' => 'outline',
]];
$markup = $registry->render($button);
check(str_contains($markup, 'widget-button-outline'));
check(str_contains($markup, 'href="?page=about&amp;ref=home"'));
check(str_contains($markup, 'Read &amp; learn'));
foreach (['javascript:alert(1)', '//external.example/', '/\\external.example/', 'https://user@external.example/'] as $unsafe) {
    $button['attributes']['destination'] = $unsafe;
    try {
        $registry->render($button);
        throw new RuntimeException('Accepted an invalid destination.');
    } catch (DomainException) {
    }
}
$divider = ['type' => 'core/divider', 'version' => 1, 'attributes' => ['line' => 'dotted', 'width' => 50]];
check($registry->render($divider) === '<hr class="widget-divider widget-divider-dotted widget-divider-width-50">');
$spacer = ['type' => 'core/spacer', 'version' => 1, 'attributes' => ['height' => 4]];
check($registry->render($spacer) === '<div aria-hidden="true" class="widget-spacer-4"></div>');
$spacer['attributes']['height'] = 100;
try {
    $registry->render($spacer);
    throw new RuntimeException('Accepted unavailable spacer height.');
} catch (DomainException) {
}
$headline = ['type' => 'core/heading', 'version' => 1, 'attributes' => [
    'text' => 'Main', 'subtitle' => '<More>', 'subtitleLevel' => 'h3', 'divider' => 'dashed', 'align' => 'center',
]];
$markup = $registry->render($headline);
check(str_contains($markup, 'widget-headline-center'));
check(str_contains($markup, 'widget-divider-dashed'));
check(str_contains($markup, '<h3 class="widget-headline-subtitle">&lt;More&gt;</h3>'));
$cta = ['type' => 'core/cta', 'version' => 1, 'attributes' => [
    'heading' => 'Join us', 'copy' => '<Details>', 'label' => 'Register', 'destination' => '/register',
    'align' => 'center', 'surface' => 'outlined',
]];
$markup = $registry->render($cta);
check(str_contains($markup, 'widget-cta-outlined widget-cta-align-center'));
check(str_contains($markup, '<h2>Join us</h2>'));
check(str_contains($markup, '&lt;Details&gt;'));
check(str_contains($markup, 'href="/register">Register</a>'));
$cta['attributes']['primarySize'] = 'large';
$cta['attributes']['primaryNewWindow'] = 'yes';
$cta['attributes']['primaryAppearance'] = 'outline';
$primaryMarkup = $registry->render($cta);
check(str_contains($primaryMarkup, 'widget-button-outline widget-button-size-large'));
check(str_contains($primaryMarkup, 'href="/register" target="_blank" rel="noopener noreferrer"'));
$cta['attributes']['buttons'] = [
    ['label' => 'Details', 'destination' => '/details', 'appearance' => 'outline'],
    ['label' => 'Program', 'destination' => '/program', 'appearance' => 'text'],
];
$cta['attributes']['buttonLayout'] = 'stack';
$markup = $registry->render($cta);
check(str_contains($markup, 'widget-cta-actions-stack'));
check(substr_count($markup, '<a ') === 3);
check(str_contains($markup, 'widget-button-outline widget-button-size-regular" href="/details">Details</a>'));
$grid = ['type' => 'core/button-grid', 'version' => 1, 'attributes' => [
    'columns' => 3, 'spacing' => 'wide', 'buttons' => [
        ['label' => 'Start', 'destination' => '/start'],
        ['label' => 'Finish', 'destination' => '/finish', 'appearance' => 'outline'],
    ],
]];
$markup = $registry->render($grid);
check(str_contains($markup, 'widget-button-grid-3 widget-button-grid-wide'));
check(str_contains($markup, 'href="/start">Start</a>'));
check(str_contains($markup, 'href="/finish">Finish</a>'));
$grid['attributes']['buttons'][0]['destination'] = 'javascript:alert(1)';
try {
    $registry->render($grid);
    throw new RuntimeException('Accepted an invalid repeater destination.');
} catch (DomainException) {
}
$gallery = ['type' => 'core/image-grid', 'version' => 1, 'attributes' => [
    'fit' => 'square', 'images' => [
        ['source' => '/one.webp', 'alt' => 'Front', 'caption' => 'Front & garden', 'destination' => '?page=front'],
        ['source' => 'https://example.test/two.webp', 'alt' => 'Rear'],
    ],
]];
$markup = $registry->render($gallery);
check(str_contains($markup, 'widget-image-grid-square'));
check(substr_count($markup, '<figure') === 2);
check(str_contains($markup, '<figcaption>Front &amp; garden</figcaption>'));
check(str_contains($markup, 'href="?page=front"><img src="/one.webp" alt="Front"'));
$slider = ['type' => 'core/image-slider', 'version' => 1, 'attributes' => [
    'label' => 'Our <gallery>', 'images' => [
        ['source' => '/first.webp', 'alt' => 'First', 'caption' => 'First image'],
        ['source' => '/second.webp', 'alt' => 'Second', 'lightbox' => 'on'],
        ['source' => ''],
    ],
]];
$markup = $registry->render($slider);
check(str_contains($markup, 'aria-label="Our &lt;gallery&gt;"'));
check(substr_count($markup, 'data-slide role=') === 2);
check(str_contains($markup, 'aria-label="2 of 2"'));
check(str_contains($markup, 'data-slider-controls hidden'));
check(in_array('./assets/widget-slider.js', $registry->scripts($slider), true));
check(in_array('./assets/image-lightbox.js', $registry->scripts($slider), true));
$slider['attributes']['images'][0]['destination'] = 'javascript:alert(1)';
try {
    $registry->render($slider);
    throw new RuntimeException('Accepted an invalid slider link.');
} catch (DomainException) {
}
$map = ['type' => 'core/map', 'version' => 1, 'attributes' => [
    'source' => 'https://www.openstreetmap.org/export/embed.html?bbox=-1%2C50%2C1%2C52&layer=mapnik&marker=51%2C0',
    'title' => 'Campus <map>',
]];
$markup = $registry->render($map);
check(str_contains($markup, 'data-title="Campus &lt;map&gt;"'));
check(str_contains($markup, 'data-map-load hidden'));
check(!str_contains($markup, '<iframe'));
foreach ([
    'https://evil.example/export/embed.html?bbox=-1,50,1,52&layer=mapnik',
    'https://www.openstreetmap.org.evil.example/export/embed.html?bbox=-1,50,1,52&layer=mapnik',
    'https://www.openstreetmap.org/export/embed.html?bbox=1,50,-1,52&layer=mapnik',
    'https://www.openstreetmap.org/export/embed.html?bbox=-1,50,1,52&layer=mapnik&marker=91,0',
    'https://www.openstreetmap.org/export/embed.html?bbox=-1,50,1,52&layer=mapnik&extra=x',
] as $badMap) {
    $map['attributes']['source'] = $badMap;
    try {
        $registry->render($map);
        throw new RuntimeException('Accepted an invalid map embed.');
    } catch (DomainException) {
    }
}
$richEditor = ['type' => 'core/editor', 'version' => 1, 'attributes' => ['blocks' => [
    ['type' => 'heading2', 'segments' => [['text' => 'Welcome <everyone>', 'format' => 'bold']]],
    ['type' => 'paragraph', 'segments' => [['text' => 'Read '], ['text' => 'more', 'format' => 'italic', 'link' => '/about']]],
    ['type' => 'bullet', 'segments' => [['text' => 'First']]],
    ['type' => 'bullet', 'segments' => [['text' => 'Second']]],
]]];
$markup = $registry->render($richEditor);
check(str_contains($markup, '<h2 class="copy"><strong>Welcome &lt;everyone&gt;</strong></h2>'));
check(str_contains($markup, 'Read <a href="/about"><em>more</em></a>'));
check(str_contains($markup, '<ul><li class="copy">First</li><li class="copy">Second</li></ul>'));
$richEditor['attributes']['blocks'][1]['segments'][1]['link'] = 'javascript:alert(1)';
try {
    $registry->render($richEditor);
    throw new RuntimeException('Accepted an unsafe rich text link.');
} catch (DomainException) {
}
$hero = ['type' => 'core/hero', 'version' => 1, 'attributes' => [
    'label' => 'Highlights', 'slides' => [
        ['source' => '/hero.webp', 'alt' => 'Garden', 'heading' => 'Welcome <all>', 'copy' => 'A place for everyone',
            'buttonLabel' => 'Visit', 'buttonUrl' => '/visit'],
        ['heading' => 'Another story'],
    ],
]];
$markup = $registry->render($hero);
check(str_contains($markup, 'aria-label="Highlights"'));
check(str_contains($markup, 'Welcome &lt;all&gt;'));
check(str_contains($markup, 'href="/visit"'));
check(substr_count($markup, 'data-slide role=') === 2);
check(in_array('./assets/widget-slider.js', $registry->scripts($hero), true));
$hero['attributes']['slides'][0]['buttonUrl'] = 'javascript:alert(1)';
try {
    $registry->render($hero);
    throw new RuntimeException('Accepted an invalid hero button destination.');
} catch (DomainException) {
}
$masonry = ['type' => 'core/masonry', 'version' => 1, 'attributes' => [
    'columns' => 4, 'spacing' => 'wide', 'images' => [
        ['source' => '/first.webp', 'alt' => 'First', 'caption' => '<First>'],
        ['source' => '/second.webp', 'alt' => 'Second', 'lightbox' => 'on'],
    ],
]];
$markup = $registry->render($masonry);
check(str_contains($markup, 'widget-masonry-4 widget-masonry-wide'));
check(str_contains($markup, '&lt;First&gt;'));
check(str_contains($markup, 'data-image-lightbox'));
$masonry['attributes']['images'][0]['source'] = 'javascript:alert(1)';
try {
    $registry->render($masonry);
    throw new RuntimeException('Accepted an invalid masonry image source.');
} catch (DomainException) {
}
$testimonial = ['type' => 'core/testimonials', 'version' => 1, 'attributes' => ['entries' => [
    ['quote' => '<Great experience>', 'name' => 'A Reader', 'role' => 'Volunteer', 'rating' => 5, 'source' => '/portrait.webp'],
]]];
$markup = $registry->render($testimonial);
check(str_contains($markup, '<blockquote><p class="copy">&lt;Great experience&gt;'));
check(str_contains($markup, '5 out of 5'));
check(str_contains($markup, 'A Reader · Volunteer'));
check(str_contains($markup, '<img src="/portrait.webp"'));
$pricing = ['type' => 'core/price-table', 'version' => 1, 'attributes' => ['columns' => 3, 'tabletColumns' => 2, 'mobileColumns' => 1, 'alignment' => 'center', 'spacing' => 'spacious', 'surface' => 'tinted', 'plans' => [[
    'name' => 'Library supporter', 'price' => '20', 'sale' => '15', 'currency' => 'USD',
    'period' => 'per year', 'featured' => 'yes', 'features' => [['text' => 'Books & events', 'icon' => 'check']],
    'label' => 'Join', 'destination' => '/join',
]]]];
$markup = $registry->render($pricing);
check(str_contains($markup, 'widget-price-featured'));
$pricing['attributes']['plans'][0]['size'] = 'large';
check(str_contains($registry->render($pricing), 'widget-button-size-large'));
check(str_contains($markup, '<p class="widget-price-badge">Featured plan</p>'));
$pricing['attributes']['plans'][0]['featuredLabel'] = 'Popular & flexible';
check(str_contains($registry->render($pricing), 'Popular &amp; flexible'));
$pricing['attributes']['plans'][0]['newWindow'] = 'yes';
check(str_contains($registry->render($pricing), 'href="/join" target="_blank" rel="noopener noreferrer"'));
check(str_contains($markup, '<h2 class="widget-price-heading">Library supporter</h2>'));
$pricing['attributes']['headingLevel'] = 3;
check(str_contains($registry->render($pricing), '<h3 class="widget-price-heading">Library supporter</h3>'));
check(str_contains($markup, 'widget-price-columns-3 widget-price-tablet-2 widget-price-mobile-1'));
check(str_contains($markup, 'widget-price-align-center widget-price-spacing-spacious'));
check(str_contains($markup, 'widget-price-surface-tinted'));
check(str_contains($markup, '<del>Regular USD 20</del> <strong>Sale USD 15</strong>'));
check(str_contains($markup, 'aria-hidden="true"'));
check(str_contains($markup, 'Books &amp; events</li>'));
check(str_contains($markup, 'href="/join">Join</a>'));
check(str_contains($markup, 'widget-button-align-center'));
$features = ['type' => 'core/features', 'version' => 1, 'attributes' => [
    'columns' => 4, 'tabletColumns' => 3, 'mobileColumns' => 2, 'surface' => 'tinted', 'iconSize' => 48, 'iconContainer' => 'circle', 'alignment' => 'center', 'spacing' => 'spacious', 'items' => [
        ['heading' => 'Explore', 'description' => '<Collections>', 'source' => '/library.webp',
            'alt' => 'Library', 'destination' => '?page=explore', 'icon' => 'star'],
        ['description' => 'Skipped if untitled'],
    ],
]];
$markup = $registry->render($features);
check(substr_count($markup, '<article') === 1);
check(str_contains($markup, 'widget-features-4 widget-features-tinted'));
check(str_contains($markup, '<h2 class="widget-feature-heading"><a href="?page=explore">Explore</a></h2>'));
$features['attributes']['items'][0]['newWindow'] = 'yes';
check(str_contains($registry->render($features), 'target="_blank" rel="noopener noreferrer"'));
$features['attributes']['items'][0]['linkImage'] = 'yes';
check(str_contains($registry->render($features), '<a class="widget-image-link" href="?page=explore" aria-label="Explore" target="_blank" rel="noopener noreferrer">'));
check(str_contains($markup, '&lt;Collections&gt;'));
check(str_contains($markup, '<img src="/library.webp" alt="Library"'));
check(str_contains($markup, 'widget-image-align-center'));
$features['attributes']['headingLevel'] = 3;
check(str_contains($registry->render($features), '<h3 class="widget-feature-heading">'));
$features['attributes']['headingLevel'] = 7;
try {
    $registry->render($features);
    throw new RuntimeException('Accepted an invalid feature heading level.');
} catch (DomainException) {
}
check(str_contains($markup, 'aria-hidden="true"'));
check(str_contains($markup, 'widget-feature-icon-circle'));
check(str_contains($markup, 'widget-features-align-center widget-features-spacing-spacious'));
check(str_contains($markup, 'widget-features-tablet-3 widget-features-mobile-2'));
check(str_contains($markup, 'width="48" height="48"'));
$social = ['type' => 'core/social-links', 'version' => 1, 'attributes' => [
    'alignment' => 'center', 'style' => 'outline', 'links' => [
        ['network' => 'Instagram', 'destination' => 'https://example.test/profile?a=1&b=2', 'label' => 'Follow our studio', 'newWindow' => 'yes'],
        ['network' => 'Mastodon', 'destination' => '/@studio', 'newWindow' => 'no'],
        ['network' => 'Website', 'destination' => ''],
    ],
]];
$markup = $registry->render($social);
check(str_contains($markup, 'widget-social-links-center widget-social-links-outline'));
check(str_contains($markup, 'aria-label="Follow our studio" target="_blank" rel="noopener noreferrer">Instagram</a>'));
check(str_contains($markup, 'href="https://example.test/profile?a=1&amp;b=2"'));
check(str_contains($markup, 'aria-label="Mastodon">Mastodon</a>'));
check(substr_count($markup, '<a ') === 2);
$social['attributes']['links'][0]['destination'] = 'javascript:alert(1)';
try {
    $registry->render($social);
    throw new RuntimeException('Accepted an unsafe social profile URL.');
} catch (DomainException) {
}
$icon = ['type' => 'core/icon', 'version' => 1, 'attributes' => [
    'icon' => 'mail', 'label' => 'Email our team', 'destination' => '/contact', 'size' => 48, 'alignment' => 'end',
]];
$markup = $registry->render($icon);
check(str_contains($markup, 'widget-icon-align-end'));
check(str_contains($markup, 'href="/contact" aria-label="Email our team"'));
check(str_contains($markup, 'width="48" height="48"'));
check(str_contains($markup, 'aria-label="Email our team"'));
$icon['attributes']['label'] = '';
$icon['attributes']['destination'] = '';
check(str_contains($registry->render($icon), 'aria-hidden="true"'));
$icon['attributes']['icon'] = 'remote-svg';
try {
    $registry->render($icon);
    throw new RuntimeException('Accepted an icon outside the built-in catalog.');
} catch (DomainException) {
}
$legacyEntry = ['version' => 1, 'draft' => ['title' => 'Old entry', 'body' => 'Old'],
    'published' => ['title' => 'Old entry', 'body' => 'Old']];
$datedEntry = ['version' => 1, 'draft' => ['title' => 'New entry', 'body' => 'New'],
    'published' => ['title' => 'New entry', 'body' => 'New'], 'publishedAt' => '2026-01-02T03:04:05.123456Z'];
$collectionData = ['articles' => ['title' => 'Articles', 'version' => 1, 'entries' => [
    str_repeat('a', 32) => $legacyEntry, str_repeat('b', 32) => $datedEntry,
]]];
Collections::validate($collectionData);
$recentRegistry = new BlockRegistry();
registerCoreBlocks($recentRegistry, null, $collectionData);
$recent = $recentRegistry->render(['type' => 'core/recent-posts', 'version' => 1, 'attributes' => ['collection' => 'articles']]);
check(strpos($recent, 'New entry') < strpos($recent, 'Old entry'));
check(substr_count($recent, '<time ') === 1);
$collectionData['articles']['entries'][str_repeat('b', 32)]['publishedAt'] = '2026-02-30T03:04:05.123456Z';
try {
    Collections::validate($collectionData);
    throw new RuntimeException('Accepted an invalid publication date.');
} catch (DomainException) {}
$existingHeading = ['id' => 'same', 'type' => 'core/heading', 'version' => 1, 'attributes' => ['text' => 'Existing']];
$disabledBefore = ['rows' => [['id' => 'outer-row', 'columns' => [
    ['id' => 'outer-column', 'width' => 100, 'blocks' => [$existingHeading]],
]]]];
$innerLayout = ['rows' => [['id' => 'inner-row', 'columns' => [
    ['id' => 'inner-column', 'width' => 100, 'blocks' => [$existingHeading]],
]]]];
$embeddedBlock = ['id' => 'embed', 'type' => 'core/layout-builder', 'version' => 1, 'attributes' => ['layout' => $innerLayout]];
$disabledAfter = ['rows' => [['id' => 'outer-row', 'columns' => [
    ['id' => 'outer-column', 'width' => 100, 'blocks' => [$embeddedBlock]],
]]]];
try {
    Layout::fromEditor(json_encode($disabledAfter, JSON_THROW_ON_ERROR), $registry, ['core/heading'], $disabledBefore);
    throw new RuntimeException('Accepted a disabled nested widget using an outer widget ID.');
} catch (DomainException) {}
$binding = ['id' => 'bound-field', 'type' => 'core/entry-field', 'attributes' => ['key' => 'priority']];
$loop = ['id' => 'loop', 'type' => 'core/post-loop', 'attributes' => ['collection' => 'news', 'template' => $filterLayout([$binding])]];
$revisedPage = ['draft' => ['layout' => $filterLayout([])], 'published' => null, 'revisions' => [1 => ['layout' => $filterLayout([$loop])]]];
check(Collections::fieldUsedByWidgets([$revisedPage], [], [], 'news', 'priority'));
check(!Collections::fieldUsedByWidgets([$revisedPage], [], [], 'events', 'priority'));
$entryLayouts = ['reusableLayouts' => ['entry-template' => ['layout' => $filterLayout([$binding])]]];
check(Collections::fieldUsedByWidgets([], $entryLayouts, ['entryLayout' => 'entry-template'], 'news', 'priority'));
$globalReference = ['id' => 'global-reference', 'type' => 'core/global-block', 'attributes' => ['reference' => 'bound-global']];
$entryLayouts['globalBlocks']['bound-global'] = ['block' => $binding];
$entryLayouts['reusableLayouts']['entry-template']['layout'] = $filterLayout([$globalReference]);
check(Collections::fieldUsedByWidgets([], $entryLayouts, ['entryLayout' => 'entry-template'], 'news', 'priority'));
$imageList = ['id' => 'recent', 'type' => 'core/recent-posts', 'attributes' => ['collection' => 'news', 'imageField' => 'photo']];
$entryLayouts['blockPresets']['image-list'] = ['block' => $imageList];
check(Collections::fieldUsedByWidgets([], $entryLayouts, [], 'news', 'photo'));

$emptyField = ['fields' => ['priority' => ['type' => 'text']], 'entries' => [
    ['draft' => ['fields' => ['priority' => '', 'other' => 'Kept']], 'published' => null, 'revisions' => [1 => ['fields' => ['priority' => '']]]],
]];
$withoutPriority = Collections::removeUnusedField($emptyField, 'priority');
check($withoutPriority['fields'] === [] && $withoutPriority['entries'][0]['draft']['fields'] === ['other' => 'Kept']);
check($withoutPriority['entries'][0]['revisions'][1]['fields'] === [] && $withoutPriority['entries'][0]['published'] === null);
$emptyField['entries'][0]['revisions'][1]['fields']['priority'] = 'Retained value';
try {
    Collections::removeUnusedField($emptyField, 'priority');
    throw new RuntimeException('Removed a collection field with a retained revision value.');
} catch (DomainException) {}
$hierarchy = ['categories' => ['top' => 'Top', 'middle' => 'Middle', 'leaf' => 'Leaf'],
    'categoryParents' => ['leaf' => 'middle', 'middle' => 'top']];
check(Collections::categoryLabels($hierarchy)['leaf'] === 'Top / Middle / Leaf');
check(array_keys(Collections::categoryAncestors($hierarchy, ['leaf', 'top', 'middle'])) === ['leaf', 'middle', 'top']);
check(array_keys(Collections::categoryAncestors([], ['flat'])) === ['flat']);
$hierarchy['entries'] = ['fixture' => ['published' => ['title' => 'Tree story', 'body' => '', 'categories' => ['leaf', 'top']]]];
$taxonomyRegistry = new BlockRegistry();
registerCoreBlocks($taxonomyRegistry, null, ['tree' => $hierarchy]);
$taxonomyMarkup = $taxonomyRegistry->render(['type' => 'core/taxonomy', 'id' => 'taxonomy', 'version' => 1,
    'attributes' => ['collection' => 'tree', 'showCounts' => 'yes']]);
check(str_contains($taxonomyMarkup, 'category=top">Top</a> (1)'));
check(str_contains($taxonomyMarkup, 'category=middle">Middle</a> (1)'));

$typedHistory = ['fields' => ['amount' => ['label' => 'Amount', 'type' => 'text']], 'entries' => [
    ['draft' => ['fields' => ['amount' => '21']], 'published' => null, 'revisions' => [1 => ['fields' => ['amount' => 'unknown']]]],
]];
try {
    Collections::changeScalarFieldType($typedHistory, 'amount', 'number');
    throw new RuntimeException('Retyped a field with an incompatible revision value.');
} catch (DomainException) {}
$typedHistory['entries'][0]['revisions'][1]['fields']['amount'] = '10';
$retyped = Collections::changeScalarFieldType($typedHistory, 'amount', 'number');
check($retyped['fields']['amount']['type'] === 'number' && $retyped['entries'] === $typedHistory['entries']);
echo "Layout checks passed.\n";
