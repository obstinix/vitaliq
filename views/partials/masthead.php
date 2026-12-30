<?php
use Vitaliq\Support\Icon;
use Vitaliq\Support\Lang;
use Vitaliq\Support\Navigation;

$path = $currentPath ?? '/';
$user = $currentUser ?? null;
$home = $user === null ? null : app()->auth()->homePath();
$lang = Lang::locale() !== 'en' ? ' lang="' . e(Lang::locale()) . '"' : '';
$here = static fn (string $href): string => $path === $href ? ' aria-current="page"' : '';
?>
<header class="masthead">
  <div class="wrap masthead__inner">
    <?= $view->partial('logo', []) ?>
    <nav class="primary-nav" aria-label="<?= e(t('Main')) ?>"<?= $lang ?>>
      <ul>
        <?php foreach (['Platform', 'Health information'] as $group): ?>
          <li>
            <details class="nav-menu" name="masthead" data-nav-menu>
              <summary<?= in_array($path, array_column(Navigation::PUBLIC[$group], 0), true) ? ' class="is-here"' : '' ?>><?= e(t($group)) ?><?= icon('chevron-down') ?></summary>
              <ul class="nav-menu__panel">
                <?php foreach (Navigation::PUBLIC[$group] as [$href, $label, $about]): ?>
                  <li><a href="<?= e(url($href)) ?>"<?= $here($href) ?>><strong><?= e(t($label)) ?></strong><span><?= e(t($about)) ?></span></a></li>
                <?php endforeach; ?>
              </ul>
            </details>
          </li>
        <?php endforeach; ?>
        <li><a href="<?= e(url('/statistics')) ?>"<?= $here('/statistics') ?>><?= e(t('Statistics')) ?></a></li>
        <li><a href="<?= e(url('/track')) ?>"<?= $here('/track') ?>><?= e(t('Track a test')) ?></a></li>
      </ul>
    </nav>
    <div class="masthead__actions"<?= $lang ?>>
      <?= $view->partial('lang-form', ['id' => 'lang-select', 'path' => $path]) ?>
      <?php if ($user === null): ?>
        <a class="btn btn--quiet masthead__signin" href="<?= e(url('/login')) ?>"><?= e(t('Sign in')) ?></a>
        <a class="btn btn--primary" href="<?= e(url('/test/new')) ?>"><?= e(t('Request a test')) ?></a>
      <?php else: ?>
        <a class="btn btn--primary" href="<?= e(url($home)) ?>"><?= e(t('Your dashboard')) ?></a>
      <?php endif; ?>
      <a class="icon-button drawer-open" href="#site-menu" data-drawer-open><?= Icon::menu() ?><span class="visually-hidden"><?= e(t('Menu')) ?></span></a>
    </div>
  </div>
</header>

<div class="drawer drawer--end" id="site-menu" data-drawer data-drawer-desktop="(min-width: 75rem)" tabindex="-1" aria-label="<?= e(t('Menu')) ?>"<?= $lang ?>>
  <div class="drawer__head">
    <?= $view->partial('logo', []) ?>
    <a class="icon-button drawer-close" href="#main" data-drawer-close><?= Icon::menu() ?><span class="visually-hidden"><?= e(t('Close menu')) ?></span></a>
  </div>
  <nav class="drawer__body" aria-label="<?= e(t('Menu')) ?>">
    <?php foreach (Navigation::PUBLIC as $group => $links): ?>
      <h2><?= e(t($group)) ?></h2>
      <ul>
        <?php foreach ($links as [$href, $label]): ?>
          <li><a href="<?= e(url($href)) ?>"<?= $here($href) ?>><?= e(t($label)) ?></a></li>
        <?php endforeach; ?>
      </ul>
    <?php endforeach; ?>
  </nav>
  <div class="drawer__foot">
    <?= $view->partial('lang-form', ['id' => 'lang-select-menu', 'path' => $path, 'showLabel' => true]) ?>
    <?php if ($user === null): ?>
      <a class="btn btn--secondary" href="<?= e(url('/login')) ?>"><?= e(t('Sign in')) ?></a>
    <?php else: ?>
      <a class="btn btn--secondary" href="<?= e(url($home)) ?>"><?= e(t('Your dashboard')) ?></a>
    <?php endif; ?>
    <a class="btn btn--primary" href="<?= e(url('/test/new')) ?>"><?= e(t('Request a test')) ?></a>
  </div>
</div>
