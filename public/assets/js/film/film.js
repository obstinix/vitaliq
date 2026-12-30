/*
 * Homepage only. Pins the chapters over the 3D set and plays them with the
 * scroll position. The page is complete without it: if WebGL 2 is missing or
 * the scene fails, <html> gets "flat" and the chapters read as sections.
 */
import { CHAPTERS } from './story.js';
import { tabs, logo } from '../bar.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, film = $('[data-film]'), set = $('[data-set]'), host = $('[data-canvas]'), grab = $('[data-grab]');
const chapters = $$('[data-ch]'), rail = $$('[data-rail] a'), late = $('[data-late]'), last = CHAPTERS.length - 1;
const calm = matchMedia('(prefers-reduced-motion: reduce)'), mouseOnly = matchMedia('(hover: hover) and (pointer: fine)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const px = (n) => `${n.toFixed(1)}px`;
const isFlat = () => root.classList.contains('flat');
const { gsap, ScrollTrigger } = window;

/* ------------------------------------------------------------ position */
let scene = null, t = 0, goal = 0, speed = 0, lastY = scrollY, inView = true, shown = -1, held = null, slow = 0, frames = 0, lost = 0, used = 0;
const mouse = { x: innerWidth / 2, y: innerHeight / 2 }, glow = { ...mouse }, lens = { ...mouse };
const top = () => film.getBoundingClientRect().top + scrollY;
const length = () => Math.max(1, film.offsetHeight - innerHeight);

function jump(id, behavior = calm.matches ? 'instant' : 'smooth') {
  const i = CHAPTERS.findIndex((c) => c.id === id);
  if (i < 0) return false;
  if (isFlat()) document.getElementById(id).scrollIntoView();
  else scrollTo({ top: top() + i / last * length(), behavior });
  return true;
}
const inFilm = () => !isFlat() && scrollY < top() + length() + innerHeight * 0.4;

document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href*="#"]');
  if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const id = a.dataset.chapter && inFilm() ? a.dataset.chapter : a.pathname === location.pathname ? a.hash.slice(1) : '';
  if (!id || !jump(id)) return;
  e.preventDefault();
  if (a.matches('.skip-link')) $('#begin a').focus({ preventScroll: true });
});
// A chapter that takes the keyboard's focus is brought into view.
set.addEventListener('focusin', (e) => {
  const c = e.target.closest('[data-ch]');
  if (c && !isFlat() && CHAPTERS[Math.round(goal)].id !== c.id) jump(c.id, 'instant');
});

/* --------------------------------------------------------------- paint */
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const palette = CHAPTERS.map((c) => ({ back: rgb(c.back), halo: rgb(c.halo), rim: rgb(c.rim) }));
const written = new Map(); // only touch the page when a value has changed
const put = (el, name, value) => { const key = `${name}${el.dataset?.ch ?? ''}${el.id || el.className || ''}`; if (written.get(key) === value) return; written.set(key, value); el.style.setProperty(name, value); };
const lit = [$('[data-bar] .logo'), $('[data-tabs]'), $('.bar__end'), $('#site-menu'), film]; // each turns to its daylight colours in its own time

/** Where the tube stands across the picture at t; close enough to the camera's own curve for the header. */
const side = (at) => { const i = Math.min(last - 1, Math.floor(at)), k = at - i, a = CHAPTERS[i].cam.side, b = CHAPTERS[i + 1].cam.side; return a + (b - a) * k * k * (3 - 2 * k); };
function paintColours() {
  const i = Math.min(last - 1, Math.floor(t)), k = i === 5 ? smooth(0.3, 0.75, t - i) : smooth(0.12, 0.88, t - i);
  for (const n of ['back', 'halo', 'rim']) {
    const a = palette[i][n], b = palette[i + 1][n];
    put(root, `--${n}`, `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * k)).join(' ')})`);
  }
  // Daylight reaches each thing as the doors pass it, on both sides of the tube.
  const open = smooth(5.2, 5.72, t), centre = innerWidth * (innerWidth < 760 ? 0.5 : 0.5 + side(t) / 2), reach = open * 1.9 * innerWidth / 2;
  lit.forEach((el, n) => {
    const x = innerWidth * [0.08, 0.5, 0.94, 0.84, 0.2][n];
    el.classList.toggle('day', t >= 5.72 || (open > 0 && Math.abs(x - centre) < reach));
  });
}
function paintChapters() { // on a phone the words sit at the foot of the screen, so they travel less
  chapters.forEach((c, n) => {
    const d = t - n, end = (n === 0 && d < 0) || (n === last && d > 0), a = end ? 1 : 1 - smooth(0.2, 0.36, Math.abs(d));
    c.classList.toggle('is-on', a > 0.01);
    if (a <= 0.01) { put(c, '--a', '0'); return; }
    put(c, '--a', a.toFixed(3));
    put(c, '--y', calm.matches ? '0px' : px(-Math.sign(d) * (1 - a) * (innerWidth < 760 ? 14 : 46)));
    put(c, '--blur', a > 0.985 || calm.matches ? '0px' : px((1 - a) * 9));
  });
  const at = Math.round(t);
  if (at === shown) return;
  shown = at;
  rail.forEach((a, n) => (n === at ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')));
  if (scrollY < top() + length() + innerHeight * 0.5) tabs?.show({ submitted: 'submitted', assigned: 'submitted', available: 'submitted', collected: 'testing', testing: 'testing', recorded: 'recorded', map: 'map' }[CHAPTERS[at].id]);
  if (late) { late.classList.toggle('is-in', at >= last); late.inert = at < last; }
  const { side } = CHAPTERS[at].cam;
  grab.style.setProperty('left', `${innerWidth < 760 ? 50 : 50 + side * 50}%`);
  grab.hidden = CHAPTERS[at].id === 'map';
}
function paintCursor(dt) {
  if (!mouseOnly || calm.matches) return;
  const g = 1 - Math.exp(-dt * 5), q = 1 - Math.exp(-dt * 22);
  glow.x += (mouse.x - glow.x) * g; glow.y += (mouse.y - glow.y) * g; lens.x += (mouse.x - lens.x) * q; lens.y += (mouse.y - lens.y) * q;
  put(glowEl, 'transform', `translate3d(${px(glow.x)},${px(glow.y)},0)`); put(lensEl, 'transform', `translate3d(${px(lens.x)},${px(lens.y)},0)`);
}

/* ---------------------------------------------------------------- loop */
function frame(_, delta) {
  if (document.hidden) return;
  const dt = Math.min(delta, 50) / 1000, dy = scrollY - lastY; lastY = scrollY;
  speed += (dy / Math.max(dt, 0.004) - speed) * Math.min(1, dt * 8);
  t = calm.matches ? Math.round(goal) : Math.abs(goal - t) < 0.0004 ? goal : t + (goal - t) * (1 - Math.exp(-dt * 5.5)); // weight, like a camera on a dolly
  paintCursor(dt);
  if (!isFlat()) { paintColours(); paintChapters(); logo?.set(t / last, calm.matches ? 0 : clamp(speed * 0.012, -20, 20)); }
  if (!scene || !inView) return;
  const m = scene.motion;
  if (!held) {
    m.target[0] = calm.matches ? 0 : (mouse.x / innerWidth - 0.5) * 0.12; m.target[1] = calm.matches ? 0 : clamp(speed * -0.00004, -0.1, 0.1);
    scene.pointer[0] = calm.matches ? 0 : mouse.x / innerWidth * 2 - 1; scene.pointer[1] = calm.matches ? 0 : mouse.y / innerHeight * 2 - 1;
  }
  scene.update(dt, t, { still: calm.matches });
  // Keep it smooth: give up pixels before frames. Only judged while someone is using the page,
  // because browsers slow a covered or idle window down on purpose.
  if (dy) used = 500; // milliseconds
  if (used <= 0) return;
  used -= delta;
  if (++frames <= 20) return;
  slow += (Math.min(delta, 120) - slow) * 0.06; // capped, because one hitch says nothing about the graphics card
  if (frames > 80 && slow > 20 && scene.ratio > 0.75) { scene.setQuality(Math.max(0.75, scene.ratio * 0.82)); frames = 0; slow = 0; }
  else if (frames > 80 && slow > 70) flatten(new Error('this device draws it too slowly'));
}

/* ------------------------------------------------------------- pointer */
const glowEl = $('[data-glow]'), lensEl = $('[data-lens]');
addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' && !held) return;
  mouse.x = e.clientX; mouse.y = e.clientY; used = 500;
  if (mouseOnly && !calm.matches) {
    root.classList.add('has-cursor');
    lensEl.classList.toggle('is-link', !!e.target.closest?.('a, button, select, summary'));
    lensEl.classList.toggle('is-grab', e.target === grab);
  }
  if (!held || !scene || e.pointerId !== held.id) return;
  const m = scene.motion, reach = scene.scale * 7, lean = held.lean + (e.clientX - held.x) / reach;
  m.target[0] = lean; m.target[1] = held.tip + (e.clientY - held.y) / reach * 0.5;
  m.spinTarget = held.spin + Math.sign(lean) * Math.max(0, Math.abs(lean) - 0.24) * 3.2; // past its limit it rolls instead
}, { passive: true });
document.addEventListener('pointerleave', () => root.classList.remove('has-cursor'));
grab.addEventListener('pointerdown', (e) => {
  if (!scene || e.button) return;
  const m = scene.motion;
  held = { id: e.pointerId, x: e.clientX, y: e.clientY, lean: m.lean[0], tip: m.lean[1], spin: m.spin };
  grab.setPointerCapture(e.pointerId); m.setMode('drag');
});
for (const n of ['pointerup', 'pointercancel']) grab.addEventListener(n, () => {
  if (!held) return;
  held = null; scene?.motion.setMode('release');
  setTimeout(() => { if (!held) scene?.motion.setMode('pointer'); }, 1400);
});
// The two main buttons at the end lean slightly towards the pointer.
if (mouseOnly) $$('[data-magnet]').forEach((b) => {
  b.addEventListener('pointermove', (e) => {
    if (calm.matches) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty('translate', `${px((e.clientX - r.left - r.width / 2) * 0.16)} ${px((e.clientY - r.top - r.height / 2) * 0.22)}`);
  });
  b.addEventListener('pointerleave', () => b.style.removeProperty('translate'));
});

/* --------------------------------------------------------------- start */
function flatten(error) {
  if (error) console.info('The film is shown as sections:', error.message);
  const here = CHAPTERS[Math.round(goal)].id, inside = inFilm();
  scene?.dispose(); scene = null; root.classList.add('flat');
  chapters.forEach((c) => c.classList.add('is-on'));
  for (const el of lit) el.classList.add('day');
  if (late) { late.classList.add('is-in'); late.inert = false; }
  if (inside && goal > 0.5) document.getElementById(here).scrollIntoView();
  ScrollTrigger?.refresh();
}
/** True when WebGL is drawn by the processor: possible, but far too slow for this scene. */
async function software() {
  const name = await new Promise((tell) => { // asked in a worker, because the first answer can take half a second
    if (!window.Worker || !window.OffscreenCanvas) { tell(''); return; }
    const probe = new Worker(new URL('./probe.js', import.meta.url)), done = (answer) => { probe.terminate(); tell(answer); };
    probe.onmessage = (e) => done(e.data); probe.onerror = () => done(''); setTimeout(done, 4000, '');
  });
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
}
async function light() {
  if (await software()) throw new Error('there is no graphics card to draw it with');
  const trial = document.createElement('canvas').getContext('webgl2'); // before downloading a library that needs it
  if (!trial) throw new Error('WebGL 2 is not available');
  trial.getExtension('WEBGL_lose_context')?.loseContext();
  const { FilmScene } = await import('./scene.js');
  const tiles = JSON.parse($('#film-tiles').textContent);
  const made = await FilmScene.create(host, { phone: innerWidth < 760 || !mouseOnly, tiles });
  if (isFlat()) { made.dispose(); return; }
  made.canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault(); if (scene !== made) return;
    scene = null; host.classList.remove('is-live'); made.dispose();
    if (++lost > 2) flatten(new Error('the graphics context was lost')); else setTimeout(() => light().catch(flatten), 1200);
  });
  host.append(made.canvas); made.update(0.016, t, { still: calm.matches });
  scene = made; frames = 0; slow = 0; host.classList.add('is-live');
}
function start() {
  if (isFlat() || !gsap || !ScrollTrigger) { flatten(); return; }
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.create({ trigger: film, start: 'top top', end: 'bottom bottom', onUpdate: (s) => { goal = s.progress * last; }, onRefresh: (s) => { goal = s.progress * last; } });
  if (late) late.inert = true;
  if (location.hash && CHAPTERS.some((c) => `#${c.id}` === location.hash)) requestAnimationFrame(() => jump(location.hash.slice(1), 'instant'));
  t = goal; gsap.ticker.lagSmoothing(0); gsap.ticker.add(frame);
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; }).observe(set);
  new ResizeObserver(() => { scene?.resize(); shown = -1; }).observe(host);
  const soon = () => (window.requestIdleCallback ? requestIdleCallback(go, { timeout: 1200 }) : setTimeout(go, 150));
  const go = () => light().catch(flatten);
  if (document.readyState === 'complete') soon(); else addEventListener('load', soon, { once: true });
  addEventListener('pagehide', () => { scene?.dispose(); scene = null; host.classList.remove('is-live'); });
  addEventListener('pageshow', (e) => { if (e.persisted && !scene && !isFlat()) go(); });
}
window.filmState = () => ({ t, goal, ready: !!scene, ratio: scene?.ratio ?? 0 });
start();
