<?php if (!empty($regionMarkup['footer'])): ?><footer class="theme-region theme-region-footer"><?= $regionMarkup['footer'] ?></footer><?php endif; ?>
<?php foreach ($regionScripts ?? [] as $script): ?><script src="<?= escape($script) ?>" defer></script><?php endforeach; ?>
</body>
</html>
