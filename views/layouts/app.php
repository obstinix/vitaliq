<?php
use Vitaliq\Support\Environment;
use Vitaliq\Support\Icon;
use Vitaliq\Support\Labels;
use Vitaliq\Support\Navigation;

$user = $currentUser;
$path = $currentPath ?? '/';
$sections = Navigation::for($user['role'], app()->router, static fn (string $p): bool => app()->can($p), $path);
$active = Navigation::active($sections, $path);
$environment = Environment::current($user['role'], $path);
$environments = Environment::available($user['role'], static fn (string $p): bool => app()->can($p));
$words = preg_split('/\s+/', trim((string) $user['full_name'])) ?: [];
$initials = implode('', array_map(static fn ($w) => mb_strtoupper(mb_substr($w, 0, 1)), array_slice($words, 0, 2)));
$getRoutes = array_column(array_filter(app()->router->list(), static fn ($r) => $r['method'] === 'GET'), 'pattern');
$hasSearch = in_array('/search', $getRoutes, true);
$locale = \Vitaliq\Support\Lang::locale();
$a11y = (int) ($user['accessibility_mode'] ?? 0) === 1;
?>
<!doctype html>
<html lang="en-IN">
<head>
<?= $view->partial('head', ['title' => $title ?? 'Vitaliq', 'appCss' => true]) ?>
</head>
<body class="layout-app<?= $a11y ? ' a11y-mode' : '' ?>" data-poll="<?= (int) ($pollSeconds ?? 30) ?>">
<a class="skip-link" href="#main"><?= e(t('Skip to content')) ?></a>
<div class="vq-app">
  <aside class="drawer vq-side" id="vq-side" data-drawer data-drawer-desktop="(min-width: 64rem)" tabindex="-1" aria-label="<?= e(t('Main')) ?>"<?= $locale !== 'en' ? ' lang="' . e($locale) . '"' : '' ?>>
    <div class="vq-side__head">
      <?= $view->partial('logo', ['href' => app()->auth()->homePath()]) ?>
      <a class="icon-button drawer-close" href="#main" data-drawer-close><?= Icon::menu() ?><span class="visually-hidden"><?= e(t('Close menu')) ?></span></a>
    </div>
    <div class="vq-side__scroll">
    <?php if (count($environments) > 1): ?>
      <details class="env-switch" name="environment">
        <summary><span class="visually-hidden"><?= e(t('Environment')) ?>: </span><strong><?= e(t($environment)) ?></strong><?= icon('chevron-down') ?></summary>
        <ul>
          <?php foreach ($environments as $env): ?><li><a href="<?= e(url($env['href'])) ?>"<?= $env['name'] === $environment ? ' aria-current="true"' : '' ?>>Vitaliq <?= e(t($env['name'])) ?></a></li><?php endforeach; ?>
        </ul>
      </details>
    <?php else: ?>
      <p class="env-name"><?= e(t($environment)) ?></p>
    <?php endif; ?>
    <p class="vq-scope"><?= e(t(Labels::get(Labels::ROLES, $user['role']))) ?> · <?= e($scopeLabel ?? t('Vitaliq health network')) ?></p>
    <nav class="vq-nav" aria-label="Section">
      <?php foreach ($sections as $heading => $links): ?>
        <h2><?= e(t($heading)) ?></h2>
        <ul>
          <?php foreach ($links as $link): ?>
            <li><a href="<?= e(url($link['href'])) ?>"<?= $link['href'] === $active ? ' aria-current="page"' : '' ?>><?= icon($link['icon']) ?><span><?= e(t($link['label'])) ?></span></a></li>
          <?php endforeach; ?>
        </ul>
      <?php endforeach; ?>
    </nav>
    </div>
    <div class="vq-user">
      <span class="vq-avatar" aria-hidden="true"><?= e($initials) ?></span>
      <span><?= e($user['full_name']) ?><small><?= e($user['email']) ?></small></span>
    </div>
  </aside>

  <header class="vq-top"<?= $locale !== 'en' ? ' lang="' . e($locale) . '"' : '' ?>>
    <a class="icon-button drawer-open" href="#vq-side" data-drawer-open><?= Icon::menu() ?><span class="visually-hidden"><?= e(t('Menu')) ?></span></a>
    <?= $view->partial('logo', ['href' => app()->auth()->homePath()]) ?>
    <?php if ($hasSearch): ?>
      <form class="vq-search" method="get" action="<?= e(url('/search')) ?>" role="search" aria-label="Whole system">
        <?= icon('search') ?>
        <label class="visually-hidden" for="vq-q"><?= e(t('Search')) ?></label>
        <input id="vq-q" name="q" type="search" maxlength="80" placeholder="<?= e(t('Search patients, references, samples')) ?>" value="<?= e($searchQuery ?? '') ?>">
      </form>
    <?php endif; ?>
    <div class="vq-top__actions">
      <?php if ($hasSearch): ?><a class="icon-button vq-search-link" href="<?= e(url('/search')) ?>"><?= icon('search') ?><span class="visually-hidden"><?= e(t('Search')) ?></span></a><?php endif; ?>
      <div class="menu-wrap" data-bell>
        <button class="icon-button" type="button" aria-expanded="false" aria-controls="bell-panel" data-bell-toggle>
          <?= icon('bell') ?>
          <span class="visually-hidden" data-bell-label>Notifications, <?= (int) $unreadCount ?> unread</span>
          <span class="badge-count" data-bell-count<?= $unreadCount > 0 ? '' : ' hidden' ?> aria-hidden="true"><?= (int) $unreadCount ?></span>
        </button>
        <div class="popover" id="bell-panel" hidden>
          <div class="popover__head">
            <h2><?= e(t('Notifications')) ?></h2>
            <form method="post" action="<?= e(url('/notifications/read-all')) ?>" data-mark-all>
              <?= csrf_field() ?>
              <button class="link-button small" type="submit"><?= e(t('Mark all read')) ?></button>
            </form>
          </div>
          <ul class="note-list" data-bell-list>
            <li><a href="<?= e(url('/notifications')) ?>"><span class="note-body"><?= e(t('Open notifications')) ?></span></a></li>
          </ul>
          <div class="popover__foot"><a href="<?= e(url('/notifications')) ?>"><?= e(t('View all notifications')) ?></a></div>
        </div>
      </div>
      <div class="menu-wrap" data-menu>
        <button class="icon-button" type="button" aria-expanded="false" aria-controls="user-menu" data-menu-toggle>
          <?= icon('user') ?>
          <span class="visually-hidden">Account menu for <?= e($user['full_name']) ?></span>
        </button>
        <div class="popover user-menu" id="user-menu" hidden>
          <div class="popover__head"><h2><?= e($user['full_name']) ?></h2></div>
          <ul>
            <li><a href="<?= e(url('/account')) ?>"><?= e(t('Profile')) ?></a></li>
            <li><a href="<?= e(url('/account/password')) ?>"><?= e(t('Change password')) ?></a></li>
            <li><a href="<?= e(url('/')) ?>"><?= e(t('Public site')) ?></a></li>
            <li>
              <form method="post" action="<?= e(url('/logout')) ?>">
                <?= csrf_field() ?>
                <button type="submit"><?= e(t('Sign out')) ?></button>
              </form>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </header>

  <main id="main" class="vq-sheet" tabindex="-1">
    <?= $view->partial('flash', ['flash' => $flash ?? []]) ?>
    <?= $content ?>
  </main>
</div>
<div class="visually-hidden" aria-live="polite" data-live></div>
<?= $view->partial('scripts', ['scripts' => $scripts ?? [], 'motion' => false, 'clientRules' => $clientRules ?? []]) ?>
</body>
</html>
