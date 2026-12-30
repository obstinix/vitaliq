/*
 * The sample's film: one tube, relit and handled chapter by chapter. Everything
 * is a function of the position t, so scrolling back undoes it exactly.
 */
import * as T from '../../vendor/three-film-0.185.1.min.js';
import * as glsl from './shaders.js';
import { DOOR_SPAN } from './shaders.js';
import { LABEL, drawLabel } from './label.js';
import { TubeMotion } from './physics.js';
import { CHAPTERS } from './story.js';

const CAP_Y = 7.15, NECK_Y = 8.32, TABLE_Y = -0.56, FLOOR_Y = -1.42, TABLE_R = 2.55, LEVEL = 5.42, FOV = 18, STEP = 6.3, HOME = 'MH';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const breathe = () => new Promise((r) => setTimeout(r, 16)); // let the page answer between heavy steps
const DAY_STAND = new T.Color(0xcdd3ca), NIGHT_STAND = new T.Color(0x0b1211), WHITE = new T.Color(1, 1, 1);

/**
 * A turned solid from [radius, y] points; `shape(point, angle)` may cut detail
 * into it. The detail repeats every `period` segments, so only one period is
 * worked out and the rest are turned copies of it.
 */
function turned(points, segments, shape = (p) => p, period = 1) {
  const rows = points.length, across = segments + 1, pos = new Float32Array(rows * across * 3), nor = new Float32Array(rows * across * 3), idx = [], u = new T.Vector3(), v = new T.Vector3(), e = 1e-3;
  const at = (i, a) => { const [r, y] = shape(points[i], a); return new T.Vector3(r * Math.sin(a), y, r * Math.cos(a)); };
  for (let i = 0; i < rows; i++) for (let own = 0; own < period; own++) {
    const a = own / segments * Math.PI * 2, p = at(i, a); u.subVectors(at(i, a + e), at(i, a - e));
    if (u.lengthSq() < 1e-12) u.set(Math.cos(a), 0, -Math.sin(a));
    v.subVectors(at(Math.min(i + 1, rows - 1), a), at(Math.max(i - 1, 0), a)); u.cross(v).normalize();
    for (let j = own; j <= segments; j += period) {
      const k = (i * across + j) * 3, turn = (j - own) / segments * Math.PI * 2, s = Math.sin(turn), c = Math.cos(turn);
      pos[k] = p.x * c + p.z * s; pos[k + 1] = p.y; pos[k + 2] = p.z * c - p.x * s; nor[k] = u.x * c + u.z * s; nor[k + 1] = u.y; nor[k + 2] = u.z * c - u.x * s;
    }
  }
  for (let i = 0; i < rows - 1; i++) for (let j = 0; j < segments; j++) { const k = i * across + j, n = k + across; idx.push(k, k + 1, n, k + 1, n + 1, n); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}
function outline(corners) {
  const out = [];
  corners.forEach(([r, y, bevel = 0], i) => {
    const a = corners[i - 1], b = corners[i + 1]; if (!bevel || !a || !b) { out.push([r, y]); return; }
    const da = Math.hypot(a[0] - r, a[1] - y), db = Math.hypot(b[0] - r, b[1] - y);
    const p = [r + (a[0] - r) / da * bevel, y + (a[1] - y) / da * bevel], q = [r + (b[0] - r) / db * bevel, y + (b[1] - y) / db * bevel];
    for (let k = 0; k <= 7; k++) { const t = k / 7, s = 1 - t; out.push([s * s * p[0] + 2 * s * t * r + t * t * q[0], s * s * p[1] + 2 * s * t * y + t * t * q[1]]); }
  });
  const fine = [out[0]];
  for (let i = 1; i < out.length; i++) { const [r0, y0] = out[i - 1], [r1, y1] = out[i], n = Math.max(1, Math.ceil(Math.hypot(r1 - r0, y1 - y0) / 0.09)); for (let k = 1; k <= n; k++) fine.push([r0 + (r1 - r0) * k / n, y0 + (y1 - y0) * k / n]); }
  return fine;
}
const capGeometry = (segments) => turned(outline([
  [0, CAP_Y - 0.24], [0.80, CAP_Y - 0.24, 0.05], [0.86, CAP_Y - 0.02], [1.02, CAP_Y - 0.02], [1.235, CAP_Y - 0.02, 0.05], [1.235, CAP_Y + 0.24, 0.05], [1.185, CAP_Y + 0.30, 0.03],
  [1.165, CAP_Y + 1.86, 0.04], [1.125, CAP_Y + 1.92, 0.03], [1.105, CAP_Y + 2.26, 0.13], [0.62, CAP_Y + 2.26, 0.05], [0.58, CAP_Y + 2.12, 0.03], [0, CAP_Y + 2.12],
]), segments, ([r, y], a) => {
  const band = smooth(CAP_Y + 0.33, CAP_Y + 0.50, y) * (1 - smooth(CAP_Y + 1.62, CAP_Y + 1.80, y)), c = Math.cos(a * 44);
  return [r + band * 0.022 * (Math.sign(c) * Math.abs(c) ** 0.6 - 0.2) * (r > 1 ? 1 : 0), y];
}, segments / 44); // 44 ridges
const standGeometry = (segments, socketed = true) => {
  const socket = []; for (let k = 0; k <= 16; k++) { const a = k / 16 * Math.acos(-TABLE_Y / 1.045 + 0.05); socket.unshift([1.045 * Math.sin(a), -1.045 * Math.cos(a)]); }
  const foot = [[TABLE_R - 0.14, FLOOR_Y], [TABLE_R - 0.04, FLOOR_Y + 0.06, 0.03], [TABLE_R, TABLE_Y, 0.13]];
  return socketed ? turned([...outline([...foot, [socket[0][0] + 0.07, TABLE_Y, 0.05], socket[0]]), ...socket.slice(1)], segments) : turned(outline([...foot, [0, TABLE_Y]]), segments);
};
/** The raised thread on the neck that the cap turns on. */
function threadGeometry(segments = 220) {
  const pos = [], idx = [], profile = [[0.985, -0.10], [1.065, -0.025], [1.065, 0.025], [0.985, 0.10]];
  for (let i = 0; i <= segments; i++) {
    const k = i / segments, a = k * Math.PI * 2 * 2.2, y = CAP_Y + 0.30 + k * 0.80, fade = Math.min(1, k * 14, (1 - k) * 14);
    for (const [r, dy] of profile) pos.push(Math.sin(a) * mix(0.985, r, fade), y + dy * fade, Math.cos(a) * mix(0.985, r, fade));
    if (i < segments) for (let p = 0; p < 3; p++) { const n = i * 4 + p; idx.push(n, n + 4, n + 1, n + 1, n + 4, n + 5); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** A curve through the chapters' values with no kink at a chapter: it slows there, but does not stop dead. */
function through(a, b, c, d, k) { const m0 = (c - a) * 0.28, m1 = (d - b) * 0.28, k2 = k * k, k3 = k2 * k; return (2 * k3 - 3 * k2 + 1) * b + (k3 - 2 * k2 + k) * m0 + (3 * k2 - 2 * k3) * c + (k3 - k2) * m1; }

/** How far the studio doors stand open at t: shut until 5.2, wide by 5.72. */
export const doors = (t) => smooth(5.2, 5.72, t);

/** An out-of-focus tube for the laboratory behind: drawn soft, so no depth-of-field pass is needed. */
function blurredTube(hue) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 384; const g = c.getContext('2d'); g.filter = 'blur(7px)';
  g.fillStyle = 'rgba(150,240,240,.26)'; g.beginPath(); g.roundRect(44, 90, 40, 250, 20); g.fill();
  g.fillStyle = 'rgba(230,150,50,.75)'; g.beginPath(); g.roundRect(48, 190, 32, 146, 16); g.fill();
  g.fillStyle = hue; g.beginPath(); g.roundRect(38, 44, 52, 62, 9); g.fill();
  g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(50, 100, 5, 210); return new T.CanvasTexture(c);
}

export class FilmScene {
  static async create(host, options = {}) {
    const label = await drawLabel(); await breathe();
    const film = new FilmScene(host, options); await breathe();
    await film.#studio(); await breathe();
    film.#sample(label); await breathe();
    film.#set(); film.#map(); film.#post(); film.resize(); await breathe();
    await film.renderer.compileAsync(film.scene, film.camera); await film.#prepare([film.quad.material], [film.bloom.materialHighPassFilter, ...film.bloom.separableBlurMaterials, film.bloom.compositeMaterial, film.bloom.blendMaterial]);
    // Draw one frame of each kind of shot now, small and unseen, so nothing is prepared mid-scroll.
    const ratio = film.ratio; film.setQuality(0.25);
    for (const t of [0, 2.4, 3, 4.1, 5, 5.3, 7]) { film.update(0, t, { still: true }); await breathe(); }
    film.setQuality(ratio);
    return film;
  }

  constructor(host, { phone = false, tiles = [] } = {}) {
    this.host = host; this.phone = phone; this.tiles = tiles;
    const r = this.renderer = new T.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' });
    r.toneMapping = T.NoToneMapping; r.outputColorSpace = T.LinearSRGBColorSpace; r.autoClear = false; r.debug.checkShaderErrors = false; r.setClearColor(0x000000, 0);
    this.canvas = r.domElement; this.canvas.setAttribute('aria-hidden', 'true');
    this.maxRatio = Math.min(devicePixelRatio || 1, phone ? 1.5 : 1.75); this.ratio = this.maxRatio;
    this.motion = new TubeMotion(); this.time = 0; this.pointer = [0, 0]; this.swing = 0; this.last = -1;
    // Chapter colours in linear light, blended as light rather than as CSS.
    this.marks = CHAPTERS.map((c) => ({ ...c, back: new T.Color(c.back), halo: new T.Color(c.halo), rim: new T.Color(c.rim) }));
    this.look = { back: new T.Color(), halo: new T.Color(), rim: new T.Color(), key: 0, field: 0, shaft: 0, rack: 0, cam: {} };
    // Reused every frame, so drawing allocates nothing.
    this.scratch = { axis: new T.Vector3(), up: new T.Vector3(), world: new T.Matrix4(), toTube: new T.Matrix4(), place: new T.Matrix4(), paint: new T.Color() };

    const val = (value) => ({ value }), L = this.look;
    this.u = {
      uBack: val(L.back), uHalo: val(L.halo), uRim: val(L.rim), uKeyCol: val(new T.Color(1, 1, 1)), uField: val(0), uDoor: val(0), uDoorW: val(0), uCursor: val(0), uShaft: val(0), uTime: val(0), uAspect: val(1), uCentre: val(new T.Vector2()),
      uEye: val(new T.Vector3()), uToWorld: val(new T.Matrix3()), uSpin: val(0), uLevel: val(-2), uSlope: val(new T.Vector2()), uRipple: val(0), uVortex: val(0), uPrint: val(0), uSwab: val(99), uScan: val(0), uScanA: val(0),
      uDrop: val(0), uPull: val(0), uFoam: val(0), uFilm: val(0), uDew: val(0),
      uGlow: val(1), uLabelLight: val(1), uSeal: val(1), uLabel: val(null), uLabelBox: val(new T.Vector4(LABEL.half, LABEL.y0, LABEL.y1, LABEL.corner)), uCapY: val(CAP_Y), uStopY: val(CAP_Y - 0.22), uTableY: val(TABLE_Y), uTableR: val(TABLE_R),
      uTable: val(new T.Color()), uBeam: val(new T.Color(0.25, 1.5, 1.45)), uLean: val(new T.Vector2()), uFull: val(0), uMap: val(0), uSize: val(1),
      uMirror: val(new T.Matrix4()), uReflection: val(null), uMirrorA: val(0),
    };
  }

  #shader(vertexShader, fragmentShader, extra = {}) { return new T.ShaderMaterial({ uniforms: this.u, vertexShader, fragmentShader, ...extra }); }

  /**
   * Compiles shaders without holding up the page; drawing with them first would
   * wait for each in turn. A shader belongs to a kind of geometry as well as a
   * material: full-screen passes have no normals, so they are asked for bare.
   */
  async #prepare(solid, bare) {
    const bench = new T.Scene(), square = new T.PlaneGeometry(2, 2), plain = new T.PlaneGeometry(2, 2); plain.deleteAttribute('normal');
    for (const m of solid) bench.add(new T.Mesh(square, m));
    for (const m of bare) if (m) bench.add(new T.Mesh(plain, m));
    await this.renderer.compileAsync(bench, this.camera); square.dispose(); plain.dispose();
  }

  /** Reflections for the cap and stands, baked once from the paper set, and the lamps. */
  async #studio() {
    const { renderer } = this, scene = this.scene = new T.Scene(); this.camera = new T.PerspectiveCamera(FOV, 1, 4, 420); this.eyeBelow = new T.PerspectiveCamera(FOV, 1, 4, 420); this.eyeBelow.layers.set(1);
    const day = Object.fromEntries(Object.entries({ uBack: new T.Color('#fafaf7'), uHalo: new T.Color(0, 0, 0), uRim: new T.Color('#d9e6dd'), uKeyCol: new T.Color(1, 1, 1), uField: 1, uCursor: 0, uDoor: 0 }).map(([k, value]) => [k, { value }]));
    const dome = new T.Mesh(new T.SphereGeometry(5, 48, 32), new T.ShaderMaterial({ uniforms: day, vertexShader: glsl.envVertex, fragmentShader: glsl.envFragment, side: T.BackSide, depthWrite: false }));
    const room = new T.Scene(); room.add(dome); const pmrem = new T.PMREMGenerator(renderer);
    // The generator makes its own two shaders when it is given a size. The library is pinned, so its inner names are safe to use; without them it only starts slower.
    pmrem._setSize?.(256); pmrem._allocateTargets?.().dispose(); await this.#prepare([dome.material, new T.MeshBasicMaterial({ side: T.BackSide, depthWrite: false, depthTest: false })], [pmrem._ggxMaterial]);
    this.env = pmrem.fromScene(room, 0, 0.1, 20); pmrem.dispose(); dome.geometry.dispose(); dome.material.dispose(); scene.environment = this.env.texture;
    const lamp = (colour, power, x, y, z) => { const l = new T.DirectionalLight(colour, power); l.position.set(x, y, z); l.layers.enable(1); scene.add(l); return l; };
    this.key = lamp(0xfffaf2, 1, -6, 9, 9); this.rimA = lamp(0xffffff, 0, -9, 5, -7); this.rimB = lamp(0xffffff, 0, 9, 4, -6);
  }

  /** Everything that stands on the floor is on layer 1 too, so the floor can mirror it. */
  #sample(label) {
    const { renderer, scene, u } = this, tex = new T.CanvasTexture(label);
    tex.colorSpace = T.SRGBColorSpace; tex.minFilter = T.LinearMipmapLinearFilter; tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); u.uLabel.value = tex;
    const profile = []; for (let k = 0; k <= 40; k++) { const a = k / 40 * Math.PI / 2; profile.push(new T.Vector2(Math.sin(a), -Math.cos(a))); } profile.push(new T.Vector2(1, NECK_Y));
    const glass = new T.Mesh(new T.LatheGeometry(profile, 160), this.#shader(glsl.tubeVertex, glsl.tubeFragment, { side: T.DoubleSide }));
    this.cap = new T.Mesh(capGeometry(this.phone ? 264 : 528), new T.MeshPhysicalMaterial({ color: 0x0f5b44, roughness: 0.42, clearcoat: 0.3, clearcoatRoughness: 0.25 }));
    // The neck is only seen while the cap is off.
    const clear = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.34, depthWrite: false, side: T.DoubleSide });
    const lip = new T.Mesh(new T.TorusGeometry(0.936, 0.066, 12, 120), clear); lip.rotation.x = Math.PI / 2; lip.position.y = NECK_Y;
    this.neck = new T.Group(); this.neck.add(lip, new T.Mesh(threadGeometry(), clear)); this.neckGlass = clear;
    this.shaft = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 16, 16), new T.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 0.5 }));
    this.cotton = new T.Mesh(new T.SphereGeometry(1, 32, 24), new T.MeshStandardMaterial({ color: 0xfaf8f2, roughness: 1 })); this.cotton.scale.set(0.19, 0.55, 0.19);
    this.tube = new T.Group(); this.tube.add(glass, this.cap, this.neck, this.shaft, this.cotton);
    this.stand = new T.Mesh(standGeometry(128), new T.MeshPhysicalMaterial({ color: 0xcdd3ca, roughness: 0.6 }));
    // Two checks: rings that close around the sample, one for each person.
    this.rings = [2.1, 5.9].map((y) => { const m = new T.Mesh(new T.TorusGeometry(1.72, 0.022, 10, 200), new T.MeshBasicMaterial({ transparent: true })); m.rotation.x = Math.PI / 2; m.position.y = y; m.visible = false; return m; });
    for (const o of [this.tube, this.stand, ...this.rings]) { o.traverse((x) => x.layers.enable(1)); scene.add(o); }
  }

  /** Backdrop, floor, haze in the light, and the laboratory out of focus behind. */
  #set() {
    const { scene } = this, back = new T.Mesh(new T.PlaneGeometry(2, 2), this.#shader(glsl.backVertex, glsl.backFragment, { depthTest: false, depthWrite: false })); back.frustumCulled = false; back.renderOrder = -10; scene.add(back);
    const soft = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
    [[90, FLOOR_Y, glsl.floorFragment, 1], [TABLE_R * 2, TABLE_Y + 0.004, glsl.tableFragment, 2]].forEach(([s, y, f, order]) => { const m = new T.Mesh(new T.PlaneGeometry(s, s), this.#shader(glsl.floorVertex, f, soft)); m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = order; scene.add(m); });

    const n = this.phone ? 90 : 240, pos = new Float32Array(n * 3), seed = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { pos.set([(Math.random() - 0.5) * 30, 0, (Math.random() - 0.6) * 22], i * 3); seed.set([Math.random(), Math.random(), Math.random()], i * 3); }
    const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(pos, 3)); dg.setAttribute('aSeed', new T.BufferAttribute(seed, 3));
    this.dust = new T.Points(dg, this.#shader(glsl.dustVertex, glsl.dustFragment, { transparent: true, depthWrite: false, blending: T.AdditiveBlending })); this.dust.frustumCulled = false; this.dust.renderOrder = 5; scene.add(this.dust);

    this.rack = new T.Group(); const soften = ['rgba(20,120,95,.95)', 'rgba(150,60,45,.95)', 'rgba(40,90,150,.95)'].map(blurredTube);
    for (let row = 0; row < 2; row++) for (let i = 0; i < 13; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: soften[(i * 2 + row) % 3], transparent: true, depthWrite: false, opacity: 0 })); s.scale.set(4.6, 13.8, 1); s.position.set((i - 6) * 3.7 + row * 1.8, 3.6, -13 - row * 9); s.userData.far = row; s.renderOrder = -5 - row; this.rack.add(s); }
    scene.add(this.rack);
  }

  /** The country: every state is the same kind of stand the sample began on. */
  #map() {
    const others = this.tiles.filter(([c]) => c !== HOME), [, homeRow, homeColumn] = this.tiles.find(([c]) => c === HOME) || [HOME, 4, 2], paint = ['#dfe4dc', '#c3dccb', '#8cbd9f', '#3f8f6d', '#125a45'];
    this.paper = new T.Color('#f4f5f1');
    this.states = new T.InstancedMesh(standGeometry(48, false), new T.MeshPhysicalMaterial({ roughness: 0.62 }), Math.max(1, others.length)); this.states.frustumCulled = false;
    this.places = others.map(([, r, c, level], i) => { const colour = new T.Color(paint[level]); this.states.setColorAt(i, colour); return { colour, west: c < homeColumn, x: (c - homeColumn) * STEP, z: (r - homeRow) * STEP, lift: level * 1.15, far: Math.hypot(c - homeColumn, r - homeRow) }; });
    const atlas = document.createElement('canvas'); atlas.width = atlas.height = 768; const g = atlas.getContext('2d'); g.font = '600 58px Geist, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    others.forEach(([code, , , level], i) => { g.fillStyle = level > 2 ? '#fff' : '#14211d'; g.fillText(code, (i % 6 + 0.5) * 128, ((i / 6 | 0) + 0.5) * 128); });
    const map = new T.CanvasTexture(atlas); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
    this.codes = others.map((_, i) => { const p = new T.PlaneGeometry(3.4, 3.4), uv = p.attributes.uv; for (let k = 0; k < 4; k++) uv.setXY(k, (i % 6 + uv.getX(k)) / 6, 1 - ((i / 6 | 0) + 1 - uv.getY(k)) / 6); const m = new T.Mesh(p, new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 3; this.scene.add(m); return m; });
    this.scene.add(this.states);
  }

  #post() {
    const target = (o) => new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, ...o });
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { uMap: { value: null }, uField: { value: 0 }, uTime: this.u.uTime }, vertexShader: glsl.quadVertex, fragmentShader: glsl.presentFragment, depthTest: false, depthWrite: false })); this.quad.frustumCulled = false;
    this.flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.frame = target({ samples: 4 }); this.mirror = target({});
    this.bloom = new T.UnrealBloomPass(new T.Vector2(256, 256), 0.5, 0.75, 0.72);
  }

  resize() {
    const w = this.host.clientWidth, h = this.host.clientHeight; if (!w || !h) return; this.w = w; this.h = h; this.last = -1;
    this.renderer.setPixelRatio(this.ratio); this.renderer.setSize(w, h, false); const pw = this.canvas.width, ph = this.canvas.height, m = this.phone ? 0.35 : 0.5;
    this.frame.setSize(pw, ph); this.mirror.setSize(Math.round(pw * m), Math.round(ph * m)); this.bloom.setSize(pw / 2, ph / 2);
    this.camera.aspect = w / h; this.tall = w < 760; this.u.uAspect.value = w / h; this.u.uSize.value = ph / 900;
  }
  setQuality(r) { this.ratio = r; this.resize(); }
  /** CSS pixels per tube radius, for turning a drag into a lean. */
  get scale() { return this.h / 12.35; }

  /** t is the position in the film: 0 is the first chapter, 1 the second, and so on. */
  update(dt, t, { still = false } = {}) {
    const m = this.motion, L = this.look; if (!still) { this.time += dt; m.step(dt); }
    this.swing += ((still ? 0 : this.pointer[0]) * 26 - this.swing) * Math.min(1, dt * 4);
    // On the paper sets nothing drifts by itself: once everything rests there is nothing new to draw.
    if (t === this.last && L.field === 1 && this.#resting()) return; this.last = t;
    this.#light(t, still); this.#handle(t, still); this.#pose(); this.#country(t); this.#shoot(L.cam, t); this.#draw(1 - L.field);
  }
  #resting() { const m = this.motion; return Math.abs(this.pointer[0] * 26 - this.swing) + Math.abs(m.vel[0]) + Math.abs(m.vel[1]) + Math.abs(m.slope[0]) + Math.abs(m.slope[1]) + Math.abs(m.slopeVel[0]) * 0.1 + Math.abs(m.slopeVel[1]) * 0.1 + Math.abs(m.spinVel) + Math.abs(m.ripple) * 4 < 0.012; }

  /** Colours, lamps and camera values for this moment. */
  #light(t, still) {
    const u = this.u, L = this.look, end = this.marks.length - 1, i = Math.min(end - 1, Math.floor(t)), f = clamp(t - i), A = this.marks[i], B = this.marks[i + 1], P = this.marks[Math.max(0, i - 1)], N = this.marks[Math.min(end, i + 2)];
    const dawn = i === 5, door = dawn ? doors(t) : 0, k = dawn ? smooth(0.80, 0.97, f) : smooth(0.12, 0.88, f); // behind the doors the gold set stays gold until they have passed
    L.back.copy(A.back).lerp(B.back, k); L.halo.copy(A.halo).lerp(B.halo, k); L.rim.copy(A.rim).lerp(B.rim, k);
    const g = dawn ? door : k; L.key = mix(A.key, B.key, g); L.field = mix(A.field, B.field, k); L.shaft = mix(A.shaft, B.shaft, g); L.rack = mix(A.rack, B.rack, smooth(0.05, 0.6, f));
    for (const n in A.cam) L.cam[n] = still ? mix(A.cam[n], B.cam[n], k) : through(P.cam[n], A.cam[n], B.cam[n], N.cam[n], f);
    // Between the map and the last chapter there are no words: the picture takes the middle until they arrive.
    if (i === 7 && !this.tall && !still) L.cam.side -= 0.5 * smooth(0.3, 0.5, f) * (1 - smooth(0.5, 0.72, f));
    const day = this.day = Math.max(L.field, door), dark = 1 - day;
    u.uTime.value = this.time; u.uField.value = L.field; u.uDoor.value = door; u.uShaft.value = L.shaft; u.uCursor.value = this.swing; u.uKeyCol.value.setRGB(1, 0.99, 0.96).multiplyScalar(L.key);
    u.uGlow.value = mix(1.25, 1, day); u.uLabelLight.value = mix(1.15, 1, day); u.uTable.value.setRGB(0.60, 0.625, 0.59).multiplyScalar(mix(0.05, 1, day)).lerp(L.halo, dark * 0.35);
    this.scene.environmentIntensity = mix(0.13, 0.82, day ** 1.5); this.key.intensity = mix(0.9, 0.75, day) * L.key; this.rimA.color.copy(L.rim); this.rimB.color.copy(L.rim); this.rimA.intensity = dark * 4.2; this.rimB.intensity = dark * 2.6;
    this.stand.material.color.copy(DAY_STAND).lerp(NIGHT_STAND, dark * 0.94); this.stand.material.roughness = mix(0.74, 0.32, dark);
    this.dust.visible = L.field < 0.99; this.rack.visible = L.rack > 0.01;
    for (const s of this.rack.children) s.material.opacity = L.rack * (s.userData.far ? 0.2 : 0.4) * (this.tall ? 0.7 : smooth(-11, 3, (s.position.x + (L.cam.side > 0 ? 0 : 6)) * (L.cam.side > 0 ? 1 : -1)));
  }

  /** What happens to the sample. */
  #handle(t, still) {
    const u = this.u, time = still ? 0 : this.time, wave = still ? 0 : 1;
    u.uPrint.value = smooth(0.5, 0.98, t);
    u.uDew.value = smooth(1.35, 1.9, t) * (1 - smooth(2.1, 2.45, t));

    // Cap: two turns up the thread, then away. The same in reverse to seal it.
    const o = clamp((t - 2.12) / 0.42) * (1 - clamp((t - 3.24) / 0.36)), turning = smooth(0, 0.62, o), away = smooth(0.58, 1, o), open = o > 0.001;
    this.cap.position.y = turning * 0.80 + away * 7.6; this.cap.visible = away < 0.995; this.unscrew = turning * Math.PI * 2 * 2.2 + away * 0.9;
    this.neck.visible = turning > 0.02; this.neckGlass.color.copy(this.look.rim).lerp(WHITE, 0.45); this.neckGlass.opacity = 0.34 * smooth(0.02, 0.3, turning);
    u.uCapY.value = open ? 99 : CAP_Y; u.uStopY.value = open ? 99 : CAP_Y - 0.22; u.uSeal.value = 1 - smooth(0, 0.2, o);

    // Swab: in, a slow stir, and out; the surface clings to it, a drop falls back, and the ring spreads.
    const dip = smooth(2.46, 2.80, t) * (1 - smooth(3.06, 3.26, t)), tip = mix(23, 2.3, dip) + Math.sin(time * 1.3) * 0.12 * dip * wave;
    u.uSwab.value = tip; this.shaft.visible = this.cotton.visible = dip > 0.001; this.shaft.position.y = Math.max(tip + 0.9, NECK_Y - 0.4) + 8; this.cotton.position.y = tip + 0.55; this.cotton.visible &&= tip > NECK_Y - 0.5;
    const full = smooth(2.66, 3.02, t); u.uLevel.value = mix(-1.3, LEVEL, full); u.uFull.value = full;
    const leaving = t > 3.0; u.uPull.value = leaving ? 0.34 * smooth(LEVEL - 1.0, LEVEL + 0.15, tip) * (1 - smooth(LEVEL + 0.15, LEVEL + 0.7, tip)) : 0;
    const fall = (t - 3.165) / 0.055; u.uDrop.value = fall > 0 && fall < 1 ? mix(LEVEL + 1.9, LEVEL + 0.05, fall * fall) : 0;
    const ring = clamp((t - 3.22) / 0.16); this.splash = ring > 0 && ring < 1 ? 0.085 * (1 - ring) ** 2 * Math.cos(ring * 26) : 0;

    // Mixer, then what it leaves behind: bubbles that rise and a film that drains.
    const spin = this.spin = smooth(3.62, 3.9, t) * (1 - smooth(4.12, 4.36, t)); u.uVortex.value = spin * (1.9 + Math.sin(time * 9) * 0.05 * wave);
    u.uFoam.value = smooth(3.95, 4.2, t) * (1 - smooth(4.55, 4.95, t)); u.uFilm.value = smooth(3.9, 4.12, t) * (1 - smooth(4.3, 5.0, t));
    u.uScanA.value = smooth(3.8, 3.95, t) * (1 - smooth(4.25, 4.45, t)); u.uScan.value = still ? 3.6 : 3.1 + Math.sin(time * 0.9) * 2.6;
    this.rings.forEach((r, n) => { const draw = smooth(4.55 + n * 0.17, 4.84 + n * 0.17, t), out = 1 - smooth(5.06, 5.2, t); r.visible = draw > 0 && out > 0; r.scale.setScalar(mix(1.5, 1, draw)); r.material.opacity = out * draw; r.material.color.copy(this.look.rim).multiplyScalar(1.5); });
  }

  /** The tube's lean, its liquid and its label, from the physics. */
  #pose() {
    const u = this.u, m = this.motion, X = this.scratch, [lx, lz] = m.lean, angle = Math.hypot(lx, lz), shake = this.spin * 0.02;
    if (angle > 1e-6) this.tube.quaternion.setFromAxisAngle(X.axis.set(lz / angle, 0, -lx / angle), angle); else this.tube.quaternion.identity();
    this.tube.position.set(Math.cos(this.time * 40) * shake, 0, Math.sin(this.time * 40) * shake);
    const turn = m.spin + this.look.cam.spin; this.cap.rotation.y = turn + this.unscrew; this.neck.rotation.y = turn; this.tube.updateMatrixWorld();
    u.uToWorld.value.setFromMatrix4(X.world.makeRotationFromQuaternion(this.tube.quaternion)); X.toTube.copy(X.world).transpose();
    const up = X.up.set(-m.slope[0], 1, -m.slope[1]).normalize().applyMatrix4(X.toTube); u.uSlope.value.set(-up.x / up.y, -up.z / up.y); u.uSpin.value = turn; u.uRipple.value = m.ripple + this.splash; u.uLean.value.set(lx, lz);
  }

  /** States rise out of the paper around the sample, nearest first; the last shot clears its foreground. */
  #country(t) {
    const rise = smooth(6.2, 6.92, t), near = smooth(7.06, 7.4, t), X = this.scratch; this.u.uMap.value = rise; this.states.visible = rise > 0;
    if (rise === 0 && !this.codes[0]?.visible) return;
    this.places.forEach((p, n) => {
      const leave = p.z > 0 || p.west ? 1 - near : 1, own = smooth(p.far * 0.055, p.far * 0.055 + 0.42, rise) * leave, h = (0.86 + p.lift * (1 - near * 0.8)) * mix(0.03, 1, own), wide = own > 0 ? mix(0.94, 1, own) : 1e-4;
      X.place.makeScale(wide, own > 0 ? h / 0.86 : 1e-4, wide).setPosition(p.x, FLOOR_Y - FLOOR_Y * h / 0.86, p.z); this.states.setMatrixAt(n, X.place);
      this.states.setColorAt(n, X.paint.copy(this.paper).multiplyScalar(1.22).lerp(p.colour, smooth(0.02, 0.7, own)));
      const c = this.codes[n]; c.visible = own > 0.3; c.material.opacity = smooth(0.3, 0.9, own); c.position.set(p.x, FLOOR_Y + h + 0.03, p.z);
    });
    this.states.instanceMatrix.needsUpdate = true; this.states.instanceColor.needsUpdate = true;
  }

  #shoot(cam, t) {
    const c = this.camera, u = this.u, tall = this.tall, far = cam.dist > 58 ? smooth(56, 140, cam.dist) : 0, dist = cam.dist * (tall ? mix(1.62, 1.62 * Math.max(1, 0.62 / c.aspect), far) : Math.max(1, mix(1, (c.aspect < 1.5 ? 2.02 : 1.84) / c.aspect, far)));
    const el = cam.el - (this.pointer[1] || 0) * 0.02, z = 0.9 * (1 - far) + 3 * far, x = (tall ? 9.45 : c.aspect < 1.5 ? 5.6 : 7.2) * far;
    c.position.set(x + this.swing * 0.02, cam.ty + Math.sin(el) * dist, z + Math.cos(el) * dist); c.lookAt(x, cam.ty, z);
    // Move the picture, not the lens, so the glass keeps its lighting wherever it stands.
    // On a phone it makes room for the words, and takes it back between them.
    const ox = tall ? 0 : cam.side * 0.5, oy = tall ? mix(0.17, mix(0.07, -0.05, far), smooth(0.2, 0.5, Math.abs(t - Math.round(t)))) : 0; c.setViewOffset(this.w, this.h, -ox * this.w, oy * this.h, this.w, this.h); c.updateMatrixWorld();
    u.uCentre.value.set(ox * 2, oy * 2 + 0.05); this.tube.updateMatrixWorld();
    // The floor's own view: the same shot from under it.
    const b = this.eyeBelow, y2 = 2 * FLOOR_Y; b.position.set(c.position.x, y2 - c.position.y, c.position.z); b.up.set(0, -1, 0); b.lookAt(x, y2 - cam.ty, z); b.updateMatrixWorld(); b.projectionMatrix.copy(c.projectionMatrix); b.projectionMatrixInverse.copy(c.projectionMatrixInverse);
    u.uMirror.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(b.projectionMatrix).multiply(b.matrixWorldInverse);
    u.uDoorW.value = u.uDoor.value * +DOOR_SPAN * u.uAspect.value * Math.tan(FOV * Math.PI / 360) * (dist + 30);
  }
  #look(camera) { const e = this.u.uEye.value.copy(camera.position); this.tube.worldToLocal(e); }

  #draw(dark) {
    const r = this.renderer, u = this.u, lit = 1 - this.look.field;
    u.uMirrorA.value = 0;
    if (lit > 0.02 && dark > 0.02) { this.#look(this.eyeBelow); r.setRenderTarget(this.mirror); r.clear(); r.render(this.scene, this.eyeBelow); u.uReflection.value = this.mirror.texture; u.uMirrorA.value = dark; }
    this.#look(this.camera); r.setRenderTarget(this.frame); r.clear(); r.render(this.scene, this.camera);
    const glow = 0.42 * dark * (1 - smooth(0.0, 0.09, u.uDoor.value)); // a crack of daylight may flare; an open door must not
    if (glow > 0.005) { this.bloom.strength = glow; this.bloom.render(r, null, this.frame, 0, false); }
    const q = this.quad.material.uniforms; q.uMap.value = this.frame.texture; q.uField.value = this.day; r.setRenderTarget(null); r.render(this.quad, this.flat);
  }

  dispose() {
    this.scene.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.(); });
    this.u.uLabel.value?.dispose(); this.quad.geometry.dispose(); this.quad.material.dispose(); this.bloom.dispose(); this.frame.dispose(); this.mirror.dispose(); this.env.dispose(); this.renderer.dispose(); this.renderer.forceContextLoss(); this.canvas.remove();
  }
}
