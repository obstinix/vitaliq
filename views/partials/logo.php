<?php
/** The one logo. Optional: $href, or null for no link. */
$logoHref = array_key_exists('href', get_defined_vars()) ? $href : '/';
$inner = \Vitaliq\Support\Icon::logo() . '<span class="logo__name">' . implode('', array_map(static fn (string $c): string => '<i>' . $c . '</i>', str_split('Vitaliq'))) . '</span>';
?>
<?php if ($logoHref !== null): ?>
<a class="logo" href="<?= e(url($logoHref)) ?>" aria-label="Vitaliq"><?= $inner ?></a>
<?php else: ?>
<span class="logo" role="img" aria-label="Vitaliq"><?= $inner ?></span>
<?php endif; ?>
