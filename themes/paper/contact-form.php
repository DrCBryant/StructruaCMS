<?php $heading = 'Contact · ' . $site['title']; require __DIR__ . '/header.php'; ?>
<header class="bar"><a href="<?= escape(url()) ?>"><?= escape($site['title']) ?></a></header>
<main id="main" class="panel"><h1><?= escape(trim($settings['heading']) ?: 'Contact us') ?></h1>
<?php if ($sent): ?><p>Your message was received.</p><?php else: ?>
<?php if ($problem !== ''): ?><p role="alert"><?= escape($problem) ?></p><?php endif; ?>
<form method="post" action="<?= escape(url(['route' => 'contact-form', 'page' => $pageId, 'widget' => $widgetId])) ?>">
<?= token() ?><input type="hidden" name="nonce" value="<?= escape($_SESSION['contactNonce'] ?? '') ?>">
<label>Name <input name="name" maxlength="200" required value="<?= escape(field($_POST, 'name')) ?>"></label>
<label>Email <input type="email" name="email" maxlength="254" required value="<?= escape(field($_POST, 'email')) ?>"></label>
<label>Message <textarea name="message" maxlength="4000" required><?= escape(field($_POST, 'message')) ?></textarea></label>
<?php if ($settings['fields'] !== []): ?><input type="hidden" name="fieldsVersion" value="<?= escape(ContactForms::fieldSignature($settings['fields'])) ?>"><?php endif; ?>
<?php foreach ($settings['fields'] as $index => $extra): $name = 'extra_' . $index; $value = field($_POST, $name); ?>
<label><?= escape($extra['label']) ?>
<?php if ($extra['type'] === 'textarea'): ?><textarea name="<?= escape($name) ?>" maxlength="2000"<?= $extra['required'] === 'yes' ? ' required' : '' ?>><?= escape($value) ?></textarea>
<?php elseif ($extra['type'] === 'select'): ?><select aria-label="<?= escape($extra['label']) ?>" name="<?= escape($name) ?>"<?= $extra['required'] === 'yes' ? ' required' : '' ?>><option value="">Select an option</option><?php foreach (ContactForms::choices($extra['options']) as $choice): ?><option value="<?= escape($choice) ?>"<?= $value === $choice ? ' selected' : '' ?>><?= escape($choice) ?></option><?php endforeach; ?></select>
<?php elseif ($extra['type'] === 'checkbox'): ?><input type="checkbox" name="<?= escape($name) ?>" value="yes"<?= $value === 'yes' ? ' checked' : '' ?><?= $extra['required'] === 'yes' ? ' required' : '' ?>>
<?php else: ?><input type="<?= $extra['type'] === 'email' ? 'email' : 'text' ?>" name="<?= escape($name) ?>" maxlength="<?= $extra['type'] === 'email' ? '254' : '200' ?>" value="<?= escape($value) ?>"<?= $extra['required'] === 'yes' ? ' required' : '' ?>><?php endif; ?></label>
<?php endforeach; ?>
<div class="contact-honeypot" aria-hidden="true"><label>Website <input name="website" tabindex="-1" autocomplete="off"></label></div>
<button>Send message</button></form><?php endif; ?></main><?php require __DIR__ . '/footer.php'; ?>
