<?php
/*
 * The hero's picture: one sample, drawn in the page's own colours. Each stage
 * changes what is on the bench: the label, the liquid, the sheet, the seal.
 * Without JavaScript it shows the last stage, complete.
 */
?>
<figure class="sample" data-sample data-stage="result_available">
  <svg viewBox="0 0 560 640" role="img" aria-label="Drawing of a labelled sample tube in a stand beside its report.">
    <defs>
      <clipPath id="sample-bore"><path d="M218 150h64v338a32 32 0 0 1-64 0z"/></clipPath>
      <linearGradient id="sample-glass" x1="0" x2="1"><stop offset="0" stop-color="#5f6b67" stop-opacity=".5"/><stop offset=".12" stop-color="#5f6b67" stop-opacity=".08"/><stop offset=".3" stop-color="#fff" stop-opacity=".75"/><stop offset=".42" stop-color="#fff" stop-opacity=".1"/><stop offset=".86" stop-color="#5f6b67" stop-opacity=".08"/><stop offset="1" stop-color="#5f6b67" stop-opacity=".5"/></linearGradient>
      <linearGradient id="sample-cap" x1="0" x2="1"><stop offset="0" stop-color="#0f4f3c"/><stop offset=".3" stop-color="#2b8468"/><stop offset=".6" stop-color="#176b52"/><stop offset="1" stop-color="#0c4132"/></linearGradient>
      <linearGradient id="sample-stand" x1="0" x2="1"><stop offset="0" stop-color="#e9ede6"/><stop offset=".7" stop-color="#d3dad1"/><stop offset="1" stop-color="#b6bfb4"/></linearGradient>
    </defs>
    <g class="sample__sheet">
      <path d="M318 188h176a8 8 0 0 1 8 8v286a8 8 0 0 1-8 8H318a8 8 0 0 1-8-8V196a8 8 0 0 1 8-8z" fill="#fff" stroke="#d8deda" stroke-width="1.5"/>
      <g transform="translate(334 208) scale(1.05)" color="#176b52"><?= \Vitaliq\Support\Icon::LOGO ?></g>
      <text x="334" y="266" class="sample__title">Test report</text>
      <text x="334" y="290" class="sample__ref">VQ-261010-7K3MP</text>
      <path d="M334 312h144M334 336h144M334 360h96" class="sample__lines"/>
      <g class="sample__outcome"><path d="M334 388h144v34H334z" fill="#e1f0e6"/><text x="346" y="410" class="sample__result">Not detected</text></g>
      <g class="sample__seal"><circle cx="462" cy="462" r="30" fill="#176b52"/><path d="m449 463 9 9 17-19" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>
    </g>
    <ellipse cx="262" cy="592" rx="190" ry="20" fill="#1d2826" opacity=".08"/>
    <path d="M110 520c0-20 62-34 140-34s140 14 140 34v42c0 20-62 34-140 34s-140-14-140-34z" fill="url(#sample-stand)"/>
    <ellipse cx="250" cy="520" rx="140" ry="34" fill="#dfe5dd"/><ellipse cx="250" cy="518" rx="50" ry="13" fill="#9aa79d"/>
    <g class="sample__fill" clip-path="url(#sample-bore)"><rect x="218" y="262" width="64" height="270" fill="#e9c979"/><ellipse cx="250" cy="262" rx="32" ry="6" fill="#f3dca2"/>
      <g class="sample__bands"><rect x="218" y="438" width="64" height="94" fill="#c79a44"/><rect x="218" y="404" width="64" height="34" fill="#d9b25f"/></g></g>
    <path d="M210 140h80v350a40 40 0 0 1-80 0z" fill="url(#sample-glass)" stroke="#84918b" stroke-width="1.5"/>
    <g class="sample__label">
      <rect x="212" y="292" width="76" height="164" rx="3" fill="#fff" stroke="#d8deda"/>
      <rect x="212" y="452" width="76" height="4" fill="#176b52"/>
      <g class="sample__code"><path d="M236 306h40M236 311h40M236 319h40M236 323h40M236 332h40M236 337h40M236 341h40M236 350h40M236 358h40M236 362h40M236 371h40M236 379h40M236 384h40M236 392h40M236 397h40M236 406h40M236 410h40M236 419h40M236 427h40M236 432h40M236 440h40" stroke="#1d2826" stroke-width="2.6"/></g>
      <text transform="translate(229 444) rotate(-90)" class="sample__tag">VQ-261010-7K3MP</text>
    </g>
    <g class="sample__cap"><path d="M200 66a10 10 0 0 1 10-10h80a10 10 0 0 1 10 10v74a8 8 0 0 1-8 8h-84a8 8 0 0 1-8-8z" fill="url(#sample-cap)"/><path d="M216 78v52M230 78v52M244 78v52M258 78v52M272 78v52M286 78v52" stroke="#0b3a2d" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/></g>
  </svg>
  <figcaption>Example sample, not a real result</figcaption>
</figure>
