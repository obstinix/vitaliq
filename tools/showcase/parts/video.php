<section class="after after--ink demo" id="demo" data-tone="#0b2a21" tabindex="-1" aria-labelledby="demo-title">
  <div class="wrap">
    <h2 id="demo-title">Watch the demo</h2>
    <p>The working application, with sample data.</p>
    <video controls playsinline preload="metadata" src="<?= e(url('/assets/demo/demo.mp4')) ?>"<?= isset($video['demo.webp']) ? ' poster="' . e(url('/assets/demo/demo.webp')) . '"' : '' ?>>
      <?php if (isset($video['demo.vtt'])): ?><track kind="captions" srclang="en" label="English" src="<?= e(url('/assets/demo/demo.vtt')) ?>" default><?php endif; ?>
    </video>
  </div>
</section>
