<?php
/** The one logo. Optional: $href, or null for no link. */
$logoHref = array_key_exists('href', get_defined_vars()) ? $href : '/';
$inner = \Vitaliq\Support\Icon::logo() . '<span class="logo__name">Vitaliq</span>';
?>
<?php if ($logoHref !== null): ?>
<a class="logo" href="<?= e(url($logoHref)) ?>"><?= $inner ?></a>
<?php else: ?>
<span class="logo"><?= $inner ?></span>
<?php endif; ?>
