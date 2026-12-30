/*
 * Homepage: the six stages become buttons that change the drawing, and the
 * WHO chart can switch between cases and deaths. Without this file both are
 * plain, complete content.
 */
const box = document.querySelector('[data-stages]');
const sample = document.querySelector('[data-sample]');
if (box && sample) {
  const help = box.querySelector('[data-stage-help]');
  const items = [...box.querySelectorAll('li')];
  const show = (item) => {
    items.forEach((li) => li.firstElementChild.setAttribute('aria-pressed', String(li === item)));
    sample.dataset.stage = item.dataset.stage;
    help.textContent = item.dataset.help;
  };
  items.forEach((li) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'stages__item';
    button.append(...li.firstElementChild.childNodes);
    li.firstElementChild.replaceWith(button);
    button.addEventListener('click', () => show(li));
  });
  box.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    const at = items.findIndex((li) => li.contains(document.activeElement));
    if (!step || at < 0) return;
    e.preventDefault();
    const next = items[Math.max(0, Math.min(items.length - 1, at + step))];
    next.firstElementChild.focus();
    show(next);
  });
  show(items.find((li) => li.dataset.stage === sample.dataset.stage) || items[0]);
}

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
