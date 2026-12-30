<?php
/**
 * The homepage's film. Expects $chapters, $tiles (levels only), $mapNote and
 * $currentUser. As written it is a run of ordinary sections; film.js pins
 * them over the scene when it can.
 */
$lang = \Vitaliq\Support\Lang::locale() !== 'en' ? ' lang="' . e(\Vitaliq\Support\Lang::locale()) . '"' : '';
$n = 0;
?>
<div class="film" data-film<?= $lang ?>>
  <div class="set" data-set>
    <?php // Stands in for the opening until the scene is drawn. Not lazy: it is the first thing to see, and only 12 KB. ?>
    <div class="set__poster"><img src="<?= e(asset('img/film/open.webp')) ?>" width="1600" height="900" alt="" fetchpriority="high"></div>
    <div class="set__canvas" data-canvas></div>
    <div class="grab" data-grab></div>
    <?php foreach ($chapters as $id => $c): ?>
      <section class="ch ch--<?= e($id) ?><?= $c['side'] === 'right' ? ' ch--right' : '' ?>" id="<?= e($id) ?>" data-ch aria-labelledby="ch-<?= e($id) ?>">
        <?php if ($id === 'map'): // drawn from the data, so it is never out of date ?>
        <ul class="ch__still ch__tiles" aria-hidden="true"><?php foreach ($tiles as [$code, $row, $column, $level]): ?><li class="r<?= (int) $row ?> c<?= (int) $column ?>" data-level="<?= (int) $level ?>"><?= e($code) ?></li><?php endforeach; ?></ul>
        <?php else: ?>
        <picture class="ch__still"><source media="(max-width: 47.49rem)" srcset="<?= e(asset("img/film/$id-tall.webp")) ?>" width="780" height="900"><img src="<?= e(asset("img/film/$id.webp")) ?>" width="1600" height="900" alt="" loading="lazy" decoding="async"></picture>
        <?php endif; ?>
        <?php if ($n > 0 && $id !== 'begin'): ?><p class="step"><?= e($c['step']) ?></p><?php endif; ?>
        <<?= $n === 0 ? 'h1' : 'h2' ?> id="ch-<?= e($id) ?>"><?= e($c['title']) ?></<?= $n === 0 ? 'h1' : 'h2' ?>>
        <p><?= e($c['text']) ?></p>
        <?php if ($id === 'open'): ?>
          <p class="cue"><span class="cue__drop" aria-hidden="true"></span><?= e(t('Scroll to begin')) ?></p>
        <?php elseif ($id === 'recorded'): ?>
          <ul class="checks"><li><?= e(t('Entered by one person')) ?></li><li><?= e(t('Verified by another')) ?></li></ul>
        <?php elseif ($id === 'available'): ?>
          <div class="report glass" role="group" aria-label="<?= e(t('Example report')) ?>">
            <p><b><?= e(t('Test report')) ?></b><span>VQ-261010-7K3MP</span></p>
            <p class="report__result"><?= e(t('Not detected')) ?></p>
            <p class="report__note"><?= e(t('Example, not a real result')) ?></p>
          </div>
        <?php elseif ($id === 'map'): ?>
          <p class="fine"><?= e($mapNote) ?></p>
        <?php elseif ($id === 'begin'): ?>
          <div class="acts">
            <a class="btn btn--primary btn--big" href="<?= e(url('/test/new')) ?>" data-magnet><?= e(t('Take a test')) ?></a>
            <a class="btn btn--glass btn--big" href="<?= e(url('/track')) ?>" data-magnet><?= e(t('Track a test')) ?></a>
            <?php if (($currentUser ?? null) === null): ?>
              <a class="btn btn--text" href="<?= e(url('/login')) ?>"><?= e(t('Sign in')) ?></a>
            <?php else: ?>
              <a class="btn btn--text" href="<?= e(url(app()->auth()->homePath())) ?>"><?= e(t('Your dashboard')) ?></a>
            <?php endif; ?>
          </div>
          <p class="fine"><?= e(t('Demonstration system. It does not collect real samples or issue real results.')) ?></p>
        <?php endif; ?>
      </section>
      <?php $n++; ?>
    <?php endforeach; ?>
    <nav class="film-rail" aria-label="<?= e(t('Chapters')) ?>" data-rail>
      <?php foreach ($chapters as $id => $c): ?><a href="#<?= e($id) ?>"><span><?= e($c['step']) ?></span></a><?php endforeach; ?>
    </nav>
  </div>
</div>
<?= json_script('film-tiles', $tiles) ?>
<div class="glow" aria-hidden="true" data-glow></div><div class="lens" aria-hidden="true" data-lens></div>
