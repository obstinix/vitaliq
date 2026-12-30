/*
 * Starts the showcase page. The application's app.js is not used, because it
 * talks to a server: notifications, forms and the offline worker.
 */
import { initDrawer } from './drawer.js';
import './bar.js';

document.documentElement.classList.add('motion-started');
document.querySelectorAll('[data-drawer]').forEach((panel) => initDrawer(panel));

/* The tour scrolls sideways by itself; with scripts, the four names lead to its screens. */
const strip = document.querySelector('[data-tour]'), stops = document.querySelector('[data-tour-stops]');
if (strip && stops) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const screens = [...strip.children], buttons = [...stops.children];
  const left = (el) => el.offsetLeft - screens[0].offsetLeft;
  stops.hidden = false;
  buttons.forEach((button, i) => button.addEventListener('click', () => strip.scrollTo({ left: left(screens[i]), behavior: calm.matches ? 'instant' : 'smooth' })));
  const mark = () => {
    const end = strip.scrollLeft >= strip.scrollWidth - strip.clientWidth - 2;
    const at = end ? screens.length - 1 : screens.reduce((best, el, i) => (Math.abs(left(el) - strip.scrollLeft) < Math.abs(left(screens[best]) - strip.scrollLeft) ? i : best), 0);
    buttons.forEach((button, i) => (i === at ? button.setAttribute('aria-current', 'true') : button.removeAttribute('aria-current')));
  };
  strip.addEventListener('scroll', mark, { passive: true });
  new ResizeObserver(mark).observe(strip);
}
