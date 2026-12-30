<?php
use Vitaliq\Support\TileMap;

/*
 * Question: "Where is positivity highest?"
 * Tile map: one square per state or union territory in its approximate
 * position; the list beside it carries the exact figures.
 */
$pos = TileMap::POSITIONS;
$levels = [0 => 'Fewer than 10 tests', 1 => 'Under 2%', 2 => '2–5%', 3 => '5–10%', 4 => '10% or more'];
$ranked = array_values(array_filter($tiles, static fn ($t) => $t['tests'] > 0));
usort($ranked, static fn ($a, $b) => ($b['rate'] ?? -1) <=> ($a['rate'] ?? -1) ?: $b['tests'] <=> $a['tests']);
?>
<div class="app-head">
  <div>
    <h1>Map by state</h1>
    <p><?= e($diseases[$disease]) ?> positivity, last <?= (int) $days ?> days. <?= count($ranked) ?> of <?= count($tiles) ?> states and union territories reported tests.</p>
  </div>
</div>
<?= $view->partial('surveillance-scope', ['base' => '/surveillance/map', 'disease' => $disease, 'days' => $days, 'state' => '', 'diseases' => $diseases, 'states' => $states, 'noState' => true]) ?>
<div class="vq-grid mt-4">
  <section class="panel span-7" aria-labelledby="tiles">
    <div class="panel__head"><h2 id="tiles">Positivity</h2></div>
    <ul class="legend" aria-label="Key">
      <?php foreach ($levels as $lv => $l): ?><li><span class="swatch" data-level="<?= $lv ?>"></span><?= e($l) ?></li><?php endforeach; ?>
    </ul>
    <div class="tilemap">
      <?php foreach ($tiles as $t): ?>
        <?php [$r, $c] = $pos[$t['code']] ?? [6, 7]; ?>
        <a class="r<?= $r ?> c<?= $c ?>" data-level="<?= (int) $t['level'] ?>" href="<?= e(url('/surveillance', ['disease' => $disease, 'days' => $days, 'state' => $t['code']])) ?>"
           title="<?= e($t['name'] . ': ' . ($t['rate'] === null ? $t['tests'] . ' tests' : number_format($t['rate'] * 100, 1) . '% of ' . $t['tests'] . ' tests')) ?>"
           aria-label="<?= e($t['code'] . ', ' . $t['name'] . ', ' . ($t['rate'] === null ? 'fewer than 10 tests' : number_format($t['rate'] * 100, 1) . ' percent positive of ' . $t['tests'] . ' tests')) ?>"><?= e($t['code']) ?></a>
      <?php endforeach; ?>
    </div>
  </section>
  <section class="panel span-5" aria-labelledby="rank">
    <div class="panel__head"><h2 id="rank">States with tests</h2></div>
    <?php if ($ranked === []): ?>
      <p class="empty">No tests in this period.</p>
    <?php else: ?>
      <table class="table">
        <thead><tr><th scope="col">State</th><th scope="col" class="num">Tests</th><th scope="col" class="num">Positive</th><th scope="col" class="num">Positivity</th></tr></thead>
        <tbody>
          <?php foreach ($ranked as $t): ?>
            <tr><td><?= e($t['name']) ?></td><td class="num"><?= fmt_number($t['tests']) ?></td><td class="num"><?= fmt_number($t['positives']) ?></td>
              <td class="num"><?= $t['rate'] === null ? '<span class="faint">—</span>' : e(number_format($t['rate'] * 100, 1)) . '%' ?></td></tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    <?php endif; ?>
  </section>
</div>
