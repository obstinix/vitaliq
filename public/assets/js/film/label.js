// The printed label. The barcode is a real Code 128 (set B) of the reference.
export const REFERENCE = 'VQ-261010-7K3MP';
const WIDTHS = ('212222222122222221121223121322131222122213122312132212221213221312231212112232122132122231113222123122'
  + '123221223211221132221231213212223112312131311222321122321221312212322112322211212123212321232121111323131123'
  + '131321112313132113132311211313231113231311112133112331132131113123113321133121313121211331231131213113213311'
  + '213131311123311321331121312113312311332111314111221411431111111224111422121124121421141122141221112214112412'
  + '122114122411142112142211241211221114413111241112134111111242121142121241114212124112124211411212421112421211'
  + '212141214121412121111143111341131141114113114311411113411311113141114131311141411131211412211214211232').match(/.{6}/g);
const code128 = (text) => {
  const codes = [104, ...[...text].map((c) => c.charCodeAt(0) - 32)];
  const check = codes.reduce((sum, c, i) => sum + c * Math.max(1, i), 0) % 103;
  return [...codes, check].map((c) => WIDTHS[c]).join('') + '2331112';
};
export const LABEL = { half: 0.93, y0: 0.72, y1: 4.72, corner: 0.09 };

/** The logo, drawn from the header's own SVG so there is only one drawing of it. */
function drawMark(c, x, y, size, colour) {
  const svg = document.querySelector('.logo svg'); if (!svg) return;
  c.save(); c.translate(x, y); c.scale(size / 32, size / 32); c.strokeStyle = c.fillStyle = colour; c.lineCap = c.lineJoin = 'round';
  for (const path of svg.querySelectorAll('path')) {
    const tube = path.closest('.logo__tube'), shape = new Path2D(path.dataset.rest || path.getAttribute('d'));
    c.save(); if (tube) { c.translate(+tube.dataset.x, +tube.dataset.y); c.rotate(-tube.dataset.lean * Math.PI / 180); }
    if (path.getAttribute('fill') === 'currentColor') c.fill(shape); else { c.lineWidth = +path.getAttribute('stroke-width'); c.stroke(shape); }
    c.restore();
  }
  c.restore();
}

export async function drawLabel() {
  const ink = '#202a2a', green = '#125a45', soft = '#4c5955', px = 330;
  const w = Math.round(LABEL.half * 2 * px), h = Math.round((LABEL.y1 - LABEL.y0) * px);
  await Promise.all(['650 80px "Junicode Vitaliq"', '600 80px "Geist Mono"', '500 40px "Geist"'].map((f) => document.fonts.load(f, REFERENCE).catch(() => {})));
  const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
  const c = canvas.getContext('2d'); c.fillStyle = '#fbfbf8'; c.fillRect(0, 0, w, h);
  c.translate(0, h); c.rotate(-Math.PI / 2);
  const L = h, T = w, m = 70; c.fillStyle = green; c.fillRect(0, 0, 26, T);
  drawMark(c, m - 4, 34, 74, green);
  c.fillStyle = ink; c.font = '650 84px "Junicode Vitaliq", Georgia, serif'; c.fillText('Vitaliq', m + 84, 98);
  c.fillStyle = soft; c.textAlign = 'right'; c.font = '500 37px "Geist", sans-serif';
  c.fillText('Example sample', L - m + 22, 66); c.fillText('Respiratory swab', L - m + 22, 110); c.textAlign = 'left';
  c.fillStyle = ink; c.font = '600 100px "Geist Mono", monospace';
  const span = L - m * 2 + 22, k = span / c.measureText(REFERENCE).width;
  c.save(); c.translate(m, 246); c.scale(k, k); c.fillText(REFERENCE, 0, 0); c.restore();
  const modules = [...code128(REFERENCE)], total = modules.reduce((a, b) => a + +b, 0), unit = Math.floor(span / total * 4) / 4;
  let x = m + (span - unit * total) / 2; modules.forEach((n, i) => { if (i % 2 === 0) c.fillRect(x, 288, unit * n, 208); x += unit * n; });
  c.fillStyle = soft; c.font = '500 35px "Geist", sans-serif'; c.fillText('Collected 10 Oct 2026', m, 556);
  c.textAlign = 'right'; c.fillText('Keep at 2–8 °C', L - m + 22, 556);
  return canvas;
}
