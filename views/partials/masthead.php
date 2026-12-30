<?php
use Vitaliq\Support\Icon;
use Vitaliq\Support\Lang;
use Vitaliq\Support\Navigation;
use Vitaliq\Support\SampleFilm;

$path = $currentPath ?? '/';
$user = $currentUser ?? null;
$film = $path === '/';
$lang = Lang::locale() !== 'en' ? ' lang="' . e(Lang::locale()) . '"' : '';
$here = static fn (string $href): string => $path === $href ? ' aria-current="page"' : '';
// During the film each tab goes to the chapter that shows it.
$scene = ['Care' => 'submitted', 'Labs' => 'testing', 'Intelligence' => 'map', 'Control' => 'recorded'];
$account = $user === null ? [url('/login'), t('Sign in')] : [url(app()->auth()->homePath()), t('Your dashboard')];
?>
<header class="bar" data-bar<?= $lang ?>>
  <?= $view->partial('logo', []) ?>
  <nav class="bar-tabs glass" aria-label="<?= e(t('Platform')) ?>" data-tabs>
    <span class="tabs__lens" aria-hidden="true"></span>
    <?php foreach (Navigation::PUBLIC['Platform'] as [$href, $label]): ?>
      <a href="<?= e(url($href)) ?>" data-chapter="<?= e($scene[$label]) ?>"><?= e(t($label)) ?></a>
    <?php endforeach; ?>
  </nav>
  <div class="bar__end">
    <div class="bar__cta"<?= $film ? ' data-late' : '' ?>>
      <a class="btn btn--quiet" href="<?= e($account[0]) ?>"><?= e($account[1]) ?></a>
      <a class="btn btn--primary" href="<?= e(url('/test/new')) ?>"><?= e(t('Take a test')) ?></a>
    </div>
    <a class="burger glass drawer-open" href="#site-menu" data-drawer-open><span class="burger__word"><?= e(t('Menu')) ?></span><?= Icon::menu() ?></a>
  </div>
</header>

<div class="drawer drawer--site glass" id="site-menu" data-drawer tabindex="-1" aria-label="<?= e(t('Menu')) ?>"<?= $lang ?>>
  <a class="burger drawer-close" href="#main" data-drawer-close><span class="burger__word"><?= e(t('Close')) ?></span><?= Icon::menu() ?></a>
  <nav class="drawer__body" aria-label="<?= e(t('All pages')) ?>">
    <h2><?= e(t('Go straight to')) ?></h2>
    <ul class="drawer__go">
      <li><a href="<?= e(url('/test/new')) ?>"<?= $here('/test/new') ?>><?= icon('plus') ?><?= e(t('Take a test')) ?></a></li>
      <li><a href="<?= e(url('/track')) ?>"<?= $here('/track') ?>><?= icon('search') ?><?= e(t('Track a test')) ?></a></li>
      <li><a href="<?= e(url('/verify')) ?>"<?= $here('/verify') ?>><?= icon('shield') ?><?= e(t('Verify a report')) ?></a></li>
      <li><a href="<?= e($account[0]) ?>"><?= icon('user') ?><?= e($account[1]) ?></a></li>
    </ul>
    <?php if ($film): ?>
      <h2><?= e(t('The sample’s journey')) ?></h2>
      <ol class="drawer__steps" data-steps>
        <?php foreach (array_slice(SampleFilm::chapters(), 1, 7) as $id => $c): ?><li><a href="#<?= e($id) ?>"><?= e($c['step']) ?></a></li><?php endforeach; ?>
      </ol>
    <?php endif; ?>
    <?php foreach (Navigation::PUBLIC as $group => $links): ?>
      <h2><?= e(t($group)) ?></h2>
      <ul class="drawer__two">
        <?php foreach ($links as [$href, $label]): ?>
          <?php if (in_array($href, ['/track', '/verify'], true)) { continue; } ?>
          <li><a href="<?= e(url($href)) ?>"<?= $here($href) ?>><?= e(t($label)) ?></a></li>
        <?php endforeach; ?>
      </ul>
    <?php endforeach; ?>
    <h2><?= e(t('Your account')) ?></h2>
    <ul class="drawer__two">
      <?php if ($user === null): ?><li><a href="<?= e(url('/register')) ?>"<?= $here('/register') ?>><?= e(t('Create an account')) ?></a></li><?php endif; ?>
      <li><a href="<?= e(url('/contact')) ?>"<?= $here('/contact') ?>><?= e(t('Contact and help')) ?></a></li>
      <li><a href="<?= e(url('/privacy')) ?>"<?= $here('/privacy') ?>><?= e(t('Your information')) ?></a></li>
    </ul>
    <a class="drawer__112" href="tel:112"><?= icon('phone') ?><?= e(t('Emergency in India: call 112')) ?></a>
    <?= $view->partial('lang-form', ['id' => 'lang-select-menu', 'path' => $path, 'showLabel' => true]) ?>
  </nav>
</div>
