/*
 * Loaded synchronously in <head> on public pages only, so the first paint is
 * already the right one.
 *  - "js": scripts run, so the homepage's film can be pinned.
 *  - "flat": no WebGL 2, so the film's chapters stay ordinary sections.
 *  - "motion-ok": reveal animations may start from hidden. Nothing is hidden
 *    with reduced motion, and a failsafe reveals everything if the animation
 *    library does not start within 2.5 seconds.
 */
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  if (!('WebGL2RenderingContext' in window)) root.classList.add('flat');
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }
  root.classList.add('motion-ok');
  window.setTimeout(function () {
    if (!root.classList.contains('motion-started')) {
      root.classList.remove('motion-ok');
    }
  }, 2500);
})();
