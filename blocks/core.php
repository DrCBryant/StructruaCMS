<?php
declare(strict_types=1);

function registerCoreBlocks(BlockRegistry $registry, ?Closure $mediaMetadata = null, ?array $collections = null, ?string $pageId = null, ?array $entryContext = null, ?array $author = null, ?Closure $contextRegistry = null): void
{
    $registry->register('core/author-box', 'Author Box', 'Collections', 1, [
        'showAvatar' => ['type' => 'select', 'label' => 'Show avatar', 'default' => 'yes', 'options' => ['yes', 'no']],
        'showBio' => ['type' => 'select', 'label' => 'Show biography', 'default' => 'yes', 'options' => ['yes', 'no']],
        'showWebsite' => ['type' => 'select', 'label' => 'Show website', 'default' => 'yes', 'options' => ['yes', 'no']],
    ], static function (array $settings) use ($author): string {
        if ($author === null) return '';
        return '<aside class="widget-author-box" aria-label="Author">'
            . ($settings['showAvatar'] === 'yes' && $author['avatar'] !== '' ? '<img src="' . escape($author['avatar']) . '" alt="" loading="lazy">' : '')
            . '<h2>' . escape($author['displayName']) . '</h2>'
            . ($settings['showBio'] === 'yes' && $author['bio'] !== '' ? '<p class="copy">' . escape($author['bio']) . '</p>' : '')
            . ($settings['showWebsite'] === 'yes' && $author['website'] !== '' ? '<a href="' . escape($author['website']) . '" rel="noopener noreferrer">Website</a>' : '')
            . '</aside>';
    });

    $registry->register('core/entry-title', 'Entry Title', 'Collections', 1, [
        'level' => ['type' => 'select', 'label' => 'Heading level', 'default' => 1, 'options' => [1, 2, 3, 4, 5, 6]],
        'link' => ['type' => 'select', 'label' => 'Link to entry', 'default' => 'no', 'options' => ['no', 'yes']],
    ], static function (array $settings) use ($entryContext): string {
        if ($entryContext === null) return '';
        $tag = 'h' . $settings['level'];
        $title = escape($entryContext['entry']['title']);
        if ($settings['link'] === 'yes' && isset($entryContext['url'])) $title = '<a href="' . escape($entryContext['url']) . '">' . $title . '</a>';
        return '<' . $tag . '>' . $title . '</' . $tag . '>';
    });
    $registry->register('core/post-content', 'Post Content', 'Collections', 1, [],
        static function (array $settings) use ($entryContext): string {
            if ($entryContext === null || $entryContext['entry']['body'] === '') return '';
            return '<div class="copy">' . escape($entryContext['entry']['body']) . '</div>';
        });
    $renderEntryField = static function (array $settings, ?array $context): string {
        if ($context === null) return '';
        $definition = $context['collection']['fields'][$settings['key']] ?? null;
        $value = $context['entry']['fields'][$settings['key']] ?? '';
        if ($definition === null || $value === '') return '';
        $content = collectionFieldHtml($definition['type'], $value, $definition, $context['collections'], $context['media']);
        if ($content === '') return '';
        return '<div class="widget-entry-field">'
            . ($settings['showLabel'] === 'yes' ? '<strong>' . escape($definition['label']) . '</strong> ' : '')
            . '<span class="copy">' . $content . '</span></div>';
    };
    $registry->register('core/entry-field', 'Entry Field', 'Collections', 1, [
        'key' => ['type' => 'text', 'label' => 'Field key', 'default' => '', 'maxLength' => 64],
        'showLabel' => ['type' => 'select', 'label' => 'Show field label', 'default' => 'yes', 'options' => ['yes', 'no']],
    ], static fn (array $settings): string => $renderEntryField($settings, $entryContext));

    $renderEmbeddedLayout = static function (array $nested, string $instance, ?array $path) use ($registry): string {
        if ($nested['rows'] === []) return '';
        $scope = substr(hash('sha256', $instance), 0, 24);
        $layout = Layout::render($nested, $registry, false, $scope, $path);
        $registry->addEmbeddedAssets($layout);
        return $layout['body'];
    };
    $validateEmbeddedLayout = static function (array $nested) use ($registry): void {
        foreach (Layout::blocks($nested) as $block) {
            if (in_array($block['type'], ['core/layout-slider', 'core/global-block', 'core/contact-form'], true)) {
                throw new DomainException('Nested layouts cannot contain layout sliders, global blocks or contact forms.');
            }
            $registry->attributes($block);
        }
    };
    $registry->register('core/layout-builder', 'Layout Builder', 'Layout', 1, [
        'layout' => ['type' => 'layout', 'label' => 'Embedded layout', 'default' => ['rows' => []]],
    ], static function (array $settings, ?string $id, ?array $path = null) use ($renderEmbeddedLayout): string {
        $body = $renderEmbeddedLayout($settings['layout'], $id ?? 'embedded', $path);
        return $body === '' ? '' : '<div class="widget-layout-builder">' . $body . '</div>';
    }, null, static fn (array $settings) => $validateEmbeddedLayout($settings['layout']));

    $registry->register('core/heading', 'Heading', 'Typography', 1, [
        'text' => ['type' => 'text', 'label' => 'Heading text', 'default' => '', 'maxLength' => 500],
        'level' => ['type' => 'select', 'label' => 'Heading level', 'default' => 2, 'options' => [2, 3, 4, 5, 6]],
        'subtitle' => ['type' => 'text', 'label' => 'Subtitle', 'default' => '', 'maxLength' => 500],
        'subtitleLevel' => ['type' => 'select', 'label' => 'Subtitle element', 'default' => 'p',
            'options' => ['p', 'h2', 'h3', 'h4', 'h5', 'h6']],
        'divider' => ['type' => 'select', 'label' => 'Divider style', 'default' => 'none',
            'options' => ['none', 'solid', 'dashed', 'dotted']],
        'align' => ['type' => 'select', 'label' => 'Text alignment', 'default' => 'start',
            'options' => ['start', 'center', 'end']],
    ], static function (array $settings): string {
        $tag = 'h' . $settings['level'];
        $heading = '<' . $tag . '>' . escape($settings['text']) . '</' . $tag . '>';
        $subtitleTag = $settings['subtitleLevel'];
        $subtitle = $settings['subtitle'] === '' ? '' : '<' . $subtitleTag . ' class="widget-headline-subtitle">'
            . escape($settings['subtitle']) . '</' . $subtitleTag . '>';
        $divider = $settings['divider'] === 'none' ? '' : '<span aria-hidden="true" class="widget-headline-divider widget-divider-'
            . $settings['divider'] . '"></span>';
        return '<div class="widget-headline widget-headline-' . $settings['align'] . '">'
            . $heading . $divider . $subtitle . '</div>';
    });

    $buttonFields = [
        'label' => ['type' => 'text', 'label' => 'Button label', 'default' => 'Learn more', 'maxLength' => 200],
        'destination' => ['type' => 'url', 'label' => 'Destination URL', 'default' => '', 'maxLength' => 2048],
        'newWindow' => ['type' => 'select', 'label' => 'Open button link in a new tab', 'default' => 'no', 'options' => ['no', 'yes']],
        'appearance' => ['type' => 'select', 'label' => 'Appearance', 'default' => 'filled',
            'options' => ['filled', 'outline', 'text']],
        'size' => ['type' => 'select', 'label' => 'Button size', 'default' => 'regular', 'options' => ['small', 'regular', 'large']],
        'alignment' => ['type' => 'select', 'label' => 'Alignment', 'default' => 'start',
            'options' => ['start', 'center', 'end', 'full']],
    ];
    $registry->register('core/button', 'Button', 'Content', 1, $buttonFields, static function (array $settings): string {
        if ($settings['destination'] === '' || trim($settings['label']) === '') {
            return '';
        }
        $target = $settings['newWindow'] === 'yes' ? ' target="_blank" rel="noopener noreferrer"' : '';
        return '<div class="widget-button-align-' . $settings['alignment'] . '"><a class="widget-button widget-button-'
            . $settings['appearance'] . ' widget-button-size-' . $settings['size'] . '" href="' . escape($settings['destination']) . '"' . $target . '>'
            . escape($settings['label']) . '</a></div>';
    });

    $registry->register('core/button-grid', 'Button Grid', 'Content', 1, [
        'buttons' => ['type' => 'repeater', 'label' => 'Buttons', 'default' => [], 'maxItems' => 24,
            'fields' => $buttonFields],
        'columns' => ['type' => 'select', 'label' => 'Columns', 'default' => 2, 'options' => [1, 2, 3, 4]],
        'spacing' => ['type' => 'select', 'label' => 'Spacing', 'default' => 'regular',
            'options' => ['compact', 'regular', 'wide']],
    ], static function (array $settings) use ($registry): string {
        $items = '';
        foreach ($settings['buttons'] as $button) {
            $items .= $registry->render(['type' => 'core/button', 'version' => 1, 'attributes' => $button]);
        }
        return $items === '' ? '' : '<div class="widget-button-grid widget-button-grid-' . $settings['columns']
            . ' widget-button-grid-' . $settings['spacing'] . '">' . $items . '</div>';
    });

    $registry->register('core/cta', 'Call to Action', 'Marketing', 1, [
        'heading' => ['type' => 'text', 'label' => 'Headline', 'default' => '', 'maxLength' => 500],
        'copy' => ['type' => 'textarea', 'label' => 'Supporting text', 'default' => '', 'maxLength' => 4000],
        'label' => ['type' => 'text', 'label' => 'Primary button label', 'default' => 'Learn more', 'maxLength' => 200],
        'destination' => ['type' => 'url', 'label' => 'Primary button destination', 'default' => '', 'maxLength' => 2048],
        'primarySize' => ['type' => 'select', 'label' => 'Primary button size', 'default' => 'regular', 'options' => ['small', 'regular', 'large']],
        'primaryNewWindow' => ['type' => 'select', 'label' => 'Open primary button in a new tab', 'default' => 'no', 'options' => ['no', 'yes']],
        'primaryAppearance' => ['type' => 'select', 'label' => 'Primary button appearance', 'default' => 'filled', 'options' => ['filled', 'outline', 'text']],
        'buttons' => ['type' => 'repeater', 'label' => 'Additional buttons', 'default' => [], 'maxItems' => 8,
            'fields' => array_diff_key($buttonFields, ['alignment' => true])],
        'buttonLayout' => ['type' => 'select', 'label' => 'Button layout', 'default' => 'row',
            'options' => ['row', 'stack']],
        'align' => ['type' => 'select', 'label' => 'Content alignment', 'default' => 'start',
            'options' => ['start', 'center', 'end']],
        'surface' => ['type' => 'select', 'label' => 'Surface', 'default' => 'tinted',
            'options' => ['plain', 'tinted', 'outlined']],
    ], static function (array $settings) use ($registry): string {
        $heading = $settings['heading'] === '' ? '' : '<h2>' . escape($settings['heading']) . '</h2>';
        $copy = $settings['copy'] === '' ? '' : '<p class="copy">' . escape($settings['copy']) . '</p>';
        $buttons = '';
        $primary = ['label' => $settings['label'], 'destination' => $settings['destination'],
            'size' => $settings['primarySize'], 'newWindow' => $settings['primaryNewWindow'],
            'appearance' => $settings['primaryAppearance']];
        foreach ([$primary, ...$settings['buttons']] as $button) {
            $buttons .= $registry->render(['type' => 'core/button', 'version' => 1, 'attributes' => $button]);
        }
        $actions = $buttons === '' ? '' : '<div class="widget-cta-actions widget-cta-actions-'
            . $settings['buttonLayout'] . '">' . $buttons . '</div>';
        $content = $heading . $copy . $actions;
        return $content === '' ? '' : '<div class="widget-cta widget-cta-'
            . $settings['surface'] . ' widget-cta-align-' . $settings['align'] . '">'
             . $content . '</div>';
    });

    $imageFields = [
        'source' => ['type' => 'image-url', 'altField' => 'alt', 'label' => 'Image URL (site path or HTTPS)', 'default' => '', 'maxLength' => 2048],
        'alt' => ['type' => 'text', 'label' => 'Alternative text (blank for decorative images)', 'default' => '', 'maxLength' => 500],
        'caption' => ['type' => 'text', 'label' => 'Caption', 'default' => '', 'maxLength' => 500],
        'destination' => ['type' => 'url', 'label' => 'Image link destination', 'default' => '', 'maxLength' => 2048],
        'newWindow' => ['type' => 'select', 'label' => 'Open image link in a new tab', 'default' => 'no', 'options' => ['no', 'yes']],
        'lightbox' => ['type' => 'select', 'label' => 'Open full-size image', 'default' => 'off', 'options' => ['off', 'on']],
        'linkLabel' => ['type' => 'text', 'label' => 'Image link label (optional)', 'default' => '', 'maxLength' => 200],
    ];
    $opensLightbox = static fn (array $image): bool =>
        $image['source'] !== '' && $image['destination'] === '' && $image['lightbox'] === 'on';
    $lightboxScript = './assets/image-lightbox.js';
    $registry->register('core/image', 'Image', 'Images', 1, $imageFields + [
        'width' => ['type' => 'select', 'label' => 'Maximum width (%)', 'default' => 100, 'options' => [25, 50, 75, 100]],
        'alignment' => ['type' => 'select', 'label' => 'Alignment', 'default' => 'start',
            'options' => ['start', 'center', 'end']],
    ], static function (array $settings) use ($opensLightbox, $mediaMetadata): string {
        if ($settings['source'] === '') {
            return '';
        }
        $caption = $settings['caption'] === '' ? '' : '<figcaption>' . escape($settings['caption']) . '</figcaption>';
        $responsive = '';
        if ($mediaMetadata !== null && preg_match('/\A\?media=([a-f0-9]{32})\z/', $settings['source'], $match)) {
            $asset = $mediaMetadata($match[1]);
            if (!empty($asset['variants'])) {
                $sources = [];
                foreach ($asset['variants'] as $width) {
                    $sources[] = $settings['source'] . '&width=' . $width . ' ' . $width . 'w';
                }
                $sources[] = $settings['source'] . ' ' . $asset['width'] . 'w';
                $responsive = ' srcset="' . escape(implode(', ', $sources)) . '" sizes="auto, '
                    . $settings['width'] . 'vw"';
            }
        }
        $image = '<img src="' . escape($settings['source']) . '" alt="' . escape($settings['alt'])
            . '" loading="lazy" decoding="async" referrerpolicy="no-referrer"' . $responsive . '>';
        if ($settings['destination'] !== '') {
            $label = trim($settings['linkLabel']);
            if ($label === '' && trim($settings['alt']) === '') {
                $label = trim($settings['caption']) ?: 'Open linked content';
            }
            $labelAttribute = $label === '' ? '' : ' aria-label="' . escape($label) . '"';
            $target = $settings['newWindow'] === 'yes' ? ' target="_blank" rel="noopener noreferrer"' : '';
            $image = '<a class="widget-image-link" href="' . escape($settings['destination']) . '"'
                . $labelAttribute . $target . '>' . $image . '</a>';
        }
        if ($opensLightbox($settings)) {
            $label = trim($settings['alt']) ?: (trim($settings['caption']) ?: 'Full-size image');
            $image = '<a class="widget-image-link" data-image-lightbox href="' . escape($settings['source'])
                . '" aria-label="' . escape('Enlarge: ' . $label) . '">' . $image . '</a>';
        }
        return '<figure class="widget-image widget-image-width-' . $settings['width'] . ' widget-image-align-'
            . $settings['alignment'] . '">' . $image . $caption . '</figure>';
    }, static fn (array $settings): array => $opensLightbox($settings) ? [$lightboxScript] : []);

    $registry->register('core/image-grid', 'Image Grid', 'Images', 1, [
        'images' => ['type' => 'repeater', 'label' => 'Images', 'default' => [], 'maxItems' => 32,
            'fields' => $imageFields],
        'columns' => ['type' => 'select', 'label' => 'Desktop columns', 'default' => 3, 'options' => [2, 3, 4]],
        'spacing' => ['type' => 'select', 'label' => 'Spacing', 'default' => 'regular',
            'options' => ['compact', 'regular', 'wide']],
        'fit' => ['type' => 'select', 'label' => 'Image fitting', 'default' => 'natural',
            'options' => ['natural', 'square', 'landscape']],
    ], static function (array $settings) use ($registry): string {
        $items = '';
        foreach ($settings['images'] as $image) {
            $items .= $registry->render(['type' => 'core/image', 'version' => 1, 'attributes' => $image]);
        }
        return $items === '' ? '' : '<div class="widget-image-grid widget-image-grid-' . $settings['columns']
            . ' widget-image-grid-' . $settings['spacing'] . ' widget-image-grid-' . $settings['fit'] . '">'
            . $items . '</div>';
    }, static fn (array $settings): array => array_filter($settings['images'], $opensLightbox) === []
        ? [] : [$lightboxScript]);

    $richSegments = [
        'text' => ['type' => 'textarea', 'label' => 'Segment text', 'default' => '', 'maxLength' => 4000],
        'format' => ['type' => 'select', 'label' => 'Emphasis', 'default' => 'normal',
            'options' => ['normal', 'bold', 'italic', 'bold-italic']],
        'underline' => ['type' => 'select', 'label' => 'Underline', 'default' => 'no', 'options' => ['no', 'yes']],
        'strike' => ['type' => 'select', 'label' => 'Strikethrough', 'default' => 'no', 'options' => ['no', 'yes']],
        'color' => ['type' => 'select', 'label' => 'Text color', 'default' => 'default',
            'options' => ['default', 'navy', 'plum', 'rust'],
            'optionLabels' => ['default' => 'Default', 'navy' => 'Navy', 'plum' => 'Plum', 'rust' => 'Rust']],
        'link' => ['type' => 'url', 'label' => 'Link destination (optional)', 'default' => '', 'maxLength' => 2048],
        'audio' => ['type' => 'audio-url', 'label' => 'Inline audio', 'default' => '', 'maxLength' => 39],
        'video' => ['type' => 'video-url', 'label' => 'Inline video', 'default' => '', 'maxLength' => 39],
        'image' => ['type' => 'image-url', 'altField' => 'alt', 'label' => 'Inline image URL (optional)', 'default' => '', 'maxLength' => 2048],
        'alt' => ['type' => 'text', 'label' => 'Inline image alternative text', 'default' => '', 'maxLength' => 500],
    ];
    $validateRichSegments = static function (array $segments): void {
        foreach ($segments as $segment) {
            $source = $segment['audio'] !== '' ? $segment['audio'] : $segment['video'];
            if ($source !== '' && (!preg_match('/\A\?media=[a-f0-9]{32}\z/', $source)
                || ($segment['audio'] !== '' && $segment['video'] !== '') || $segment['image'] !== '' || $segment['link'] !== '' || $segment['text'] !== ''
                || $segment['format'] !== 'normal' || $segment['underline'] !== 'no'
                || $segment['strike'] !== 'no' || $segment['color'] !== 'default')) {
                throw new DomainException('Inline audio or video must be an uploaded file in its own segment.');
            }
            if ($segment['image'] !== '' && ($segment['text'] !== '' || $segment['format'] !== 'normal'
                || $segment['underline'] === 'yes' || $segment['strike'] === 'yes' || $segment['color'] !== 'default')) {
                throw new DomainException('An image segment cannot also contain text or emphasis.');
            }
            if ($segment['image'] === '' && $segment['alt'] !== '') throw new DomainException('Alternative text needs an image.');
        }
    };
    $validateRichContent = static function (array $settings) use ($validateRichSegments): void {
        foreach ($settings['blocks'] as $block) {
            $validateRichSegments($block['segments']);
            if ($block['type'] !== 'table') {
                if ($block['rows'] !== []) throw new DomainException('Only table blocks can contain table rows.');
                continue;
            }
            if ($block['segments'] !== [] || $block['rows'] === []) throw new DomainException('A table needs rows and cannot contain separate text segments.');
            $grid = array_fill(0, count($block['rows']), []);
            foreach ($block['rows'] as $rowIndex => $row) {
                $column = 0;
                foreach ($row['cells'] as $cell) {
                    while (isset($grid[$rowIndex][$column])) ++$column;
                    $endRow = $rowIndex + $cell['rowspan'];
                    $endColumn = $column + $cell['colspan'];
                    if ($endRow > count($grid) || $endColumn > 10) throw new DomainException('Table cell spans exceed the table limits.');
                    for ($y = $rowIndex; $y < $endRow; ++$y) {
                        for ($x = $column; $x < $endColumn; ++$x) {
                            if (isset($grid[$y][$x])) throw new DomainException('Table cell spans overlap.');
                            $grid[$y][$x] = true;
                        }
                    }
                    $column = $endColumn;
                    $validateRichSegments($cell['segments']);
                    foreach ($cell['paragraphs'] as $paragraph) $validateRichSegments($paragraph['segments']);
                }
            }
            $width = count($grid[0]);
            foreach ($grid as $row) {
                if ($width === 0 || count($row) !== $width || max(array_keys($row)) !== $width - 1) {
                    throw new DomainException('Table cells must cover a rectangular grid.');
                }
            }
        }
    };
    $renderRichSegments = static function (array $segments): string {
        $content = '';
        foreach ($segments as $segment) {
            if ($segment['audio'] !== '' || $segment['video'] !== '') {
                $kind = $segment['audio'] !== '' ? 'audio' : 'video';
                $label = ucfirst($kind) . ' clip';
                $source = escape($segment[$kind]);
                $content .= '<' . $kind . ' controls preload="none" aria-label="' . $label . '" src="' . $source
                    . '"><a href="' . $source . '">' . $label . '</a></' . $kind . '>';
                continue;
            }
            if ($segment['image'] !== '') {
                $text = '<img src="' . escape($segment['image']) . '" alt="' . escape($segment['alt'])
                    . '" loading="lazy" decoding="async" referrerpolicy="no-referrer">';
            } else {
                if ($segment['text'] === '') continue;
                $text = escape($segment['text']);
                if (in_array($segment['format'], ['bold', 'bold-italic'], true)) $text = '<strong>' . $text . '</strong>';
                if (in_array($segment['format'], ['italic', 'bold-italic'], true)) $text = '<em>' . $text . '</em>';
                if ($segment['underline'] === 'yes') $text = '<u>' . $text . '</u>';
                if ($segment['strike'] === 'yes') $text = '<s>' . $text . '</s>';
                if ($segment['color'] !== 'default') $text = '<span class="rich-color-' . $segment['color'] . '">' . $text . '</span>';
            }
            if ($segment['link'] !== '') $text = '<a href="' . escape($segment['link']) . '">' . $text . '</a>';
            $content .= $text;
        }
        return $content;
    };

    $richAlignment = ['type' => 'select', 'label' => 'Text alignment', 'default' => 'start', 'options' => ['start', 'center', 'end']];
    $alignmentClass = static fn (array $item): string => $item['align'] === 'start' ? '' : ' rich-align-' . $item['align'];
    $registry->register('core/editor', 'Editor', 'Content', 1, [
        'blocks' => ['type' => 'repeater', 'label' => 'Content blocks', 'default' => [], 'maxItems' => 40, 'fields' => [
            'type' => ['type' => 'select', 'label' => 'Block type', 'default' => 'paragraph',
                'options' => ['paragraph', 'heading2', 'heading3', 'heading4', 'heading5', 'heading6', 'quote', 'bullet', 'numbered', 'table']],
            'align' => $richAlignment,
            'segments' => ['type' => 'repeater', 'label' => 'Text segments', 'default' => [], 'maxItems' => 20, 'fields' => $richSegments],
            'rows' => ['type' => 'repeater', 'label' => 'Table rows', 'default' => [], 'maxItems' => 20, 'when' => ['field' => 'type', 'equals' => 'table'], 'fields' => [
                'cells' => ['type' => 'repeater', 'label' => 'Table cells', 'default' => [], 'maxItems' => 10, 'fields' => [
                    'header' => ['type' => 'select', 'label' => 'Header cell', 'default' => 'no', 'options' => ['no', 'yes']],
                    'colspan' => ['type' => 'number', 'label' => 'Columns spanned', 'default' => 1, 'min' => 1, 'max' => 10],
                    'rowspan' => ['type' => 'number', 'label' => 'Rows spanned', 'default' => 1, 'min' => 1, 'max' => 20],
                    'align' => $richAlignment,
                    'segments' => ['type' => 'repeater', 'label' => 'Cell segments', 'default' => [], 'maxItems' => 20, 'fields' => $richSegments],
                    'paragraphs' => ['type' => 'repeater', 'label' => 'Additional cell paragraphs', 'default' => [], 'maxItems' => 9, 'fields' => [
                        'align' => $richAlignment,
                        'segments' => ['type' => 'repeater', 'label' => 'Paragraph segments', 'default' => [], 'maxItems' => 20, 'fields' => $richSegments],
                    ]],
                ]],
            ]],
        ]],
    ], static function (array $settings) use ($renderRichSegments, $alignmentClass): string {
        $output = '';
        $list = '';
        foreach ($settings['blocks'] as $block) {
            if ($block['type'] === 'table') {
                if ($list !== '') { $output .= '</' . $list . '>'; $list = ''; }
                $output .= '<table' . ($block['align'] === 'start' ? '' : ' class="' . trim($alignmentClass($block)) . '"') . '><tbody>';
                foreach ($block['rows'] as $rowIndex => $row) {
                    $output .= '<tr>';
                    foreach ($row['cells'] as $columnIndex => $cell) {
                        $header = $cell['header'] === 'yes';
                        $tag = $header ? 'th' : 'td';
                        $span = ($cell['colspan'] > 1 ? ' colspan="' . $cell['colspan'] . '"' : '')
                            . ($cell['rowspan'] > 1 ? ' rowspan="' . $cell['rowspan'] . '"' : '');
                        $scope = !$header || $span !== '' ? '' : ($rowIndex === 0 ? ' scope="col"' : ($columnIndex === 0 ? ' scope="row"' : ''));
                        $text = $renderRichSegments($cell['segments']);
                        if ($cell['paragraphs'] !== []) {
                            $text = '<p>' . $text . '</p>';
                            foreach ($cell['paragraphs'] as $paragraph) {
                                $text .= '<p class="rich-align-' . $paragraph['align'] . '">' . $renderRichSegments($paragraph['segments']) . '</p>';
                            }
                        }
                        $output .= '<' . $tag . $scope . $span . ($cell['align'] === 'start' ? '' : ' class="' . trim($alignmentClass($cell)) . '"') . '>' . $text . '</' . $tag . '>';
                    }
                    $output .= '</tr>';
                }
                $output .= '</tbody></table>';
                continue;
            }
            $content = $renderRichSegments($block['segments']);
            if ($content === '') continue;
            $nextList = match ($block['type']) { 'bullet' => 'ul', 'numbered' => 'ol', default => '' };
            if ($list !== $nextList) {
                if ($list !== '') $output .= '</' . $list . '>';
                if ($nextList !== '') $output .= '<' . $nextList . '>';
                $list = $nextList;
            }
            if ($list !== '') {
                $output .= '<li class="copy' . $alignmentClass($block) . '">' . $content . '</li>';
            } else {
                $tag = match ($block['type']) {
                    'heading2' => 'h2', 'heading3' => 'h3', 'heading4' => 'h4',
                    'heading5' => 'h5', 'heading6' => 'h6', 'quote' => 'blockquote', default => 'p',
                };
                $output .= '<' . $tag . ' class="copy' . $alignmentClass($block) . '">' . $content . '</' . $tag . '>';
            }
        }
        if ($list !== '') $output .= '</' . $list . '>';
        return $output === '' ? '' : '<div class="widget-editor">' . $output . '</div>';
    }, null, $validateRichContent);

    $sliderFields = [
        'autoplay' => ['type' => 'select', 'label' => 'Automatic slide rotation', 'default' => 'no', 'options' => ['no', 'yes']],
        'interval' => ['type' => 'number', 'label' => 'Seconds between slides', 'default' => 5, 'min' => 3, 'max' => 60],
    ];
    $renderSlider = static function (array $slides, string $label, array $settings): string {
        if ($slides === []) return '';
        $count = count($slides);
        $items = '';
        foreach ($slides as $index => $slide) {
            $items .= '<div data-slide role="group" aria-roledescription="slide" aria-label="'
                . ($index + 1) . ' of ' . $count . '">' . $slide . '</div>';
        }
        $rotation = $settings['autoplay'] === 'yes' ? '<button type="button" data-slider-rotation>Stop automatic rotation</button> ' : '';
        $controls = $count < 2 ? '' : '<div data-slider-controls hidden>' . $rotation . '<button type="button" data-slider-previous>Previous slide</button>'
            . '<button type="button" data-slider-next>Next slide</button> <span data-slider-status aria-live="polite"></span></div>';
        return '<section class="widget-slider" data-slider data-autoplay="' . $settings['autoplay'] . '" data-interval="' . $settings['interval'] . '" role="region" aria-roledescription="carousel" aria-label="'
            . escape($label) . '">' . $items . $controls . '</section>';
    };

    $registry->register('core/layout-slider', 'Layout Slider', 'Layout', 1, $sliderFields + [
        'label' => ['type' => 'text', 'label' => 'Slider label', 'default' => 'Layout slider', 'maxLength' => 200],
        'slides' => ['type' => 'repeater', 'label' => 'Slides', 'default' => [], 'maxItems' => 20, 'fields' => [
            'layout' => ['type' => 'layout', 'label' => 'Slide layout', 'default' => ['rows' => []]],
        ]],
    ], static function (array $settings, ?string $id, ?array $path = null) use ($renderSlider, $renderEmbeddedLayout): string {
        $slides = [];
        foreach ($settings['slides'] as $index => $slide) {
            $body = $renderEmbeddedLayout($slide['layout'], ($id ?? 'layout-slider') . ':' . $index, $path === null ? null : [...$path, 'slide-' . $index]);
            if ($body !== '') $slides[] = '<div class="widget-layout-slide">' . $body . '</div>';
        }
        return $renderSlider($slides, trim($settings['label']) ?: 'Layout slider', $settings);
    }, static fn (array $settings): array => ['./assets/widget-slider.js'],
        static function (array $settings) use ($validateEmbeddedLayout): void {
            foreach ($settings['slides'] as $slide) $validateEmbeddedLayout($slide['layout']);
        });

    $registry->register('core/image-slider', 'Image Slider', 'Images', 1, $sliderFields + [
        'label' => ['type' => 'text', 'label' => 'Slider label', 'default' => 'Image slider', 'maxLength' => 200],
        'images' => ['type' => 'repeater', 'label' => 'Slides', 'default' => [], 'maxItems' => 32,
            'fields' => $imageFields],
    ], static function (array $settings) use ($registry, $renderSlider): string {
        $slides = [];
        foreach ($settings['images'] as $image) {
            $rendered = $registry->render(['type' => 'core/image', 'version' => 1, 'attributes' => $image]);
            if ($rendered !== '') $slides[] = $rendered;
        }
        return $renderSlider($slides, trim($settings['label']) ?: 'Image slider', $settings);
    }, static function (array $settings) use ($opensLightbox, $lightboxScript): array {
        $scripts = ['./assets/widget-slider.js'];
        if (array_filter($settings['images'], $opensLightbox) !== []) $scripts[] = $lightboxScript;
        return $scripts;
    });

    $registry->register('core/anything-carousel', 'Anything Carousel', 'Interactive', 1, $sliderFields + [
        'label' => ['type' => 'text', 'label' => 'Carousel label', 'default' => 'Content carousel', 'maxLength' => 200],
        'slides' => ['type' => 'repeater', 'label' => 'Slides', 'default' => [], 'maxItems' => 20,
            'fields' => $registry->settings()['core/editor']['fields'] + [
                'layout' => ['type' => 'layout', 'label' => 'Slide layout (optional)', 'default' => ['rows' => []]],
            ]],
    ], static function (array $settings, ?string $id, ?array $path = null) use ($registry, $renderSlider, $renderEmbeddedLayout): string {
        $slides = [];
        foreach ($settings['slides'] as $index => $slide) {
            $content = $slide['layout']['rows'] === []
                ? $registry->render(['type' => 'core/editor', 'version' => 1, 'attributes' => $slide])
                : $renderEmbeddedLayout($slide['layout'], ($id ?? 'anything-carousel') . ':' . $index, $path === null ? null : [...$path, 'slide-' . $index]);
            if ($content !== '') $slides[] = '<div class="widget-anything-carousel">' . $content . '</div>';
        }
        return $renderSlider($slides, trim($settings['label']) ?: 'Content carousel', $settings);
    }, static fn (array $settings): array => ['./assets/widget-slider.js'],
        static function (array $settings) use ($validateEmbeddedLayout, $validateRichContent): void {
            foreach ($settings['slides'] as $slide) {
                $validateEmbeddedLayout($slide['layout']);
                $validateRichContent($slide);
            }
        });

    $registry->register('core/hero', 'Hero Image', 'Images', 1, $sliderFields + [
        'label' => ['type' => 'text', 'label' => 'Slider label', 'default' => 'Featured content', 'maxLength' => 200],
        'slides' => ['type' => 'repeater', 'label' => 'Slides', 'default' => [], 'maxItems' => 20, 'fields' => [
            'source' => $imageFields['source'],
            'alt' => $imageFields['alt'],
            'heading' => ['type' => 'text', 'label' => 'Headline', 'default' => '', 'maxLength' => 500],
            'copy' => ['type' => 'textarea', 'label' => 'Supporting text', 'default' => '', 'maxLength' => 4000],
            'buttonLabel' => ['type' => 'text', 'label' => 'Button label', 'default' => '', 'maxLength' => 200],
            'buttonUrl' => ['type' => 'url', 'label' => 'Button destination', 'default' => '', 'maxLength' => 2048],
        ]],
    ], static function (array $settings) use ($registry, $renderSlider): string {
        $slides = [];
        foreach ($settings['slides'] as $slide) {
            if ($slide['source'] === '' && trim($slide['heading']) === '' && trim($slide['copy']) === ''
                && ($slide['buttonLabel'] === '' || $slide['buttonUrl'] === '')) continue;
            $image = $registry->render(['type' => 'core/image', 'version' => 1, 'attributes' => [
                'source' => $slide['source'], 'alt' => $slide['alt']]]);
            $heading = trim($slide['heading']) === '' ? '' : '<h2>' . escape($slide['heading']) . '</h2>';
            $copy = trim($slide['copy']) === '' ? '' : '<p class="copy">' . escape($slide['copy']) . '</p>';
            $button = $registry->render(['type' => 'core/button', 'version' => 1, 'attributes' => [
                'label' => $slide['buttonLabel'], 'destination' => $slide['buttonUrl']]]);
            $slides[] = '<div class="widget-hero-slide">' . $image . '<div class="widget-hero-content">'
                . $heading . $copy . $button . '</div></div>';
        }
        return $renderSlider($slides, trim($settings['label']) ?: 'Featured content', $settings);
    }, static fn (array $settings): array => ['./assets/widget-slider.js']);

    $registry->register('core/masonry', 'Simple Masonry Layout', 'Images', 1, [
        'images' => ['type' => 'repeater', 'label' => 'Images', 'default' => [], 'maxItems' => 32,
            'fields' => $imageFields],
        'columns' => ['type' => 'select', 'label' => 'Desktop columns', 'default' => 3, 'options' => [2, 3, 4]],
        'spacing' => ['type' => 'select', 'label' => 'Spacing', 'default' => 'regular',
            'options' => ['compact', 'regular', 'wide']],
    ], static function (array $settings) use ($registry): string {
        $items = '';
        foreach ($settings['images'] as $image) {
            $items .= $registry->render(['type' => 'core/image', 'version' => 1, 'attributes' => $image]);
        }
        return $items === '' ? '' : '<div class="widget-masonry widget-masonry-' . $settings['columns']
            . ' widget-masonry-' . $settings['spacing'] . '">' . $items . '</div>';
    }, static fn (array $settings): array => array_filter($settings['images'], $opensLightbox) === []
        ? [] : [$lightboxScript]);

    $registry->register('core/accordion', 'Accordion', 'Interactive', 1, [
        'panels' => ['type' => 'repeater', 'label' => 'Panels', 'default' => [], 'maxItems' => 30, 'fields' => [
            'heading' => ['type' => 'text', 'label' => 'Panel heading', 'default' => '', 'maxLength' => 200],
            'content' => ['type' => 'textarea', 'label' => 'Panel text', 'default' => '', 'maxLength' => 10000],
            'initial' => ['type' => 'select', 'label' => 'Initial state', 'default' => 'closed', 'options' => ['closed', 'open']],
        ]],
        'mode' => ['type' => 'select', 'label' => 'Expansion', 'default' => 'single', 'options' => ['single', 'multiple']],
        'surface' => ['type' => 'select', 'label' => 'Surface', 'default' => 'outlined', 'options' => ['outlined', 'tinted']],
    ], static function (array $settings, ?string $id): string {
        $single = $settings['mode'] === 'single' && $id !== null;
        $name = $single ? ' name="accordion-' . escape($id) . '"' : '';
        $output = '';
        $hasOpen = false;
        foreach ($settings['panels'] as $panel) {
            if (trim($panel['heading']) === '') {
                continue;
            }
            $open = $panel['initial'] === 'open' && (!$single || !$hasOpen);
            $hasOpen = $hasOpen || $open;
            $output .= '<details' . $name . ($open ? ' open' : '') . '><summary>' . escape($panel['heading'])
                . '</summary><p class="copy">' . escape($panel['content']) . '</p></details>';
        }
        return $output === '' ? '' : '<div class="widget-accordion widget-accordion-' . $settings['surface']
            . '">' . $output . '</div>';
    });

    $registry->register('core/tabs', 'Tabs', 'Interactive', 1, [
        'panels' => ['type' => 'repeater', 'label' => 'Tabs', 'default' => [], 'maxItems' => 30, 'fields' => [
            'heading' => ['type' => 'text', 'label' => 'Tab label', 'default' => '', 'maxLength' => 200],
            'content' => ['type' => 'textarea', 'label' => 'Tab text', 'default' => '', 'maxLength' => 10000],
        ]],
        'label' => ['type' => 'text', 'label' => 'Tab group label', 'default' => 'Content tabs', 'maxLength' => 200],
        'orientation' => ['type' => 'select', 'label' => 'Orientation', 'default' => 'horizontal',
            'options' => ['horizontal', 'vertical']],
        'initial' => ['type' => 'select', 'label' => 'Initially selected tab', 'default' => 1, 'options' => range(1, 30)],
    ], static function (array $settings, ?string $id): string {
        $panels = array_values(array_filter($settings['panels'], static fn (array $panel): bool => trim($panel['heading']) !== ''));
        if ($panels === [] || $id === null) {
            return '';
        }
        $buttons = '';
        $body = '';
        foreach ($panels as $index => $panel) {
            $key = escape('widget-tabs-' . $id . '-' . $index);
            $label = escape($panel['heading']);
            $buttons .= '<button type="button" id="' . $key . '-tab" data-panel="' . $key . '-panel">' . $label . '</button>';
            $body .= '<section id="' . $key . '-panel" data-tab-panel><h3 data-tab-heading>' . $label
                . '</h3><p class="copy">' . escape($panel['content']) . '</p></section>';
        }
        $orientation = $settings['orientation'];
        return '<div class="widget-tabs widget-tabs-' . $orientation . '" data-tabs data-initial="'
            . min($settings['initial'] - 1, count($panels) - 1) . '"><div hidden data-tab-list aria-label="'
            . escape(trim($settings['label']) ?: 'Content tabs') . '" data-orientation="' . $orientation . '">'
            . $buttons . '</div><div>' . $body . '</div></div>';
    }, static fn (array $settings): array => ['./assets/widget-tabs.js']);

    $registry->register('core/testimonials', 'Testimonials', 'Marketing', 1, [
        'entries' => ['type' => 'repeater', 'label' => 'Testimonials', 'default' => [], 'maxItems' => 24, 'fields' => [
            'quote' => ['type' => 'textarea', 'label' => 'Testimonial', 'default' => '', 'maxLength' => 4000],
            'name' => ['type' => 'text', 'label' => 'Author name', 'default' => '', 'maxLength' => 200],
            'role' => ['type' => 'text', 'label' => 'Role or organization', 'default' => '', 'maxLength' => 200],
            'rating' => ['type' => 'select', 'label' => 'Rating (0 hides rating)', 'default' => 0, 'options' => range(0, 5)],
        ] + array_intersect_key($imageFields, ['source' => true, 'alt' => true])],
        'presentation' => ['type' => 'select', 'label' => 'Presentation', 'default' => 'grid', 'options' => ['grid', 'list']],
        'portrait' => ['type' => 'select', 'label' => 'Photo shape', 'default' => 'circle', 'options' => ['circle', 'square']],
    ], static function (array $settings) use ($registry): string {
        $entries = '';
        foreach ($settings['entries'] as $entry) {
            if (trim($entry['quote']) === '') {
                continue;
            }
            $photo = $registry->render(['type' => 'core/image', 'version' => 1, 'attributes' => [
                'source' => $entry['source'], 'alt' => $entry['alt'],
            ]]);
            $rating = $entry['rating'] ? '<p class="widget-testimonial-rating">' . $entry['rating'] . ' out of 5</p>' : '';
            $author = implode(' · ', array_filter([trim($entry['name']), trim($entry['role'])],
                static fn (string $part): bool => $part !== ''));
            $credit = $author === '' && $photo === '' ? '' : '<footer class="widget-testimonial-credit">'
                . $photo . ($author === '' ? '' : '<p>' . escape($author) . '</p>') . '</footer>';
            $entries .= '<article class="widget-testimonial"><blockquote><p class="copy">' . escape($entry['quote'])
                . '</p></blockquote>' . $rating . $credit . '</article>';
        }
        return $entries === '' ? '' : '<div class="widget-testimonials widget-testimonials-' . $settings['presentation']
            . ' widget-testimonials-' . $settings['portrait'] . '">' . $entries . '</div>';
    });

    $registry->register('core/price-table', 'Price Table', 'Marketing', 1, [
        'columns' => ['type' => 'select', 'label' => 'Price table desktop columns', 'default' => 'auto', 'options' => ['auto', 1, 2, 3, 4]],
        'tabletColumns' => ['type' => 'select', 'label' => 'Price table tablet columns', 'default' => 'auto', 'options' => ['auto', 1, 2, 3, 4]],
        'mobileColumns' => ['type' => 'select', 'label' => 'Price table mobile columns', 'default' => 'auto', 'options' => ['auto', 1, 2]],
        'headingLevel' => ['type' => 'select', 'label' => 'Plan heading level', 'default' => 2, 'options' => [2, 3, 4, 5, 6]],
        'alignment' => ['type' => 'select', 'label' => 'Plan content alignment', 'default' => 'start', 'options' => ['start', 'center', 'end']],
        'spacing' => ['type' => 'select', 'label' => 'Plan spacing', 'default' => 'normal', 'options' => ['compact', 'normal', 'spacious']],
        'surface' => ['type' => 'select', 'label' => 'Plan surface', 'default' => 'outlined', 'options' => ['outlined', 'plain', 'tinted']],
        'plans' => ['type' => 'repeater', 'label' => 'Plans', 'default' => [], 'maxItems' => 8, 'fields' => [
            'name' => ['type' => 'text', 'label' => 'Plan name', 'default' => '', 'maxLength' => 200],
            'description' => ['type' => 'textarea', 'label' => 'Plan description', 'default' => '', 'maxLength' => 1000],
            'price' => ['type' => 'text', 'label' => 'Regular price', 'default' => '', 'maxLength' => 40],
            'sale' => ['type' => 'text', 'label' => 'Sale price', 'default' => '', 'maxLength' => 40],
            'currency' => ['type' => 'text', 'label' => 'Currency label', 'default' => '', 'maxLength' => 12],
            'period' => ['type' => 'text', 'label' => 'Billing period', 'default' => '', 'maxLength' => 80],
            'featured' => ['type' => 'select', 'label' => 'Featured plan', 'default' => 'no', 'options' => ['no', 'yes']],
            'featuredLabel' => ['type' => 'text', 'label' => 'Featured plan label', 'default' => 'Featured plan', 'maxLength' => 100],
            'features' => ['type' => 'repeater', 'label' => 'Features', 'default' => [], 'maxItems' => 25, 'fields' => [
                'text' => ['type' => 'text', 'label' => 'Feature', 'default' => '', 'maxLength' => 250],
                'icon' => ['type' => 'select', 'label' => 'Feature icon', 'default' => 'none',
                    'options' => ['none', 'check', 'globe', 'heart', 'mail', 'phone', 'pin', 'star']],
            ]],
        ] + array_diff_key($buttonFields, ['alignment' => true])],
    ], static function (array $settings) use ($registry): string {
        $plans = '';
        foreach ($settings['plans'] as $plan) {
            if (trim($plan['name']) === '') {
                continue;
            }
            $currency = $plan['currency'] === '' ? '' : escape($plan['currency']) . ' ';
            $regular = $plan['price'] === '' ? '' : $currency . escape($plan['price']);
            $sale = $plan['sale'] === '' ? '' : $currency . escape($plan['sale']);
            $prices = $sale === '' ? $regular : ($regular === '' ? '' : '<del>Regular ' . $regular . '</del> ')
                . '<strong>Sale ' . $sale . '</strong>';
            $features = '';
            foreach ($plan['features'] as $feature) {
                if (trim($feature['text']) !== '') {
                    $icon = $feature['icon'] === 'none' ? '' : $registry->render([
                        'type' => 'core/icon', 'version' => 1, 'attributes' => ['icon' => $feature['icon'], 'size' => 24],
                    ]);
                    $features .= '<li>' . $icon . escape($feature['text']) . '</li>';
                }
            }
            $button = $registry->render(['type' => 'core/button', 'version' => 1,
                'attributes' => $plan + ['alignment' => $settings['alignment']]]);
            $featured = $plan['featured'] === 'yes';
            $plans .= '<article class="widget-price-plan' . ($featured ? ' widget-price-featured' : '') . '">'
                . ($featured && trim($plan['featuredLabel']) !== '' ? '<p class="widget-price-badge">' . escape($plan['featuredLabel']) . '</p>' : '')
                . '<h' . $settings['headingLevel'] . ' class="widget-price-heading">' . escape($plan['name'])
                . '</h' . $settings['headingLevel'] . '>'
                . ($plan['description'] === '' ? '' : '<p class="copy">' . escape($plan['description']) . '</p>')
                . ($prices === '' ? '' : '<p class="widget-price-amount">' . $prices
                    . ($plan['period'] === '' ? '' : ' <span>' . escape($plan['period']) . '</span>') . '</p>')
                . ($features === '' ? '' : '<ul>' . $features . '</ul>')
                . ($button === '' ? '' : '<div class="widget-price-action">' . $button . '</div>') . '</article>';
        }
        return $plans === '' ? '' : '<div class="widget-price-table widget-price-columns-' . $settings['columns']
            . ' widget-price-tablet-' . $settings['tabletColumns'] . ' widget-price-mobile-' . $settings['mobileColumns']
            . ' widget-price-align-' . $settings['alignment'] . ' widget-price-spacing-' . $settings['spacing']
            . ' widget-price-surface-' . $settings['surface']
            . '">' . $plans . '</div>';
    });

    $registry->register('core/features', 'Features', 'Marketing', 1, [
        'items' => ['type' => 'repeater', 'label' => 'Features', 'default' => [], 'maxItems' => 24, 'fields' => [
            'heading' => ['type' => 'text', 'label' => 'Feature title', 'default' => '', 'maxLength' => 200],
            'description' => ['type' => 'textarea', 'label' => 'Feature description', 'default' => '', 'maxLength' => 4000],
            'destination' => ['type' => 'url', 'label' => 'Feature destination', 'default' => '', 'maxLength' => 2048],
            'newWindow' => ['type' => 'select', 'label' => 'Open feature link in a new tab', 'default' => 'no', 'options' => ['no', 'yes']],
            'linkImage' => ['type' => 'select', 'label' => 'Link feature image', 'default' => 'no', 'options' => ['no', 'yes']],
            'icon' => ['type' => 'select', 'label' => 'Feature icon', 'default' => 'none',
                'options' => ['none', 'check', 'globe', 'heart', 'mail', 'phone', 'pin', 'star']],
        ] + array_intersect_key($imageFields, ['source' => true, 'alt' => true])],
        'columns' => ['type' => 'select', 'label' => 'Desktop columns', 'default' => 3, 'options' => [1, 2, 3, 4]],
        'tabletColumns' => ['type' => 'select', 'label' => 'Tablet columns', 'default' => 'auto', 'options' => ['auto', 1, 2, 3, 4]],
        'mobileColumns' => ['type' => 'select', 'label' => 'Mobile columns', 'default' => 1, 'options' => [1, 2]],
        'surface' => ['type' => 'select', 'label' => 'Card surface', 'default' => 'plain', 'options' => ['plain', 'outlined', 'tinted']],
        'iconSize' => ['type' => 'select', 'label' => 'Icon size', 'default' => 32, 'options' => [24, 32, 48, 64]],
        'iconContainer' => ['type' => 'select', 'label' => 'Icon container', 'default' => 'plain', 'options' => ['plain', 'circle', 'square']],
        'alignment' => ['type' => 'select', 'label' => 'Card alignment', 'default' => 'start', 'options' => ['start', 'center', 'end']],
        'spacing' => ['type' => 'select', 'label' => 'Card spacing', 'default' => 'normal', 'options' => ['compact', 'normal', 'spacious']],
        'headingLevel' => ['type' => 'select', 'label' => 'Feature heading level', 'default' => 2, 'options' => [2, 3, 4, 5, 6]],
    ], static function (array $settings) use ($registry): string {
        $cards = '';
        foreach ($settings['items'] as $item) {
            $heading = trim($item['heading']);
            if ($heading === '') {
                continue;
            }
            $title = escape($heading);
            if ($item['destination'] !== '') {
                $target = $item['newWindow'] === 'yes' ? ' target="_blank" rel="noopener noreferrer"' : '';
                $title = '<a href="' . escape($item['destination']) . '"' . $target . '>' . $title . '</a>';
            }
            $image = $registry->render(['type' => 'core/image', 'version' => 1, 'attributes' => [
                'source' => $item['source'], 'alt' => $item['alt'], 'alignment' => $settings['alignment'],
                'destination' => $item['linkImage'] === 'yes' ? $item['destination'] : '',
                'linkLabel' => $heading, 'newWindow' => $item['newWindow'],
            ]]);
            $icon = $item['icon'] === 'none' ? '' : $registry->render([
                'type' => 'core/icon', 'version' => 1, 'attributes' => ['icon' => $item['icon'], 'size' => $settings['iconSize']],
            ]);
            if ($icon !== '') {
                $icon = '<div class="widget-feature-icon widget-feature-icon-' . $settings['iconContainer'] . '">' . $icon . '</div>';
            }
            $description = $item['description'] === '' ? '' : '<p class="copy">' . escape($item['description']) . '</p>';
            $level = $settings['headingLevel'];
            $cards .= '<article class="widget-feature">' . $icon . $image . '<h' . $level . ' class="widget-feature-heading">'
                . $title . '</h' . $level . '>' . $description . '</article>';
        }
        return $cards === '' ? '' : '<div class="widget-features widget-features-' . $settings['columns']
            . ' widget-features-' . $settings['surface'] . ' widget-features-align-' . $settings['alignment']
            . ' widget-features-spacing-' . $settings['spacing'] . ' widget-features-tablet-' . $settings['tabletColumns']
            . ' widget-features-mobile-' . $settings['mobileColumns'] . '">' . $cards . '</div>';
    });

    $registry->register('core/social-links', 'Social Links', 'Social', 1, [
        'links' => ['type' => 'repeater', 'label' => 'Social links', 'default' => [], 'maxItems' => 16, 'fields' => [
            'network' => ['type' => 'select', 'label' => 'Network', 'default' => 'Website',
                'options' => ['Website', 'Facebook', 'Instagram', 'LinkedIn', 'YouTube', 'TikTok', 'X', 'Mastodon', 'Bluesky', 'Pinterest']],
            'destination' => ['type' => 'url', 'label' => 'Profile URL', 'default' => '', 'maxLength' => 2048],
            'label' => ['type' => 'text', 'label' => 'Accessible label (optional)', 'default' => '', 'maxLength' => 200],
            'newWindow' => ['type' => 'select', 'label' => 'Open in a new tab', 'default' => 'no', 'options' => ['no', 'yes']],
        ]],
        'alignment' => ['type' => 'select', 'label' => 'Alignment', 'default' => 'start', 'options' => ['start', 'center', 'end']],
        'style' => ['type' => 'select', 'label' => 'Style', 'default' => 'filled', 'options' => ['filled', 'outline', 'text']],
    ], static function (array $settings): string {
        $links = '';
        foreach ($settings['links'] as $link) {
            if ($link['destination'] === '') {
                continue;
            }
            $name = $link['label'] === '' ? $link['network'] : $link['label'];
            $target = $link['newWindow'] === 'yes' ? ' target="_blank" rel="noopener noreferrer"' : '';
            $links .= '<a href="' . escape($link['destination']) . '" aria-label="' . escape($name)
                . '"' . $target . '>' . escape($link['network']) . '</a>';
        }
        return $links === '' ? '' : '<nav class="widget-social-links widget-social-links-' . $settings['alignment']
            . ' widget-social-links-' . $settings['style'] . '" aria-label="Social media">' . $links . '</nav>';
    });

    $iconCatalog = [
        'check' => ['Check', 'M20 6 9 17l-5-5'],
        'globe' => ['Globe', 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20'],
        'heart' => ['Heart', 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z'],
        'mail' => ['Email', 'M4 5h16v14H4zM4 6l8 7 8-7'],
        'phone' => ['Phone', 'M6 2h12v20H6zM10 18h4'],
        'pin' => ['Location', 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z'],
        'star' => ['Star', 'm12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3 1.2-6.8-5-4.9 6.9-1L12 2Z'],
    ];
    $registry->register('core/icon', 'Icon', 'Design', 1, [
        'icon' => ['type' => 'select', 'label' => 'Icon', 'default' => 'check', 'options' => array_keys($iconCatalog)],
        'label' => ['type' => 'text', 'label' => 'Accessible label (blank for decorative)', 'default' => '', 'maxLength' => 200],
        'destination' => ['type' => 'url', 'label' => 'Link destination (optional)', 'default' => '', 'maxLength' => 2048],
        'size' => ['type' => 'select', 'label' => 'Icon size', 'default' => 32, 'options' => [24, 32, 48, 64]],
        'alignment' => ['type' => 'select', 'label' => 'Alignment', 'default' => 'start', 'options' => ['start', 'center', 'end']],
    ], static function (array $settings) use ($iconCatalog): string {
        [$title, $path] = $iconCatalog[$settings['icon']];
        $name = $settings['label'] === '' ? $title : $settings['label'];
        $accessible = $settings['label'] === '' && $settings['destination'] === ''
            ? ' aria-hidden="true"' : ' role="img" aria-label="' . escape($name) . '"';
        $icon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="' . $settings['size']
            . '" height="' . $settings['size'] . '" fill="none" stroke="currentColor" stroke-width="1.8"'
            . ' stroke-linecap="round" stroke-linejoin="round" focusable="false"' . $accessible . '><path d="'
            . escape($path) . '"></path></svg>';
        if ($settings['destination'] !== '') {
            $icon = '<a href="' . escape($settings['destination']) . '" aria-label="' . escape($name) . '">' . $icon . '</a>';
        }
        return '<div class="widget-icon widget-icon-align-' . $settings['alignment'] . '">' . $icon . '</div>';
    });

    $registry->register('core/progress-bar', 'Progress Bar', 'Content', 1, [
        'label' => ['type' => 'text', 'label' => 'Label', 'default' => 'Progress', 'maxLength' => 200],
        'value' => ['type' => 'number', 'label' => 'Percentage', 'default' => 0, 'min' => 0, 'max' => 100],
    ], static function (array $settings): string {
        $label = trim($settings['label']) ?: 'Progress';
        return '<div class="widget-progress"><label>' . escape($label) . ' <progress value="' . $settings['value']
            . '" max="100">' . $settings['value'] . '%</progress></label> <span aria-hidden="true">'
            . $settings['value'] . '%</span></div>';
    });

    $registry->register('core/statistics', 'Statistics', 'Content', 1, [
        'heading' => ['type' => 'text', 'label' => 'Heading (optional)', 'default' => '', 'maxLength' => 200],
        'items' => ['type' => 'repeater', 'label' => 'Statistics', 'maxItems' => 20, 'default' => [], 'fields' => [
            'label' => ['type' => 'text', 'label' => 'Statistic label', 'default' => '', 'maxLength' => 200],
            'value' => ['type' => 'number', 'label' => 'Statistic value', 'default' => 0, 'min' => -1000000000, 'max' => 1000000000],
            'suffix' => ['type' => 'text', 'label' => 'Value suffix (optional)', 'default' => '', 'maxLength' => 40],
        ]],
    ], static function (array $settings): string {
        $items = '';
        foreach ($settings['items'] as $item) {
            if (trim($item['label']) === '') continue;
            $items .= '<div><dt>' . escape($item['label']) . '</dt><dd>' . $item['value'] . escape($item['suffix']) . '</dd></div>';
        }
        if ($items === '') return '';
        return '<section class="widget-statistics">'
            . ($settings['heading'] === '' ? '' : '<h2>' . escape($settings['heading']) . '</h2>')
            . '<dl>' . $items . '</dl></section>';
    });

    $registry->register('core/audio', 'Audio Player', 'Media', 1, [
        'source' => ['type' => 'audio-url', 'label' => 'Audio file path (starting with / or ./)', 'default' => '', 'maxLength' => 2048],
        'title' => ['type' => 'text', 'label' => 'Audio title', 'default' => '', 'maxLength' => 200],
        'transcript' => ['type' => 'site-path', 'label' => 'Transcript path (optional)', 'default' => '', 'maxLength' => 2048],
        'loop' => ['type' => 'select', 'label' => 'Loop playback', 'default' => 'no', 'options' => ['no', 'yes']],
        'preload' => ['type' => 'select', 'label' => 'Preload', 'default' => 'metadata', 'options' => ['none', 'metadata', 'auto']],
    ], static function (array $settings): string {
        if ($settings['source'] === '') return '';
        $title = trim($settings['title']) ?: 'Audio';
        return '<div class="widget-audio"><audio controls preload="' . $settings['preload'] . '" aria-label="' . escape($title)
            . '"' . ($settings['loop'] === 'yes' ? ' loop' : '') . '><source src="' . escape($settings['source']) . '">'
            . '<a href="' . escape($settings['source']) . '">' . escape($title) . '</a></audio>'
            . ($settings['transcript'] === '' ? '' : '<p><a href="' . escape($settings['transcript']) . '">Transcript</a></p>') . '</div>';
    });

    $registry->register('core/file-download', 'File Download', 'Media', 1, [
        'source' => ['type' => 'media-file', 'label' => 'File path (starting with / or ./)', 'default' => '', 'maxLength' => 2048],
        'label' => ['type' => 'text', 'label' => 'Download label', 'default' => 'Download file', 'maxLength' => 200],
    ], static function (array $settings): string {
        if ($settings['source'] === '') return '';
        $label = trim($settings['label']) ?: 'Download file';
        return '<p class="widget-file-download"><a href="' . escape($settings['source']) . '" download>' . escape($label) . '</a></p>';
    });

    $registry->register('core/video', 'Video Player', 'Media', 1, [
        'provider' => ['type' => 'select', 'label' => 'Video provider', 'default' => 'self', 'options' => ['self', 'youtube', 'vimeo']],
        'videoId' => ['type' => 'text', 'label' => 'YouTube or Vimeo video ID', 'default' => '', 'maxLength' => 20],
        'vimeoHash' => ['type' => 'text', 'label' => 'Vimeo unlisted privacy hash (optional)', 'default' => '', 'maxLength' => 64],
        'source' => ['type' => 'video-url', 'label' => 'Video file path (starting with / or ./)', 'default' => '', 'maxLength' => 2048],
        'sources' => ['type' => 'repeater', 'label' => 'Additional video sources', 'maxItems' => 5, 'default' => [], 'fields' => [
            'path' => ['type' => 'video-url', 'label' => 'Video file path', 'default' => '', 'maxLength' => 2048],
            'mime' => ['type' => 'select', 'label' => 'Video format', 'default' => 'video/mp4', 'options' => ['video/mp4', 'video/webm', 'video/ogg']],
        ]],
        'title' => ['type' => 'text', 'label' => 'Video title', 'default' => '', 'maxLength' => 200],
        'poster' => ['type' => 'image-url', 'label' => 'Poster image', 'default' => '', 'maxLength' => 2048],
        'captions' => ['type' => 'site-path', 'label' => 'WebVTT captions path (starting with / or ./)', 'default' => '', 'maxLength' => 2048],
        'language' => ['type' => 'select', 'label' => 'Caption language', 'default' => 'en', 'options' => ['en', 'es', 'fr', 'de', 'it', 'pt']],
        'captionLanguageTag' => ['type' => 'language-tag', 'label' => 'Other default caption language tag (optional)', 'default' => '', 'maxLength' => 63],
        'captionLabel' => ['type' => 'text', 'label' => 'Default caption label (optional)', 'default' => '', 'maxLength' => 100],
        'captionTracks' => ['type' => 'repeater', 'label' => 'Additional caption tracks', 'maxItems' => 8, 'default' => [], 'fields' => [
            'path' => ['type' => 'site-path', 'label' => 'WebVTT captions path', 'default' => '', 'maxLength' => 2048],
            'language' => ['type' => 'select', 'label' => 'Caption language', 'default' => 'en', 'options' => ['en', 'es', 'fr', 'de', 'it', 'pt']],
            'languageTag' => ['type' => 'language-tag', 'label' => 'Other language tag (optional)', 'default' => '', 'maxLength' => 63],
            'label' => ['type' => 'text', 'label' => 'Track label (optional)', 'default' => '', 'maxLength' => 100],
        ]],
        'loop' => ['type' => 'select', 'label' => 'Loop playback', 'default' => 'no', 'options' => ['no', 'yes']],
        'muted' => ['type' => 'select', 'label' => 'Start muted', 'default' => 'no', 'options' => ['no', 'yes']],
        'autoplay' => ['type' => 'select', 'label' => 'Autoplay (muted)', 'default' => 'no', 'options' => ['no', 'yes']],
        'preload' => ['type' => 'select', 'label' => 'Preload', 'default' => 'metadata', 'options' => ['none', 'metadata', 'auto']],
        'aspectRatio' => ['type' => 'select', 'label' => 'Aspect ratio', 'default' => 'natural',
            'options' => ['natural', '16:9', '4:3', '1:1']],
    ], static function (array $settings): string {
        if ($settings['provider'] !== 'self') {
            if ($settings['videoId'] === '') return '';
            $youtube = $settings['provider'] === 'youtube';
            $id = $settings['videoId'];
            $name = $youtube ? 'YouTube' : 'Vimeo';
            $source = $youtube ? 'https://www.youtube-nocookie.com/embed/' . $id : 'https://player.vimeo.com/video/' . $id;
            $watch = $youtube ? 'https://www.youtube.com/watch?v=' . $id : 'https://vimeo.com/' . $id;
            $parameters = [];
            if (!$youtube && $settings['vimeoHash'] !== '') {
                $parameters['h'] = $settings['vimeoHash'];
                $watch .= '/' . $settings['vimeoHash'];
            }
            if ($settings['autoplay'] === 'yes') $parameters['autoplay'] = '1';
            if ($settings['autoplay'] === 'yes' || $settings['muted'] === 'yes') $parameters[$youtube ? 'mute' : 'muted'] = '1';
            if ($settings['loop'] === 'yes') {
                $parameters['loop'] = '1';
                if ($youtube) $parameters['playlist'] = $id;
            }
            if ($parameters !== []) $source .= '?' . http_build_query($parameters, '', '&', PHP_QUERY_RFC3986);
            $ratioClasses = ['natural' => 'wide', '16:9' => 'wide', '4:3' => 'standard', '1:1' => 'square'];
            $title = trim($settings['title']) ?: 'Video';
            return '<div class="widget-external-video widget-external-video-' . $ratioClasses[$settings['aspectRatio']]
                . '" data-external-video data-source="' . escape($source) . '" data-title="' . escape($title) . '">'
                . '<p>' . $name . ' may receive your connection details.</p><button type="button" data-video-load hidden>Load video</button> '
                . '<a href="' . escape($watch) . '" rel="noopener noreferrer">Watch on ' . $name . '</a></div>';
        }
        $sources = '';
        $fallbackSource = $settings['source'];
        if ($settings['source'] !== '') {
            $sources .= '<source src="' . escape($settings['source']) . '">';
        }
        foreach ($settings['sources'] as $source) {
            if ($source['path'] !== '') {
                if ($fallbackSource === '') $fallbackSource = $source['path'];
                $sources .= '<source src="' . escape($source['path']) . '" type="' . $source['mime'] . '">';
            }
        }
        if ($sources === '') return '';
        $title = $settings['title'] === '' ? 'Video' : $settings['title'];
        $captionLanguages = ['en' => 'English', 'es' => 'Spanish', 'fr' => 'French',
            'de' => 'German', 'it' => 'Italian', 'pt' => 'Portuguese'];
        $primaryLanguage = $settings['captionLanguageTag'] !== '' ? $settings['captionLanguageTag'] : $settings['language'];
        $primaryLabel = $settings['captionLabel'] !== '' ? $settings['captionLabel'] : ($captionLanguages[$primaryLanguage] ?? $primaryLanguage);
        $track = $settings['captions'] === '' ? '' : '<track kind="captions" default src="' . escape($settings['captions'])
            . '" srclang="' . escape($primaryLanguage) . '" label="' . escape($primaryLabel) . '">';
        $hasDefaultTrack = $settings['captions'] !== '';
        foreach ($settings['captionTracks'] as $caption) {
            if ($caption['path'] !== '') {
                $language = $caption['languageTag'] !== '' ? $caption['languageTag'] : $caption['language'];
                $label = $caption['label'] !== '' ? $caption['label'] : ($captionLanguages[$language] ?? $language);
                $track .= '<track kind="captions"' . ($hasDefaultTrack ? '' : ' default') . ' src="' . escape($caption['path']) . '" srclang="'
                    . escape($language) . '" label="' . escape($label) . '">';
                $hasDefaultTrack = true;
            }
        }
        $autoplay = $settings['autoplay'] === 'yes';
        $ratioClasses = ['natural' => 'natural', '16:9' => 'wide', '4:3' => 'standard', '1:1' => 'square'];
        return '<video class="widget-video widget-video-' . $ratioClasses[$settings['aspectRatio']]
            . '" controls playsinline preload="' . $settings['preload'] . '" aria-label="' . escape($title)
            . '"' . ($settings['loop'] === 'yes' ? ' loop' : '')
            . ($autoplay || $settings['muted'] === 'yes' ? ' muted' : '') . ($autoplay ? ' autoplay' : '')
            . ($settings['poster'] === '' ? '' : ' poster="' . escape($settings['poster']) . '"') . '>' . $sources . $track
            . '<a href="' . escape($fallbackSource) . '">' . escape($title) . '</a></video>';
    }, static fn (array $settings): array => $settings['provider'] !== 'self' && $settings['videoId'] !== ''
        ? ['./assets/widget-external-video.js'] : [],
    static function (array $settings): void {
        foreach ($settings['sources'] as $source) {
            if (str_starts_with($source['path'], '?media=') && $source['mime'] !== 'video/webm') {
                throw new DomainException('Managed video sources must use the WebM format.');
            }
        }
        if ($settings['provider'] === 'self') return;
        $pattern = $settings['provider'] === 'youtube' ? '/\A[A-Za-z0-9_-]{11}\z/' : '/\A[1-9][0-9]{0,19}\z/';
        if ($settings['videoId'] !== '' && !preg_match($pattern, $settings['videoId'])) throw new DomainException('Invalid video ID.');
        if ($settings['provider'] === 'vimeo' && $settings['vimeoHash'] !== ''
            && !preg_match('/\A[A-Za-z0-9]{6,64}\z/', $settings['vimeoHash'])) throw new DomainException('Invalid Vimeo privacy hash.');
    });

    $publishedCollectionEntries = static function (array $settings) use ($collections): array {
        $slug = $settings['collection'];
        if (!preg_match('/\A[a-z0-9]+(?:-[a-z0-9]+)*\z/', $slug) || !isset($collections[$slug])) return [];
        $items = [];
        foreach ($collections[$slug]['entries'] as $id => $entry) {
            $snapshot = $entry['published'];
            if ($snapshot === null || ($settings['category'] !== ''
                && !isset(Collections::categoryAncestors($collections[$slug], $snapshot['categories'] ?? [])[$settings['category']]))) continue;
            $items[$id] = ['snapshot' => $snapshot, 'publishedAt' => $entry['publishedAt'] ?? ''];
        }
        if ($settings['order'] !== 'default') {
            uasort($items, static function (array $left, array $right) use ($settings): int {
                if ($settings['order'] === 'recent') return strcmp($right['publishedAt'], $left['publishedAt']);
                $comparison = strcmp($left['snapshot']['title'], $right['snapshot']['title']);
                return $settings['order'] === 'title-desc' ? -$comparison : $comparison;
            });
        }
        return array_map(static fn (array $item): array => array_merge($item['snapshot'], ['_publishedAt' => $item['publishedAt']]),
            array_slice($items, 0, $settings['limit'], true));
    };
    $collectionQueryFields = [
        'collection' => ['type' => 'text', 'label' => 'Collection slug', 'default' => '', 'maxLength' => 80],
        'category' => ['type' => 'text', 'label' => 'Category slug (optional)', 'default' => '', 'maxLength' => 64],
        'order' => ['type' => 'select', 'label' => 'Order', 'default' => 'default', 'options' => ['default', 'title-asc', 'title-desc', 'recent']],
        'limit' => ['type' => 'select', 'label' => 'Maximum entries', 'default' => 10, 'options' => [5, 10, 20, 50]],
    ];
    $registry->register('core/collection-list', 'Collection List', 'Collections', 1, $collectionQueryFields + [
        'heading' => ['type' => 'text', 'label' => 'Heading (optional)', 'default' => '', 'maxLength' => 200],
    ], static function (array $settings) use ($publishedCollectionEntries): string {
        $slug = $settings['collection'];
        $items = '';
        foreach ($publishedCollectionEntries($settings) as $id => $entry) {
            $items .= '<li><a href="' . escape(url(['collection' => $slug, 'entry' => $id])) . '">'
                . escape($entry['title']) . '</a></li>';
        }
        if ($items === '') return '';
        return '<section class="widget-collection-list">'
            . ($settings['heading'] === '' ? '' : '<h2>' . escape($settings['heading']) . '</h2>')
            . '<ul>' . $items . '</ul></section>';
    });

    $loopMediaCache = [];
    $registry->register('core/post-loop', 'Post Loop', 'Collections', 1, $collectionQueryFields + [
        'heading' => ['type' => 'text', 'label' => 'Heading (optional)', 'default' => '', 'maxLength' => 200],
        'columns' => ['type' => 'select', 'label' => 'Columns', 'default' => 1, 'options' => [1, 2, 3, 4]],
        'template' => ['type' => 'layout', 'label' => 'Reusable entry template (optional)', 'default' => ['rows' => []]],
        'elements' => ['type' => 'repeater', 'label' => 'Entry template', 'maxItems' => 12,
            'default' => [['type' => 'title'], ['type' => 'body']], 'fields' => [
                'type' => ['type' => 'select', 'label' => 'Element', 'default' => 'title', 'options' => ['title', 'body', 'field']],
                'key' => ['type' => 'text', 'label' => 'Collection field key', 'default' => '', 'maxLength' => 64],
                'showLabel' => ['type' => 'select', 'label' => 'Show field label', 'default' => 'yes', 'options' => ['yes', 'no']],
                'level' => ['type' => 'select', 'label' => 'Title heading level', 'default' => 3, 'options' => [2, 3, 4, 5, 6]],
            ]],
    ], static function (array $settings, ?string $widgetId, ?array $path = null) use ($publishedCollectionEntries, $collections, $mediaMetadata, $renderEntryField, $contextRegistry, $registry, &$loopMediaCache): string {
        $items = '';
        foreach ($publishedCollectionEntries($settings) as $id => $entry) {
            $content = '';
            $collection = $collections[$settings['collection']];
            if ($settings['template']['rows'] !== []) {
                if ($contextRegistry === null) throw new RuntimeException('Entry template rendering is unavailable.');
                $media = [];
                foreach ($entry['fields'] ?? [] as $key => $value) {
                    if (($collection['fields'][$key]['type'] ?? '') !== 'image' || $mediaMetadata === null
                        || !preg_match('/\A\?media=([a-f0-9]{32})\z/', $value, $match)) continue;
                    if (!array_key_exists($match[1], $loopMediaCache)) $loopMediaCache[$match[1]] = $mediaMetadata($match[1]);
                    $asset = $loopMediaCache[$match[1]];
                    if ($asset !== null && ($asset['kind'] ?? 'image') === 'image') $media[$match[1]] = $asset;
                }
                $context = ['entry' => $entry, 'collection' => $collection, 'collections' => $collections,
                    'media' => $media, 'url' => url(['collection' => $settings['collection'], 'entry' => $id])];
                $child = $contextRegistry($context);
                $scope = substr(hash('sha256', ($widgetId ?? 'post-loop') . ':' . $id), 0, 24);
                $rendered = Layout::render($settings['template'], $child, false, $scope, $path);
                $registry->addEmbeddedAssets($rendered);
                $content = $rendered['body'];
            }
            foreach ($settings['template']['rows'] === [] ? $settings['elements'] : [] as $element) {
                if ($element['type'] === 'title') {
                    $tag = 'h' . $element['level'];
                    $content .= '<' . $tag . '><a href="' . escape(url(['collection' => $settings['collection'], 'entry' => $id]))
                        . '">' . escape($entry['title']) . '</a></' . $tag . '>';
                } elseif ($element['type'] === 'body' && $entry['body'] !== '') {
                    $content .= '<div class="copy">' . escape($entry['body']) . '</div>';
                } elseif ($element['type'] === 'field') {
                    $media = [];
                    $value = $entry['fields'][$element['key']] ?? '';
                    if (($collection['fields'][$element['key']]['type'] ?? '') === 'image'
                        && preg_match('/\A\?media=([a-f0-9]{32})\z/', $value, $match) && $mediaMetadata !== null) {
                        if (!array_key_exists($match[1], $loopMediaCache)) $loopMediaCache[$match[1]] = $mediaMetadata($match[1]);
                        $asset = $loopMediaCache[$match[1]];
                        if ($asset !== null && ($asset['kind'] ?? 'image') === 'image') $media[$match[1]] = $asset;
                    }
                    $context = ['entry' => $entry, 'collection' => $collection, 'collections' => $collections, 'media' => $media];
                    $content .= $renderEntryField($element, $context);
                }
            }
            if ($content !== '') $items .= '<article>' . $content . '</article>';
        }
        if ($items === '') return '';
        return '<section class="widget-post-loop">'
            . ($settings['heading'] === '' ? '' : '<h2>' . escape($settings['heading']) . '</h2>')
            . '<div class="widget-post-loop-grid widget-post-loop-columns-' . $settings['columns'] . '">' . $items . '</div></section>';
    }, null, static function (array $settings) use ($validateEmbeddedLayout): void {
        $validateEmbeddedLayout($settings['template']);
        foreach (Layout::blocks($settings['template']) as $block) {
            if ($block['type'] === 'core/post-loop') throw new DomainException('Post loop templates cannot contain post loops.');
        }
    });

    $imageQueryFields = $collectionQueryFields + [
        'imageField' => ['type' => 'text', 'label' => 'Image field key (optional)', 'default' => '', 'maxLength' => 64],
    ];
    $imageCache = [];
    $collectionImage = static function (array $settings, array $entry) use ($collections, $mediaMetadata, &$imageCache): string {
        $key = $settings['imageField'];
        if ($key === '' || ($collections[$settings['collection']]['fields'][$key]['type'] ?? null) !== 'image') return '';
        $source = $entry['fields'][$key] ?? '';
        if (!is_string($source) || !preg_match('/\A\?media=([a-f0-9]{32})\z/', $source, $match) || $mediaMetadata === null) return '';
        if (!array_key_exists($match[1], $imageCache)) $imageCache[$match[1]] = $mediaMetadata($match[1]);
        $asset = $imageCache[$match[1]];
        if ($asset === null || ($asset['kind'] ?? 'image') !== 'image') return '';
        return '<img src="' . escape($source) . '" alt="' . escape($asset['alt'] ?? '') . '" loading="lazy">';
    };

    $registry->register('core/blog', 'Blog', 'Collections', 1, $imageQueryFields + [
        'heading' => ['type' => 'text', 'label' => 'Heading (optional)', 'default' => '', 'maxLength' => 200],
    ], static function (array $settings) use ($publishedCollectionEntries, $collectionImage): string {
        $items = '';
        foreach ($publishedCollectionEntries($settings) as $id => $entry) {
            preg_match('/\A.{0,240}/us', $entry['body'], $match);
            $items .= '<article>' . $collectionImage($settings, $entry) . '<h3><a href="' . escape(url(['collection' => $settings['collection'], 'entry' => $id]))
                . '">' . escape($entry['title']) . '</a></h3>'
                . (($match[0] ?? '') === '' ? '' : '<p class="copy">' . escape($match[0]) . '</p>') . '</article>';
        }
        if ($items === '') return '';
        return '<section class="widget-blog">'
            . ($settings['heading'] === '' ? '' : '<h2>' . escape($settings['heading']) . '</h2>') . $items . '</section>';
    });

    $recentFields = $imageQueryFields;
    $recentFields['order']['default'] = 'recent';
    $registry->register('core/recent-posts', 'Recent Posts', 'Collections', 1, $recentFields + [
        'heading' => ['type' => 'text', 'label' => 'Heading (optional)', 'default' => '', 'maxLength' => 200],
        'showDate' => ['type' => 'select', 'label' => 'Show publication date', 'default' => 'yes', 'options' => ['yes', 'no']],
    ], static function (array $settings) use ($publishedCollectionEntries, $collectionImage): string {
        $items = '';
        foreach ($publishedCollectionEntries($settings) as $id => $entry) {
            $date = $entry['_publishedAt'];
            $items .= '<li>' . $collectionImage($settings, $entry) . '<a href="' . escape(url(['collection' => $settings['collection'], 'entry' => $id])) . '">'
                . escape($entry['title']) . '</a>'
                . ($settings['showDate'] === 'yes' && $date !== ''
                    ? ' <time datetime="' . escape($date) . '">' . escape(substr($date, 0, 10)) . '</time>' : '') . '</li>';
        }
        if ($items === '') return '';
        return '<section class="widget-recent-posts">'
            . ($settings['heading'] === '' ? '' : '<h2>' . escape($settings['heading']) . '</h2>')
            . '<ul>' . $items . '</ul></section>';
    });

    $registry->register('core/taxonomy', 'Taxonomy', 'Collections', 1, [
        'collection' => ['type' => 'text', 'label' => 'Collection slug', 'default' => '', 'maxLength' => 80],
        'heading' => ['type' => 'text', 'label' => 'Heading (optional)', 'default' => '', 'maxLength' => 200],
        'showCounts' => ['type' => 'select', 'label' => 'Show entry counts', 'default' => 'no', 'options' => ['no', 'yes']],
        'showEmpty' => ['type' => 'select', 'label' => 'Show empty categories', 'default' => 'no', 'options' => ['no', 'yes']],
    ], static function (array $settings) use ($collections): string {
        $slug = $settings['collection'];
        if (!preg_match('/\A[a-z0-9]+(?:-[a-z0-9]+)*\z/', $slug) || !isset($collections[$slug])) return '';
        $collection = $collections[$slug];
        $counts = array_fill_keys(array_keys($collection['categories'] ?? []), 0);
        foreach ($collection['entries'] as $entry) {
            if ($entry['published'] === null) continue;
            foreach (Collections::categoryAncestors($collection, $entry['published']['categories'] ?? []) as $category => $_) ++$counts[$category];
        }
        $items = '';
        foreach ($collection['categories'] ?? [] as $key => $label) {
            $count = $counts[$key];
            if ($count === 0 && $settings['showEmpty'] === 'no') continue;
            $items .= '<li><a href="' . escape(url(['collection' => $slug, 'category' => $key])) . '">'
                . escape($label) . '</a>' . ($settings['showCounts'] === 'yes' ? ' (' . $count . ')' : '') . '</li>';
        }
        if ($items === '') return '';
        return '<section class="widget-taxonomy">'
            . ($settings['heading'] === '' ? '' : '<h2>' . escape($settings['heading']) . '</h2>')
            . '<ul>' . $items . '</ul></section>';
    });

    $registry->register('core/post-carousel', 'Post Carousel', 'Collections', 1, $imageQueryFields + $sliderFields + [
        'label' => ['type' => 'text', 'label' => 'Carousel label', 'default' => 'Published entries', 'maxLength' => 200],
    ], static function (array $settings) use ($publishedCollectionEntries, $renderSlider, $collectionImage): string {
        $slides = [];
        foreach ($publishedCollectionEntries($settings) as $id => $entry) {
            preg_match('/\A.{0,240}/us', $entry['body'], $match);
            $excerpt = $match[0] ?? '';
            $slides[] = '<article class="widget-post-carousel">' . $collectionImage($settings, $entry) . '<h2><a href="'
                . escape(url(['collection' => $settings['collection'], 'entry' => $id])) . '">'
                . escape($entry['title']) . '</a></h2>'
                . ($excerpt === '' ? '' : '<p class="copy">' . escape($excerpt) . '</p>') . '</article>';
        }
        return $renderSlider($slides, trim($settings['label']) ?: 'Published entries', $settings);
    }, static fn (array $settings): array => ['./assets/widget-slider.js']);

    $registry->register('core/map', 'OpenStreetMap', 'Content', 1, [
        'source' => ['type' => 'osm-embed', 'label' => 'OpenStreetMap embed URL', 'default' => '', 'maxLength' => 2048],
        'title' => ['type' => 'text', 'label' => 'Map title', 'default' => 'Location map', 'maxLength' => 200],
    ], static function (array $settings): string {
        if ($settings['source'] === '') return '';
        $title = trim($settings['title']) ?: 'Location map';
        return '<div class="widget-map" data-map data-source="' . escape($settings['source'])
            . '" data-title="' . escape($title) . '"><p>OpenStreetMap may receive your connection details.</p>'
            . '<button type="button" data-map-load hidden>Load map</button> '
            . '<a href="' . escape($settings['source']) . '" rel="noopener noreferrer">Open map on OpenStreetMap</a></div>';
    }, static fn (array $settings): array => ['./assets/widget-map.js']);

    $registry->register('core/google-map', 'Google Maps', 'Content', 1, [
        'source' => ['type' => 'google-map-embed', 'label' => 'Google Maps embed URL (from the iframe src)', 'default' => '', 'maxLength' => 2048],
        'title' => ['type' => 'text', 'label' => 'Map title', 'default' => 'Location map', 'maxLength' => 200],
    ], static function (array $settings): string {
        if ($settings['source'] === '') return '';
        $title = trim($settings['title']) ?: 'Location map';
        return '<div class="widget-map" data-google-map data-source="' . escape($settings['source'])
            . '" data-title="' . escape($title) . '"><p>Google Maps may receive your connection details.</p>'
            . '<button type="button" data-map-load hidden>Load map</button> '
            . '<a href="' . escape($settings['source']) . '" rel="noopener noreferrer">Open map on Google Maps</a></div>';
    }, static fn (array $settings): array => $settings['source'] === '' ? [] : ['./assets/widget-google-map.js']);

    $registry->register('core/contact-form', 'Contact Form', 'Interactive', 1, [
        'heading' => ['type' => 'text', 'label' => 'Form heading', 'default' => 'Contact us', 'maxLength' => 200],
        'button' => ['type' => 'text', 'label' => 'Button label', 'default' => 'Contact us', 'maxLength' => 100],
        'fields' => ['type' => 'repeater', 'label' => 'Additional fields', 'default' => [], 'maxItems' => 12, 'fields' => [
            'label' => ['type' => 'text', 'label' => 'Field label', 'default' => '', 'maxLength' => 120],
            'type' => ['type' => 'select', 'label' => 'Field type', 'default' => 'text', 'options' => ['text', 'textarea', 'email', 'select', 'checkbox']],
            'required' => ['type' => 'select', 'label' => 'Required', 'default' => 'no', 'options' => ['no', 'yes']],
            'options' => ['type' => 'textarea', 'label' => 'Choices (one per line, for select fields)', 'default' => '', 'maxLength' => 2000],
        ]],
    ], static function (array $settings, ?string $id) use ($pageId): string {
        if ($pageId === null || $id === null) return '';
        return '<section class="widget-contact"><h2>' . escape(trim($settings['heading']) ?: 'Contact us')
            . '</h2><a class="widget-button widget-button-filled widget-button-size-regular" href="'
            . escape(url(['route' => 'contact-form', 'page' => $pageId, 'widget' => $id])) . '">'
            . escape(trim($settings['button']) ?: 'Contact us') . '</a></section>';
    }, null, static fn (array $settings) => ContactForms::validateFields($settings['fields']));

    $registry->register('core/search', 'Page Search', 'Content', 1, [
        'label' => ['type' => 'text', 'label' => 'Search field label', 'default' => 'Search pages', 'maxLength' => 200],
        'button' => ['type' => 'text', 'label' => 'Search button label', 'default' => 'Search', 'maxLength' => 100],
    ], static function (array $settings): string {
        $label = trim($settings['label']) ?: 'Search pages';
        $button = trim($settings['button']) ?: 'Search';
        return '<form class="widget-search" method="get" action="./index.php"><label>'
            . escape($label) . '<input type="search" name="search" maxlength="200"></label>'
            . '<button type="submit">' . escape($button) . '</button></form>';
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
