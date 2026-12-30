<?php
$stops = [
    'care' => ['Care', 'The patient’s record', 'Every request, collection, result and appointment on one line, newest first. It follows on from the sample in the story.', 'The patient’s health timeline: two booked appointments, then a test requested, its sample collected and an earlier result released.'],
    'labs' => ['Labs', 'The laboratory’s day', 'What is waiting, what is late, and which results still need a second person.', 'The laboratory overview: sample counts by stage, the work queue by section, and results awaiting verification.'],
    'intelligence' => ['Intelligence', 'The officer’s view', 'The recent trend with its uncertainty, and a plain note about what it cannot tell you.', 'The trends page: positive results as a seven-day average, with a shaded range for the next seven days.'],
    'control' => ['Control', 'The administrator’s desk', 'The whole pipeline on one page, from new requests to released results.', 'The administrator’s dashboard: totals, each stage of the pipeline, and requests over the last 30 days.'],
];
?>
<section class="after tour" id="tour" aria-labelledby="tour-title">
  <div class="wrap">
    <div class="tour__head">
      <h2 id="tour-title">A short tour, one screen from each</h2>
      <p class="lede">These are real screens from the working application, filled with sample data. The people in them do not exist.</p>
    </div>
    <nav class="tour__stops" aria-label="Tour" data-tour-stops hidden>
      <?php foreach ($stops as $id => [$name]): ?><button type="button" data-stop="<?= e($id) ?>" aria-controls="tour-<?= e($id) ?>"><?= e($name) ?></button><?php endforeach; ?>
    </nav>
  </div>
  <ol class="tour__strip" data-tour tabindex="0" aria-label="Four screens. Scroll sideways to see them all.">
    <?php foreach ($stops as $id => [$name, $title, $text, $alt]): ?>
      <li class="tour__stop tour__stop--<?= e($id) ?>" id="tour-<?= e($id) ?>">
        <div class="tour__screen"><picture><source media="(max-width: 47.99rem)" srcset="<?= e(asset("img/tour-$id-small.webp")) ?>" width="780" height="1240"><img src="<?= e(asset("img/tour-$id.webp")) ?>" width="1600" height="950" loading="lazy" decoding="async" alt="<?= e($alt) ?>"></picture></div>
        <div class="tour__text"><p class="env__name">Vitaliq <?= e($name) ?></p><h3><?= e($title) ?></h3><p><?= e($text) ?></p></div>
      </li>
    <?php endforeach; ?>
  </ol>
</section>
