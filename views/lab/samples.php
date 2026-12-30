<?php
use Vitaliq\Services\LaboratoryService;

$c = $data['counts'];
$keep = ['status' => $status, 'q' => $q];
$th = static fn (string $label, string $key, string $class = ''): string => sort_heading($label, $key, $sort, '/lab/samples', $keep, $class);
?>
<div class="app-head">
  <div>
    <h1>Samples</h1>
    <p><?= fmt_number($data['total']) ?> <?= (int) $data['total'] === 1 ? 'sample' : 'samples' ?><?= $status !== '' && isset(LaboratoryService::SAMPLE_STATUSES[$status]) ? ' ' . strtolower(LaboratoryService::SAMPLE_STATUSES[$status]) : '' ?><?= $q !== '' ? ' matching “' . e($q) . '”' : '' ?>.</p>
  </div>
  <a class="btn btn--primary" href="<?= e(url('/lab/scan')) ?>">Scan a barcode</a>
</div>
<nav class="tabs" aria-label="Sample stage">
  <a href="<?= e(url('/lab/samples', ['q' => $q])) ?>"<?= $status === '' ? ' aria-current="page"' : '' ?>>All</a>
  <?php foreach (LaboratoryService::SAMPLE_STATUSES as $k => $l): ?>
    <a href="<?= e(url('/lab/samples', ['status' => $k, 'q' => $q])) ?>"<?= $status === $k ? ' aria-current="page"' : '' ?>><?= e($l) ?> <span class="count"><?= (int) $c[$k] ?></span></a>
  <?php endforeach; ?>
</nav>
<form class="filter-bar" method="get" action="<?= e(url('/lab/samples')) ?>" role="search" aria-label="Samples">
  <input type="hidden" name="status" value="<?= e($status) ?>">
  <div class="field"><label for="f-q">Barcode, patient or order</label><input class="input" id="f-q" name="q" value="<?= e($q) ?>" maxlength="60"></div>
  <div class="filter-bar__actions"><button class="btn btn--secondary" type="submit">Search</button><?php if ($q !== ''): ?><a class="btn btn--quiet" href="<?= e(url('/lab/samples', ['status' => $status])) ?>">Clear</a><?php endif; ?></div>
</form>
<?php if ($data['rows'] === []): ?>
  <p class="empty"><?= $q !== '' ? 'No samples match. Try part of the barcode or the patient’s name.' : 'No samples in this stage.' ?></p>
<?php else: ?>
  <div class="table-wrap">
    <table class="table table--stack">
      <thead><tr><?= $th('Barcode', 'barcode') . $th('Patient', 'patient') ?><th scope="col">Specimen</th><?= $th('Order', 'order') . $th('Stage', 'stage') . $th('Created', 'created', 'num') ?></tr></thead>
      <tbody>
        <?php foreach ($data['rows'] as $s): ?>
          <tr>
            <td data-label="Barcode"><a class="ref" href="<?= e(url('/lab/samples/' . (int) $s['id'])) ?>"><?= e($s['barcode']) ?></a></td>
            <td data-label="Patient"><?= e($s['full_name']) ?></td>
            <td data-label="Specimen"><?= e(LaboratoryService::SPECIMENS[$s['specimen']]) ?></td>
            <td data-label="Order"><a href="<?= e(url('/lab/orders/' . (int) $s['order_id'])) ?>"><?= e($s['order_no']) ?></a><?= $s['priority'] !== 'routine' ? ' <span class="status status--critical">' . e(LaboratoryService::PRIORITIES[$s['priority']]) . '</span>' : '' ?></td>
            <td data-label="Stage"><span class="status status--<?= e($s['status']) ?>"><?= e(LaboratoryService::SAMPLE_STATUSES[$s['status']]) ?></span></td>
            <td data-label="Created" class="num"><?= e(fmt_datetime($s['created_at'])) ?></td>
          </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  </div>
  <?= $view->partial('pagination', ['page' => $page, 'total' => $data['total'], 'perPage' => 25, 'path' => '/lab/samples', 'query' => $keep + ['sort' => $sort]]) ?>
<?php endif; ?>
