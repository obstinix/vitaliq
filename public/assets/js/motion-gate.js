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
