<section class="after about" id="about" aria-labelledby="about-title">
  <div class="wrap split">
    <div>
      <h2 id="about-title">What this page is, and is not</h2>
      <p class="lede">This is a static showcase of a demonstration system. The film, the pictures and the text are here. The application is not.</p>
      <p class="muted">The full app needs PHP and MariaDB. You can run it on your own computer with Docker, and it comes with its own sample data.</p>
    </div>
    <ul class="doors">
      <?php foreach ([[REPO, 'View the code', 'The whole application, its tests and its history.', 'code'], [REPO . '#getting-started', 'Run it yourself', 'Start it with Docker, or with PHP and MariaDB.', 'download'], [REPO . '/blob/main/docs/ARCHITECTURE.md', 'How it is built', 'The parts, the workflow rules and the security model.', 'building'], [REPO . '/blob/main/docs/TEST_EXECUTION_REPORT.md', 'How it is tested', 'What was checked, what it showed, and what was not covered.', 'clipboard-check']] as [$href, $label, $text, $ic]): ?>
        <li><a href="<?= e($href) ?>"><?= icon($ic) ?><span><strong><?= e($label) ?></strong><?= e($text) ?></span><?= icon('arrow-right', 'icon doors__go') ?></a></li>
      <?php endforeach; ?>
    </ul>
  </div>
</section>
