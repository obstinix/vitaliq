<?php
/** Language choice. Expects $id (unique on the page) and $path to return to. */
$locale = \Vitaliq\Support\Lang::locale();
?>
<form class="lang-switch" method="post" action="<?= e(url('/locale')) ?>">
  <?= csrf_field() ?><input type="hidden" name="back" value="<?= e($path) ?>">
  <label<?= empty($showLabel) ? ' class="visually-hidden"' : '' ?> for="<?= e($id) ?>"><?= e(t('Language')) ?></label>
  <select class="input" id="<?= e($id) ?>" name="locale" data-autosubmit>
    <?php foreach (\Vitaliq\Support\Lang::LOCALES as $code => $name): ?><option value="<?= e($code) ?>" lang="<?= e($code) ?>"<?= selected($locale, $code) ?>><?= e($name) ?></option><?php endforeach; ?>
  </select>
  <noscript><button class="btn btn--secondary btn--small" type="submit"><?= e(t('Change')) ?></button></noscript>
</form>
