/*
 * The floating bar on public pages: the lens that slides along the tabs, the
 * liquid in the logo, and the liquid that rises in the main buttons.
 */
const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

/* ----------------------------------------------------------------- tabs */
export function initTabs(nav) {
  const lens = nav.querySelector('.tabs__lens');
  const links = [...nav.querySelectorAll('a')];
  let current = null;
  const rest = (a) => {
    lens.style.setProperty('--o', a ? 1 : 0);
    if (!a) return;
    lens.style.setProperty('--x', `${a.offsetLeft}px`);
    lens.style.setProperty('--w', `${a.offsetWidth}px`);
  };
  links.forEach((a) => {
    a.addEventListener('pointerenter', () => rest(a));
    a.addEventListener('focus', () => rest(a));
  });
  nav.addEventListener('pointerleave', () => rest(current));
  nav.addEventListener('focusout', () => rest(current));
  window.addEventListener('resize', () => rest(current));
  return {
    /** Marks the tab for this chapter, or none. */
    show(chapter) {
      const next = links.find((a) => a.dataset.chapter === chapter) || null;
      if (next === current) return;
      current = next;
      links.forEach((a) => (a === current ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
      rest(current);
    },
  };
}

/* ----------------------------------------------------------------- logo */
// The tube and its liquid are two damped springs. The surface is drawn level
// with the page whatever the tube's lean, and overshoots when either moves.
const HALF = 3.6, FLOOR = 6.6, LEAN = 19.5;
function surface(level, angle) {
  if (level > FLOOR) { // only the round end holds liquid
    const y = Math.min(level, FLOOR + HALF - 0.05), w = Math.sqrt(HALF * HALF - (y - FLOOR) ** 2);
    return `M${-w.toFixed(2)} ${y.toFixed(2)}H${w.toFixed(2)}A${HALF} ${HALF} 0 0 1 ${-w.toFixed(2)} ${y.toFixed(2)}Z`;
  }
  const rise = HALF * Math.tan(angle * Math.PI / 180), at = (y) => Math.max(-10.6, Math.min(FLOOR, y)).toFixed(2);
  return `M${-HALF} ${at(level - rise)}L${HALF} ${at(level + rise)}V${FLOOR}A${HALF} ${HALF} 0 0 1 ${-HALF} ${FLOOR}Z`;
}

export function initLogo(logo) {
  const tube = logo.querySelector('.logo__tube'), liquid = logo.querySelector('.logo__liquid'), stem = logo.querySelector('.logo__stem');
  const { x, y } = tube.dataset;
  liquid.dataset.rest = liquid.getAttribute('d'); // the drawing itself, for the tube's printed label
  const full = (share) => 9.4 - 16 * share; // 0 is nearly empty, 1 nearly to the rim
  let share = 0.55, push = 0, last = 0, running = false;
  const level = { at: 10, v: 0 }, lean = { at: LEAN, v: 0 }, slosh = { at: 0, v: 0 };
  const held = () => logo.matches(':hover, :focus-visible');
  const spring = (s, goal, k, d, dt) => { s.v += ((goal - s.at) * k - s.v * d) * dt; s.at += s.v * dt; };

  function draw() {
    tube.setAttribute('transform', `translate(${x} ${y}) rotate(${-lean.at.toFixed(2)})`);
    stem.setAttribute('transform', `rotate(${((LEAN - lean.at) * 0.7).toFixed(2)} 20.4 26.4)`);
    liquid.setAttribute('d', surface(level.at, lean.at + slosh.at));
  }
  function tick(now) {
    const dt = Math.min(0.033, (now - last) / 1000 || 0.016); last = now;
    const goal = held() ? 6 : LEAN, before = lean.v;
    for (let i = 0; i < 2; i++) { // two half steps keep the springs steady at 30 frames a second
      spring(lean, goal, 90, 9, dt / 2);
      slosh.v += (lean.v - before) * -0.9;
      spring(slosh, push, 130, 5.5, dt / 2);
      spring(level, full(share), 40, 9, dt / 2);
    }
    draw();
    const moving = Math.abs(lean.at - goal) + Math.abs(slosh.at - push) + Math.abs(level.at - full(share)) + (Math.abs(lean.v) + Math.abs(slosh.v) + Math.abs(level.v)) * 0.1;
    if (moving > 0.02) requestAnimationFrame(tick); else running = false;
  }
  const wake = () => {
    if (calm.matches) { level.at = full(share); lean.at = LEAN; slosh.at = 0; draw(); return; }
    if (running) return;
    running = true; last = performance.now(); requestAnimationFrame(tick);
  };
  ['pointerenter', 'pointerleave', 'focus', 'blur'].forEach((n) => logo.addEventListener(n, wake));
  draw(); window.setTimeout(wake, calm.matches ? 0 : 500); // after the stem has drawn itself
  return {
    /** How full (0 to 1) and how hard the page is pushing the liquid (degrees). */
    set(nextShare, nextPush = 0) {
      if (Math.abs(nextShare - share) < 0.002 && Math.abs(nextPush - push) < 0.4) return;
      share = nextShare; push = nextPush; wake();
    },
  };
}

/* -------------------------------------------------------------- buttons */
// Amber rises from the side the pointer came in; the stylesheet does the rest.
export function initButtons() {
  document.addEventListener('pointerover', (e) => {
    const button = e.target.closest?.('.btn--primary');
    if (!button || button.contains(e.relatedTarget)) return;
    button.style.setProperty('--mx', `${(e.clientX - button.getBoundingClientRect().left).toFixed(0)}px`);
  }, { passive: true });
}

/* ----------------------------------------------------------------- tone */
// Below the film, and on every other page, the bar takes the tone of the
// section beneath it, and the tabs follow the four environments.
const SECTIONS = { care: 'submitted', labs: 'testing', intelligence: 'map', control: 'recorded' };
function initTone(bar, show) {
  const parts = [...bar.children], dark = [...document.querySelectorAll('[data-tone]')], film = document.querySelector('[data-film]');
  const places = Object.keys(SECTIONS).map((id) => document.getElementById(id)).filter(Boolean);
  let queued = false;
  const over = (el, y) => { const r = el.getBoundingClientRect(); return r.top <= y && r.bottom > y; };
  function read() {
    queued = false;
    const y = bar.offsetHeight / 2;
    const past = !film || document.documentElement.classList.contains('flat') || film.getBoundingClientRect().bottom < y;
    bar.classList.toggle('is-past', past);
    if (!past) { parts.forEach((p) => p.classList.remove('is-night')); return; }
    const below = dark.find((el) => over(el, y));
    parts.forEach((p) => p.classList.toggle('is-night', !!below));
    if (below) bar.style.setProperty('--veil', below.dataset.tone); else bar.style.removeProperty('--veil');
    show?.(SECTIONS[places.find((el) => over(el, window.innerHeight * 0.4))?.id]);
  }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(read); } };
  window.addEventListener('scroll', ask, { passive: true }); window.addEventListener('resize', ask); read();
}

const nav = document.querySelector('[data-tabs]');
const mark = document.querySelector('[data-bar] .logo');
export const tabs = nav ? initTabs(nav) : null;
export const logo = mark ? initLogo(mark) : null;
if (nav) initButtons();
const bar = document.querySelector('[data-bar]');
if (bar) initTone(bar, tabs?.show);
