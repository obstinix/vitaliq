<?php
/**
 * The search box above a list. Expects: $path, $label, $q, $keep (other filters
 * in the address, so that searching does not lose them).
 */
$keep = array_filter($keep ?? [], static fn ($v) => (string) $v !== '');
?>
<form class="filter-bar" method="get" action="<?= e(url($path)) ?>" role="search" aria-label="<?= e($label) ?>">
  <?php foreach ($keep as $k => $v): ?><input type="hidden" name="<?= e($k) ?>" value="<?= e((string) $v) ?>"><?php endforeach; ?>
  <div class="field"><label for="list-q"><?= e($label) ?></label><input class="input" id="list-q" name="q" value="<?= e($q) ?>" maxlength="60"></div>
  <div class="filter-bar__actions"><button class="btn btn--secondary" type="submit">Search</button><?php if ($q !== ''): ?><a class="btn btn--quiet" href="<?= e(url($path, $keep)) ?>">Clear</a><?php endif; ?></div>
</form>
