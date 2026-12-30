/*
 * The menu drawer, shared by the public site and the signed-in app.
 *
 * Without JavaScript the Menu button is a link to the drawer's id and the
 * stylesheet shows the drawer with :target. With it, the drawer grows out of
 * the button that opened it, and behaves as a modal dialog until it closes.
 */
const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([type="hidden"]):not([disabled]), select:not([disabled]), [tabindex="0"]';

export function initDrawer(panel) {
  const opener = document.querySelector(`[data-drawer-open][href="#${panel.id}"]`);
  const closer = panel.querySelector('[data-drawer-close]');
  if (!opener || !closer) return null;
  const root = document.documentElement;
  // The site's drawer opens at every width; the app's becomes a sidebar.
  const desktop = window.matchMedia(panel.dataset.drawerDesktop || 'not all');
  const scrim = document.createElement('div');
  scrim.className = 'drawer-scrim';
  panel.before(scrim);

  let isOpen = false;
  let motion = null;
  let silenced = [];

  [opener, closer].forEach((el) => {
    el.setAttribute('role', 'button');
    el.addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); el.click(); } });
  });
  opener.setAttribute('aria-expanded', 'false');
  opener.setAttribute('aria-controls', panel.id);
  opener.setAttribute('aria-haspopup', 'dialog');

  /** The opener's exact rectangle, as a clip of the panel. The close button is laid over the same place. */
  function buttonClip() {
    const b = opener.getBoundingClientRect(), p = panel.getBoundingClientRect(), edge = (n) => `${n.toFixed(1)}px`;
    if (panel.classList.contains('drawer--site')) {
      const at = { left: b.left - p.left - panel.clientLeft, top: b.top - p.top - panel.clientTop, width: b.width, height: b.height };
      for (const [k, v] of Object.entries(at)) closer.style.setProperty(k, edge(v));
    }
    return `inset(${edge(b.top - p.top)} ${edge(p.right - b.right)} ${edge(p.bottom - b.bottom)} ${edge(b.left - p.left)} round ${getComputedStyle(opener).borderTopLeftRadius})`;
  }

  function animate() {
    if (motion) { motion.reverse(); return; } // opened and closed mid-way: turn round from here
    const frames = calm.matches ? [{ opacity: 0 }, { opacity: 1 }]
      : [{ clipPath: buttonClip() }, { clipPath: `inset(0px 0px 0px 0px round ${getComputedStyle(panel).borderTopLeftRadius})` }];
    motion = panel.animate(frames, {
      duration: calm.matches ? 120 : 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both', direction: isOpen ? 'normal' : 'reverse',
    });
    motion.onfinish = () => {
      if (!isOpen) panel.classList.remove('is-open');
      motion.cancel(); motion = null;
    };
  }

  /** Everything outside the drawer stops responding, however deep the drawer sits. */
  function silence(on) {
    if (!on) { silenced.forEach((el) => { el.inert = false; }); silenced = []; return; }
    for (let node = panel; node !== document.body; node = node.parentElement) {
      [...node.parentElement.children].forEach((el) => {
        if (el === node || el === scrim || el.inert || el.tagName === 'SCRIPT') return;
        el.inert = true; silenced.push(el);
      });
    }
  }

  function open() {
    if (isOpen || desktop.matches) return;
    isOpen = true;
    root.style.setProperty('--scrollbar', `${window.innerWidth - root.clientWidth}px`);
    panel.classList.add('is-open');
    animate();
    root.classList.add('has-drawer');
    panel.classList.add('is-in');
    scrim.classList.add('is-open');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    opener.setAttribute('aria-expanded', 'true');
    silence(true);
    closer.focus({ preventScroll: true });
  }

  function close({ instant = false, restore = true } = {}) {
    if (!isOpen) return;
    isOpen = false;
    silence(false);
    root.classList.remove('has-drawer');
    panel.classList.remove('is-in');
    scrim.classList.remove('is-open');
    panel.removeAttribute('role');
    panel.removeAttribute('aria-modal');
    opener.setAttribute('aria-expanded', 'false');
    if (instant) { motion?.cancel(); motion = null; panel.classList.remove('is-open'); } else animate();
    if (restore) opener.focus({ preventScroll: true });
  }

  opener.addEventListener('click', (e) => { e.preventDefault(); open(); });
  closer.addEventListener('click', (e) => { e.preventDefault(); close(); });
  scrim.addEventListener('click', () => close());
  panel.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (link && link !== closer && !e.ctrlKey && !e.metaKey && !e.shiftKey) close({ instant: true, restore: false });
  });
  document.addEventListener('keydown', (e) => {
    if (!isOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    const stops = [...panel.querySelectorAll(FOCUSABLE)].filter((el) => el.getClientRects().length);
    const first = stops[0], last = stops[stops.length - 1], at = document.activeElement;
    if (e.shiftKey && (at === first || !panel.contains(at))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (at === last || !panel.contains(at))) { e.preventDefault(); first.focus(); }
  });
  desktop.addEventListener('change', () => { if (desktop.matches) close({ instant: true, restore: false }); });
  window.addEventListener('pageshow', (e) => { if (e.persisted) close({ instant: true, restore: false }); });
  return { open, close };
}
