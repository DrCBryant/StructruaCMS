<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= escape($heading) ?></title>
<?php if (isset($structuredPage)): ?>
<script type="application/ld+json"><?= json_encode($structuredPage, JSON_THROW_ON_ERROR | JSON_HEX_TAG | JSON_UNESCAPED_SLASHES) ?></script>
<?php endif; ?>
<?php foreach ($sharing ?? [] as $property => $content): ?>
<?php if ($content !== ''): ?><meta property="<?= escape($property) ?>" content="<?= escape($content) ?>"><?php endif; ?>
<?php endforeach; ?>
<?php if (!empty($canonical)): ?><link rel="canonical" href="<?= escape($canonical) ?>"><?php endif; ?>
<?php if (!empty($description)): ?><meta name="description" content="<?= escape($description) ?>"><?php endif; ?>
<link rel="stylesheet" href="./assets/style.css">
<link rel="stylesheet" href="./assets/theme-paper.css">
<?php if ($publicTheme ?? false): ?><link rel="stylesheet" href="<?= escape(url(['design-css' => '1'])) ?>"><?php endif; ?>
<?php if (isset($styleNonce)): ?><style nonce="<?= escape($styleNonce) ?>"><?= $styleCss ?? $layout['css'] ?></style><?php endif; ?>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<?php if (!empty($regionMarkup['header'])): ?><div class="theme-region theme-region-header"><?= $regionMarkup['header'] ?></div><?php endif; ?>
