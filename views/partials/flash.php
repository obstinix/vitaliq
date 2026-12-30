<?php
$flash = $flash ?? [];
$items = array_filter([
    'success' => $flash['success'] ?? null,
    'notice' => $flash['notice'] ?? null,
    'error' => $flash['error'] ?? null,
]);
if ($items === []) {
    return;
}
$icons = ['success' => 'check-circle', 'notice' => 'info', 'error' => 'alert'];
?>
<div class="flash-region">
  <?php foreach ($items as $type => $message): ?>
    <div class="flash flash--<?= e($type) ?>" role="<?= $type === 'error' ? 'alert' : 'status' ?>">
      <?= icon($icons[$type]) ?>
      <p><?= e($message) ?></p>
    </div>
  <?php endforeach; ?>
</div>
