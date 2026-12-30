<footer class="site-footer" data-tone="#0b2a21">
  <div class="wrap">
    <div class="footer-grid">
      <div>
        <?= $view->partial('logo', []) ?>
        <p class="mt-4">One record that follows a sample from the patient to the laboratory and on to public health.</p>
      </div>
      <?php foreach (\Vitaliq\Support\Navigation::PUBLIC as $group => $links): ?>
        <nav aria-label="<?= e(t($group)) ?>">
          <h2><?= e(t($group)) ?></h2>
          <ul>
            <?php foreach ($links as [$href, $label]): ?><li><a href="<?= e(url($href)) ?>"><?= e(t($label)) ?></a></li><?php endforeach; ?>
          </ul>
        </nav>
      <?php endforeach; ?>
      <nav aria-label="Vitaliq">
        <h2><?= e(t('Your account')) ?></h2>
        <ul>
          <li><a href="<?= e(url('/test/new')) ?>"><?= e(t('Take a test')) ?></a></li>
          <li><a href="<?= e(url('/login')) ?>"><?= e(t('Sign in')) ?></a></li>
          <li><a href="<?= e(url('/contact')) ?>"><?= e(t('Contact and help')) ?></a></li>
          <li><a href="<?= e(url('/privacy')) ?>"><?= e(t('Your information')) ?></a></li>
        </ul>
      </nav>
    </div>
    <div class="footer-legal">
      <p><strong>Demonstration system.</strong> Vitaliq is a Software Testing and Quality Assurance project. It does not collect real samples or issue real medical results, and statistics shown for the platform come from its own database. In an emergency in India, call <strong>112</strong>.</p>
      <p>Health information on this site summarises the WHO and CDC pages it links to. It is not a substitute for advice from a qualified clinician.</p>
    </div>
  </div>
</footer>
