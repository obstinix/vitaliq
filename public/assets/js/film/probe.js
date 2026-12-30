/* Worker: names what would draw WebGL here, or '' if it cannot tell. See software() in film.js. */
let name = '';
try {
  const gl = new OffscreenCanvas(1, 1).getContext('webgl2'), info = gl.getExtension('WEBGL_debug_renderer_info');
  name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
} catch { /* the page finds out for itself when it makes the real context */ }
postMessage(name);
