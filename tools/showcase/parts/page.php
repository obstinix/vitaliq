<?php
/** The showcase's page around the exported homepage. Expects $content, $demo and $video. */
use Vitaliq\Support\Icon;
use Vitaliq\Support\SampleFilm;

$places = ['Care' => ['care', 'submitted'], 'Labs' => ['labs', 'testing'], 'Intelligence' => ['intelligence', 'map'], 'Control' => ['control', 'recorded']];
$about = 'Follow one sample from request to result. A static showcase of Vitaliq, a demonstration health platform in PHP and MariaDB, with sample data.';
?>
<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Vitaliq showcase · Follow every sample, from patient to public health</title>
<meta name="description" content="<?= e($about) ?>">
<meta name="theme-color" content="#040b09">
<meta property="og:title" content="Vitaliq showcase">
<meta property="og:description" content="<?= e($about) ?>">
<meta property="og:type" content="website">
<meta property="og:url" content="<?= e(SITE) ?>">
<meta property="og:image" content="<?= e(SITE) ?>assets/img/film/recorded.webp">
<link rel="canonical" href="<?= e(SITE) ?>">
<link rel="icon" href="<?= e(asset('img/favicon.svg')) ?>" type="image/svg+xml">
<link rel="apple-touch-icon" href="<?= e(asset('img/apple-touch-icon.png')) ?>">
<link rel="preload" href="<?= e(url('/assets/fonts/geist-variable.woff2')) ?>" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="<?= e(url('/assets/fonts/junicode-vitaliq-subset.woff2')) ?>" as="font" type="font/woff2" crossorigin>
<?php foreach (['tokens', 'vitaliq', 'film', 'showcase'] as $css): ?><link rel="stylesheet" href="<?= e(asset("css/$css.css")) ?>">
<?php endforeach; ?>
<script src="<?= e(asset('js/motion-gate.js')) ?>"></script>
</head>
<body class="layout-public page-home">
<a class="skip-link" href="#begin">Skip the story</a>
<a class="skip-link" href="#environments">Skip to content</a>
<header class="bar" data-bar>
  <?= $view->partial('logo', []) ?>
  <nav class="bar-tabs glass" aria-label="Platform" data-tabs>
    <span class="tabs__lens" aria-hidden="true"></span>
    <?php foreach ($places as $name => [$id, $chapter]): ?><a href="#<?= e($id) ?>" data-chapter="<?= e($chapter) ?>"><?= e($name) ?></a><?php endforeach; ?>
  </nav>
  <div class="bar__end">
    <div class="bar__cta" data-late>
      <a class="btn btn--quiet" href="<?= e($demo) ?>">Watch the demo</a>
      <a class="btn btn--primary" href="<?= e(REPO) ?>">View the code</a>
    </div>
    <a class="burger glass drawer-open" href="#site-menu" data-drawer-open><span class="burger__word">Menu</span><?= Icon::menu() ?></a>
  </div>
</header>
<div class="drawer drawer--site glass" id="site-menu" data-drawer tabindex="-1" aria-label="Menu">
  <a class="burger drawer-close" href="#main" data-drawer-close><span class="burger__word">Close</span><?= Icon::menu() ?></a>
  <nav class="drawer__body" aria-label="This page">
    <h2>Go straight to</h2>
    <ul class="drawer__go">
      <li><a href="<?= e(REPO) ?>"><?= icon('code') ?>View the code</a></li>
      <li><a href="<?= e($demo) ?>"><?= icon('video') ?>Watch the demo</a></li>
      <li><a href="#tour"><?= icon('chart') ?>Short tour</a></li>
      <li><a href="#about"><?= icon('info') ?>About this page</a></li>
    </ul>
    <h2>The sample’s journey</h2>
    <ol class="drawer__steps" data-steps>
      <?php foreach (array_slice(SampleFilm::chapters(), 1, 7) as $id => $c): ?><li><a href="#<?= e($id) ?>"><?= e($c['step']) ?></a></li><?php endforeach; ?>
    </ol>
    <h2>Platform</h2>
    <ul class="drawer__two">
      <?php foreach ($places as $name => [$id]): ?><li><a href="#<?= e($id) ?>"><?= e($name) ?></a></li><?php endforeach; ?>
    </ul>
    <p class="drawer__note">A showcase with sample data. The full app needs PHP and MariaDB.</p>
  </nav>
</div>
<main id="main" tabindex="-1">
<?= $content ?>
</main>
<footer class="site-footer" data-tone="#0b2a21">
  <div class="wrap">
    <div class="footer-grid footer-grid--showcase">
      <div>
        <?= $view->partial('logo', []) ?>
        <p class="mt-4">One record that follows a sample from the patient to the laboratory and on to public health.</p>
      </div>
      <nav aria-label="This page">
        <h2>This page</h2>
        <ul>
          <?php foreach ($places as $name => [$id]): ?><li><a href="#<?= e($id) ?>"><?= e($name) ?></a></li><?php endforeach; ?>
          <li><a href="#tour">Short tour</a></li>
        </ul>
      </nav>
      <nav aria-label="Project">
        <h2>Project</h2>
        <ul>
          <li><a href="<?= e(REPO) ?>">View the code</a></li>
          <li><a href="<?= e($demo) ?>">Watch the demo</a></li>
          <li><a href="<?= e(REPO) ?>#getting-started">Run it yourself</a></li>
          <li><a href="<?= e(REPO) ?>/blob/main/docs/ARCHITECTURE.md">Architecture</a></li>
          <li><a href="<?= e(REPO) ?>/blob/main/docs/ASSET_CREDITS.md">Credits and licences</a></li>
        </ul>
      </nav>
    </div>
    <div class="footer-legal">
      <p><strong>Showcase of a demonstration system.</strong> Vitaliq is a Software Testing and Quality Assurance project. This page is static: it has no accounts or forms and stores nothing about you. The people, results and platform figures on it are sample data. Only the WHO chart shows real figures, as published on the date beside it.</p>
      <p>This is not a health service. In an emergency in India, call <a href="tel:112">112</a>.</p>
    </div>
  </div>
</footer>
<?php foreach (['gsap-3.15.0.min', 'ScrollTrigger-3.15.0.min', 'd3-vitaliq-7.min'] as $lib): ?><script src="<?= e(asset("vendor/$lib.js")) ?>" defer></script>
<?php endforeach; foreach (['showcase', 'charts', 'home', 'film/film'] as $js): ?><script type="module" src="<?= e(asset("js/$js.js")) ?>"></script>
<?php endforeach; ?>
</body>
</html>
