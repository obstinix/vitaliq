// The film as data: how each chapter is lit and shot. The scene moves between
// them; the words, status names and map levels come from the page itself.
// Camera: el (radians up), dist, ty (height looked at), side (-1..1, where the tube stands), spin.
export const CHAPTERS = [
  { id: 'open',        back: '#040b09', halo: '#0f3a2d', rim: '#8fe6c8', key: 0.34, field: 0, shaft: 1.0, rack: 0,    cam: { el: 0.045, dist: 43, ty: 4.45, side: 0.42, spin: 0.0 } },
  { id: 'submitted',   back: '#05100f', halo: '#14493c', rim: '#a5f0d6', key: 0.74, field: 0, shaft: 0.6, rack: 0,    cam: { el: 0.13, dist: 23, ty: 3.2, side: -0.42, spin: 0.10 } },
  { id: 'assigned',    back: '#050c18', halo: '#17427a', rim: '#a4ceff', key: 0.50, field: 0, shaft: 0.9, rack: 0,    cam: { el: 0.24, dist: 41, ty: 4.5, side: 0.42, spin: -0.35 } },
  { id: 'collected',   back: '#170806', halo: '#8a3013', rim: '#ffc08c', key: 0.62, field: 0, shaft: 0.7, rack: 0,    cam: { el: 0.17, dist: 42, ty: 5.6, side: -0.42, spin: 2.05 } },
  { id: 'testing',     back: '#031216', halo: '#0a6d78', rim: '#8cf4f0', key: 0.55, field: 0, shaft: 0.3, rack: 1,    cam: { el: 0.05, dist: 25, ty: 4.4, side: 0.44, spin: 0.98 } },
  { id: 'recorded',    back: '#121003', halo: '#7b681a', rim: '#ffeaa0', key: 0.68, field: 0, shaft: 0.7, rack: 0.35, cam: { el: 0.17, dist: 42, ty: 4.5, side: -0.42, spin: 0.05 } },
  { id: 'available',   back: '#fafaf7', halo: '#000000', rim: '#d9e6dd', key: 1.0,  field: 1, shaft: 0,   rack: 0,    cam: { el: 0.225, dist: 45, ty: 4.45, side: 0.30, spin: 0.0 } },
  { id: 'map',         back: '#fafaf7', halo: '#000000', rim: '#d9e6dd', key: 1.0,  field: 1, shaft: 0,   rack: 0,    cam: { el: 0.80, dist: 160, ty: 0, side: 0.33, spin: 0.0 } },
  { id: 'begin',       back: '#fafaf7', halo: '#000000', rim: '#d9e6dd', key: 1.0,  field: 1, shaft: 0,   rack: 0,    cam: { el: 0.21, dist: 56, ty: 3.7, side: 0.42, spin: -0.07 } },
];
