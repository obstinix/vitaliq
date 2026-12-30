<?php
use Vitaliq\Support\Labels;
use Vitaliq\Support\Navigation;

$counts = $summary['counts'];
$stages = ['submitted', 'assigned', 'sample_collected', 'in_progress', 'completed', 'result_available'];
$peak = array_reduce($who['series'], static fn ($c, $r) => $c === null || $r['new_cases'] > $c['new_cases'] ? $r : $c);
$shot = static fn (string $name, int $w, int $h, string $alt): string => '<img src="' . e(asset("img/app-$name.webp")) . '" width="' . $w . '" height="' . $h . '" loading="lazy" decoding="async" alt="' . e($alt) . '">';
?>
<section class="hero" aria-labelledby="hero-title">
  <div class="wrap hero__grid">
    <div class="hero__text">
      <h1 id="hero-title">Follow every sample, from patient to public health.</h1>
      <p class="lede">Vitaliq connects patients, laboratories, public-health teams and administrators around one record.</p>
      <div class="cluster">
        <a class="btn btn--primary" href="<?= e(url('/test/new')) ?>"><?= e(t('Request a test')) ?></a>
        <a class="btn btn--secondary" href="<?= e(url('/track')) ?>"><?= e(t('Track a test')) ?></a>
      </div>
    </div>
    <?= $view->partial('hero-sample', []) ?>
    <div class="stages" data-stages>
      <h2 class="visually-hidden">Where requests are now</h2>
      <ol>
        <?php foreach ($stages as $stage): ?>
          <li data-stage="<?= e($stage) ?>" data-help="<?= e(Labels::STATUS_HELP[$stage]) ?>"><span class="stages__item"><b><?= fmt_number($counts[$stage]) ?></b><span><?= e(Labels::STATUSES[$stage]) ?></span></span></li>
        <?php endforeach; ?>
      </ol>
      <p class="stages__note"><span data-stage-help aria-live="polite"></span> <span>Numbers are requests at each stage in this system<?= $summary['demo_seeded_at'] ? ', which holds synthetic demonstration data' : '' ?>.</span></p>
    </div>
  </div>
</section>

<section class="section section--tint" aria-labelledby="flow-title">
  <div class="wrap">
    <h2 id="flow-title">One record, four environments</h2>
    <p class="lede">Each team works in its own part of Vitaliq. The same record moves between them.</p>
    <div class="flow">
      <svg class="flow__lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M10 12V37H30M30 37H50M50 37H70V12M50 37V62H90"/></svg>
      <ol>
        <li class="flow__step" data-lane="care" data-col="1"><b>Care</b> A patient asks for a test and gets a reference.</li>
        <li class="flow__step" data-lane="labs" data-col="2"><b>Labs</b> The sample is collected and its barcode recorded.</li>
        <li class="flow__step" data-lane="labs" data-col="3"><b>Labs</b> The result is entered and checked before release.</li>
        <li class="flow__step" data-lane="care" data-col="4"><b>Care</b> The patient reads the result and a report anyone can verify.</li>
        <li class="flow__step" data-lane="intelligence" data-col="5"><b>Intelligence</b> Officers see it counted by state and date, without the name.</li>
        <li class="flow__step flow__step--all" data-lane="control"><b>Control</b> Permissions decide who may open each part, and the audit log keeps what they did.</li>
      </ol>
    </div>
  </div>
</section>

<section class="section" id="care" aria-labelledby="care-title">
  <div class="wrap env env--care">
    <div class="env__shot env__shot--phone"><?= $shot('care', 780, 1560, 'The patient overview on a phone: a test in progress with its stages, and upcoming appointments.') ?></div>
    <div class="env__text">
      <p class="env__name">Vitaliq Care</p>
      <h2 id="care-title">Patients see each step as it happens</h2>
      <p class="lede">Request a test for yourself or a family member, follow it, and keep the results.</p>
      <dl class="facts">
        <div><dt><?= icon('tube') ?>Tests and results</dt><dd>Request, track and print. No account is needed for the first one.</dd></div>
        <div><dt><?= icon('id') ?>Health passport</dt><dd>Blood group, allergies, conditions and immunisations in one place.</dd></div>
        <div><dt><?= icon('qr') ?>QR health ID</dt><dd>A card you can show, and switch off when you like.</dd></div>
        <div><dt><?= icon('family') ?>Family profiles</dt><dd>One sign-in for the people you look after.</dd></div>
      </dl>
    </div>
  </div>
</section>

<section class="section section--rule" id="labs" aria-labelledby="labs-title">
  <div class="wrap env env--labs">
    <div class="env__text">
      <p class="env__name">Vitaliq Labs</p>
      <h2 id="labs-title">No result leaves on one person’s word</h2>
      <p class="lede">For laboratory orders, whoever enters a result cannot be the one who verifies it.</p>
    </div>
    <div class="env__shot"><picture><source media="(max-width: 47.99rem)" srcset="<?= e(asset('img/app-labs-small.webp')) ?>" width="960" height="1100"><?= $shot('labs', 1600, 720, 'The laboratory verification queue: results waiting for a second person, each with its flag and who entered it.') ?></picture></div>
    <ol class="trio">
      <li><strong>Scan</strong> Every tube has a barcode with a check digit, read by scanner, camera or keyboard.</li>
      <li><strong>Compare</strong> Values are checked against reference ranges for age and sex, and flagged when outside.</li>
      <li><strong>Verify</strong> A second person approves the result or sends it back with a reason.</li>
    </ol>
  </div>
</section>

<section class="section section--tint" id="intelligence" aria-labelledby="intel-title">
  <div class="wrap">
    <div class="env__head">
      <p class="env__name">Vitaliq Intelligence</p>
      <h2 id="intel-title">See a rise early, and know how sure to be</h2>
      <p class="lede">Officers compare states, facilities and seasons. Rates come with their confidence intervals and their sources.</p>
    </div>
    <div class="intel">
      <figure class="intel__chart">
        <div class="intel__bar">
          <h3 id="who-chart-title">COVID-19 in India, reported to WHO each month</h3>
          <div class="switch" data-measure-switch hidden role="group" aria-label="Show"><button type="button" aria-pressed="true" data-measure="new_cases">Cases</button><button type="button" aria-pressed="false" data-measure="new_deaths">Deaths</button></div>
        </div>
        <div class="chart" data-chart="monthly" data-source="who-monthly" role="img" aria-label="Bar chart of COVID-19 cases reported by India to WHO each month. The highest month was <?= e(fmt_date($peak['month'] . '-01', 'F Y')) ?>, with <?= fmt_number($peak['new_cases']) ?> cases."></div>
        <?= json_script('who-monthly', $who['series']) ?>
        <figcaption>Real data. <a href="<?= e($who['source_url']) ?>" rel="noopener" target="_blank">World Health Organization<span class="visually-hidden"> (opens in a new tab)</span></a>, <?= e($who['licence']) ?>. Downloaded <?= e(fmt_date($who['retrieved_on'])) ?>. WHO does not endorse Vitaliq. <a href="<?= e(url('/statistics')) ?>#who-title">Method and table</a></figcaption>
      </figure>
      <figure class="intel__map">
        <?= $shot('map', 1000, 858, 'The state tile map: one square for each state and union territory, shaded by the share of tests that were positive.') ?>
        <figcaption>The state map in Vitaliq, showing synthetic data.</figcaption>
      </figure>
    </div>
  </div>
</section>

<section class="section section--ink" id="control" aria-labelledby="control-title">
  <div class="wrap control">
    <div>
      <p class="env__name">Vitaliq Control</p>
      <h2 id="control-title">Who can see what, and who did what</h2>
      <p>Administrators run the network from here. This is what is built today.</p>
    </div>
    <dl class="control__list">
      <div><dt>Permissions</dt><dd>Set for each role, with exceptions for one person where needed. The server checks them on every request.</dd></div>
      <div><dt>Audit log</dt><dd>Sign-ins, changes and exports are recorded with the person and time.</dd></div>
      <div><dt>Two-step sign-in</dt><dd>Works with any authenticator app, with recovery codes.</dd></div>
      <div><dt>Encrypted documents</dt><dd>Files in the patient vault are encrypted before they are stored.</dd></div>
      <div><dt>Encrypted backups</dt><dd>Each backup is checked after it is made, and can be restored.</dd></div>
    </dl>
  </div>
</section>

<section class="section" aria-labelledby="try-title">
  <div class="wrap split">
    <div>
      <h2 id="try-title">Try it now</h2>
      <p class="muted">These open the working system. It is a demonstration, so please don’t enter real personal details.</p>
    </div>
    <ul class="doors">
      <?php foreach ([['/test/new', 'Request a test', 'Get a reference straight away, without an account.', 'plus'], ['/track', 'Track a test', 'Use a reference, mobile number and date of birth.', 'search'], ['/verify', 'Verify a report', 'Check that a printed report is genuine.', 'shield'], ['/developers', 'Developers', 'A versioned JSON API and read-only FHIR R4 resources.', 'code']] as [$href, $label, $about, $ic]): ?>
        <li><a href="<?= e(url($href)) ?>"><?= icon($ic) ?><span><strong><?= e(t($label)) ?></strong><?= e($about) ?></span><?= icon('arrow-right', 'icon doors__go') ?></a></li>
      <?php endforeach; ?>
    </ul>
  </div>
</section>

<section class="section section--rule" aria-labelledby="health-title">
  <div class="wrap">
    <div class="callout callout--urgent callout--112">
      <h2>In an emergency in India, call <a href="tel:112">112</a></h2>
      <p>Get help at once for severe difficulty breathing, persistent chest pain or pressure, new confusion, difficulty staying awake, or pale, grey or bluish lips, skin or nail beds.</p>
    </div>
    <div class="split split--wide-left mt-6">
      <div>
        <h2 id="health-title">COVID-19 guidance, with its sources</h2>
        <ul class="topics">
          <?php foreach (array_slice(Navigation::PUBLIC['Health information'], 0, 5) as [$href, $label, $about]): ?>
            <li><a href="<?= e(url($href)) ?>"><?= e(t($label)) ?></a> <?= e(t($about)) ?></li>
          <?php endforeach; ?>
        </ul>
        <h3 class="mt-6">Latest announcements</h3>
        <?php if ($announcements === []): ?>
          <p class="muted">No announcements yet. Updates will appear here with their source and date.</p>
        <?php else: ?>
          <ul class="notice-list mt-4">
            <?php foreach ($announcements as $a): ?>
              <li>
                <time class="notice-date" datetime="<?= e($a['published_on']) ?>"><?= e(fmt_date($a['published_on'])) ?></time>
                <div>
                  <h4><?= e($a['title']) ?></h4>
                  <p><?= e($a['summary']) ?></p>
                  <?php if ($a['source_url']): ?><a href="<?= e($a['source_url']) ?>" rel="noopener" target="_blank">Source: <?= e($a['source_name']) ?><span class="visually-hidden"> (opens in a new tab)</span></a><?php endif; ?>
                  <?php if ((int) $a['is_demo'] === 1): ?> <span class="tag tag--demo">Demo notice</span><?php endif; ?>
                </div>
              </li>
            <?php endforeach; ?>
          </ul>
          <p class="mt-4"><a href="<?= e(url('/announcements')) ?>">All announcements</a></p>
        <?php endif; ?>
      </div>
      <aside aria-labelledby="sources-title">
        <h3 id="sources-title">Where the guidance comes from</h3>
        <ul class="source-list">
          <li><a href="https://www.who.int/news-room/fact-sheets/detail/coronavirus-disease-(covid-19)" rel="noopener" target="_blank">WHO fact sheet: COVID-19</a><span class="source-meta">World Health Organization · updated 27 Nov 2025</span></li>
          <li><a href="https://www.cdc.gov/covid/signs-symptoms/index.html" rel="noopener" target="_blank">CDC: Symptoms of COVID-19</a><span class="source-meta">US Centers for Disease Control and Prevention · updated 10 Mar 2025</span></li>
          <li><a href="https://www.cdc.gov/covid/testing/index.html" rel="noopener" target="_blank">CDC: Testing for COVID-19</a><span class="source-meta">US Centers for Disease Control and Prevention · updated 10 Mar 2025</span></li>
          <li><a href="https://www.mohfw.gov.in/" rel="noopener" target="_blank">Ministry of Health and Family Welfare</a><span class="source-meta">Government of India · national guidance</span></li>
        </ul>
      </aside>
    </div>
  </div>
</section>

<section class="closing" aria-labelledby="closing-title">
  <div class="wrap">
    <h2 id="closing-title">Start with one sample.</h2>
    <p>Send a request, then watch it move through every stage.</p>
    <a class="btn btn--primary" href="<?= e(url('/test/new')) ?>"><?= e(t('Request a test')) ?></a>
  </div>
</section>
