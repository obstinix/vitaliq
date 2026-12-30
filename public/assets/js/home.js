/*
 * Homepage: the WHO chart can switch between cases and deaths. Without this
 * file the chart shows cases, and the statistics page has the full table.
 */
const measures = document.querySelector('[data-measure-switch]');
if (measures && window.d3) {
  measures.hidden = false;
  const chart = document.querySelector('[data-chart="monthly"]');
  measures.addEventListener('click', (e) => {
    const pick = e.target.closest('button');
    if (!pick) return;
    measures.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === pick)));
    chart.dataset.measure = pick.dataset.measure;
    chart.dispatchEvent(new CustomEvent('chart:draw'));
  });
}
