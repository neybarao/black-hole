// Sistema solar: Sol, oito planetas, luas principais e cinturão de asteroides.
// Tamanhos e distâncias comprimidos; a proporção entre os períodos orbitais é a real.
import * as THREE from 'three';
import * as P from './shaders-solar.js?v=18';

export const SOLAR_ORDER = ['sistema-solar', 'sol', 'mercurio', 'venus', 'terra', 'marte', 'jupiter', 'saturno', 'urano', 'netuno'];

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const D = Math.PI / 180, TAU = Math.PI * 2, Y = V(0, 1, 0);
const YEAR = 120;          // segundos de cena por ano terrestre na visão geral
const OVERSIZE = 1.9;      // planetas ampliados na visão geral para serem visíveis
const FAR = 0.2;           // com um planeta em foco, os outros encolhem e viram pontos de luz, como no céu real
const SUN_R = 10;

// L0 (graus em J2000) e n (graus por século juliano): elementos orbitais aproximados do JPL.
// lean: para onde o polo norte se inclina, em graus a partir da direção do Sol (ou absoluto, com `abs`).
const PLANETS = {
  mercurio: { a: 19, r: 0.75, L0: 252.2503, n: 149472.6741, tilt: 0.03, spin: 0.01, map: 'mercurio', nmap: 'mercurio-n', bump: 0.9, defs: 'ROCK', tint: [1.15, 1.1, 1.05], gain: 1.5, avg: [120, 112, 108], face: 20 },
  venus: { a: 26, r: 1.25, L0: 181.9791, n: 58517.8154, tilt: 177.4, spin: 0.012, defs: 'VENUS', tint: [0.86, 0.74, 0.5], tint2: [0.66, 0.47, 0.25], gain: 0.98, atm: [0.85, 0.72, 0.48], air: [1.06, 0.45], dusk: [0.9, 0.5, 0.2] },
  terra: { a: 35, r: 1.32, L0: 100.4646, n: 35999.3724, tilt: 23.4, lean: 90, abs: true, spin: 0.03, map: 'terra', data: 'terra-dados', defs: 'EARTH', gain: 1.45, avg: [30, 45, 70], atm: [0.25, 0.48, 0.95], air: [1.07, 0.95], dusk: [0.95, 0.35, 0.12], face: -52,
    moons: [{ a: 5.5, r: 0.27, T: 90, map: 'lua', nmap: 'lua-n', gain: 1.35, id: 'moon' }] },
  marte: { a: 45, r: 0.95, L0: -4.5534, n: 19140.3027, tilt: 25.2, lean: 120, spin: 0.028, map: 'marte', nmap: 'marte-n', bump: 1.1, defs: 'ROCK', tint: [1.05, 0.98, 0.95], gain: 1.5, avg: [170, 95, 65], atm: [0.62, 0.42, 0.3], air: [1.045, 0.32], dusk: [0.35, 0.5, 0.8], face: -95 },
  jupiter: { a: 72, r: 5.6, obl: 0.935, L0: 34.3964, n: 3034.7461, tilt: 3.1, lean: 0, spin: 0.045, map: 'jupiter', defs: 'GAS', bump: 1, gain: 1.12, avg: [185, 165, 145], atm: [0.55, 0.5, 0.46], air: [1.02, 0.25], face: -62,
    moons: [
      { a: 2.05, r: 0.045, T: 26, c1: [0.95, 0.82, 0.38], c2: [0.62, 0.38, 0.14], id: 'io' },
      { a: 2.75, r: 0.04, T: 52, c1: [0.92, 0.88, 0.8], c2: [0.62, 0.5, 0.4] },
      { a: 3.7, r: 0.062, T: 104, c1: [0.62, 0.56, 0.5], c2: [0.36, 0.32, 0.29] },
      { a: 5, r: 0.057, T: 240, c1: [0.4, 0.36, 0.32], c2: [0.2, 0.18, 0.16] }] },
  saturno: { a: 97, r: 4.8, obl: 0.902, L0: 49.9542, n: 1222.4936, tilt: 26.7, lean: 12, spin: 0.042, map: 'saturno', defs: 'GAS', bump: 0.6, gain: 1.0, avg: [215, 195, 155], atm: [0.62, 0.55, 0.42], air: [1.02, 0.22], rings: 'saturn', distK: 7.4,
    moons: [{ a: 3.7, r: 0.055, T: 150, c1: [0.9, 0.62, 0.26], c2: [0.8, 0.52, 0.2], id: 'titan' }] },
  urano: { a: 121, r: 2.9, L0: 313.2381, n: 428.4820, tilt: 97.8, lean: 48, spin: 0.036, map: 'urano', defs: 'GAS', bump: 0.35, gain: 0.92, avg: [165, 215, 220], atm: [0.5, 0.78, 0.85], air: [1.035, 0.35], rings: 'uranus', distK: 5.6 },
  netuno: { a: 141, r: 2.85, L0: -55.1200, n: 218.4595, tilt: 28.3, lean: 20, spin: 0.038, map: 'netuno', defs: 'GAS', bump: 0.8, gain: 1.15, avg: [80, 120, 180], atm: [0.32, 0.52, 0.9], air: [1.04, 0.45], face: 0,
    moons: [{ a: 3.1, r: 0.07, T: -70, c1: [0.85, 0.75, 0.72], c2: [0.6, 0.52, 0.5], id: 'triton' }] }
};

// perfil radial dos anéis: [raio inicial, raio final, opacidade, cor], em raios do planeta
const RINGS = {
  saturn: { r: [1.11, 2.27], bands: [
    [1.11, 1.236, 0.03, [0.45, 0.4, 0.34]], [1.239, 1.526, 0.17, [0.5, 0.44, 0.36]], [1.526, 1.64, 0.78, [0.72, 0.58, 0.42]],
    [1.64, 1.951, 0.96, [0.9, 0.76, 0.56]], [1.951, 2.025, 0.09, [0.5, 0.45, 0.38]], [2.025, 2.214, 0.66, [0.74, 0.64, 0.49]], [2.219, 2.269, 0.6, [0.72, 0.65, 0.54]]], noise: 1 },
  uranus: { r: [1.6, 2.04], bands: [
    [1.633, 1.64, 0.3], [1.649, 1.656, 0.3], [1.663, 1.67, 0.32], [1.745, 1.755, 0.45], [1.781, 1.791, 0.45], [1.843, 1.85, 0.3], [1.859, 1.868, 0.45], [1.886, 1.895, 0.45], [1.992, 2.011, 0.85]].map(b => [...b, [0.5, 0.52, 0.55]]), noise: 0 }
};
function ringTexture({ r, bands, noise }) {
  const N = 2048, d = new Uint8Array(N * 4);
  // ruído 1D determinístico em várias escalas: os milhares de ringlets
  const h = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const n1 = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return h(i) * (1 - u) + h(i + 1) * u; };
  for (let i = 0; i < N; i++) {
    const R = r[0] + (r[1] - r[0]) * (i + 0.5) / N, b = bands.find(b => R >= b[0] && R < b[1]);
    if (!b) continue;
    const g = noise ? n1(i / 23) * 0.4 + n1(i / 7 + 50) * 0.35 + n1(i / 2.4 + 90) * 0.25 : 0.5;
    const a = Math.min(1, b[2] * (1 + (g - 0.5) * (b[2] > 0.9 ? 0.3 : 1.1))), k = 0.6 + g * 0.8;
    d[i * 4] = Math.min(255, b[3][0] * k * 255); d[i * 4 + 1] = Math.min(255, b[3][1] * k * 255); d[i * 4 + 2] = Math.min(255, b[3][2] * k * 255); d[i * 4 + 3] = a * 255;
  }
  const t = new THREE.DataTexture(d, N, 1, THREE.RGBAFormat);
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

export function createSolar({ hd, scene, camera, renderer, uTime, center, isMobile, makePoints, glowSprite }) {
  const root = new THREE.Group(); root.position.copy(center); root.visible = false; scene.add(root);
  const uSun = { value: center.clone() };
  const sphere = new THREE.SphereGeometry(1, isMobile ? 72 : 128, isMobile ? 36 : 64);
  const small = new THREE.SphereGeometry(1, 40, 20);
  const bodies = {}, sys = {};
  const pending = [];

  // ---- texturas: cor média até a imagem chegar
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const flat = (rgb, srgb = true) => { const t = new THREE.DataTexture(new Uint8Array([...rgb, 255]), 1, 1, THREE.RGBAFormat); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  const cache = {};
  function lazy(uniform, file, srgb) {
    pending.push(() => (cache[file] ??= new THREE.TextureLoader().loadAsync(new URL(`../img/planets/${file}`, import.meta.url).href).then(t => {
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = THREE.RepeatWrapping; t.anisotropy = aniso;
      renderer.initTexture(t); return t;
    })).then(t => { if (uniform.hd) uniform.base = t; else uniform.value = t; }).catch(() => { delete cache[file]; }));
  }
  let loaded = false;
  const load = () => { if (!loaded) { loaded = true; pending.forEach(f => f()); } };
  const mapFile = n => n === 'terra' ? 'terra-2k.webp' : `${n}.webp`;

  // alta resolução só para o corpo em foco; ao sair, a memória de vídeo é liberada
  const HD = {
    sol: [['sol-hd.webp', true]], mercurio: [['mercurio-hd.webp', true]], marte: [['marte-hd.webp', true]],
    terra: [['terra-hd.webp', true, 'uMap'], ['terra-dados-hd.jpg', false, 'uData'], ['lua-hd.webp', true, 'uMap', 'lua']],
    jupiter: [['jupiter-hd.webp', true]], saturno: [['saturno-hd.webp', true]]
  };
  let sharp = null;
  function sharpen(id) {
    if (sharp?.id === id) return;
    sharp?.undo.forEach(f => f());
    const job = sharp = { id, undo: [] };
    // no celular, só os mapas de 4K, que são leves
    if (!HD[id] || (!hd && !['sol', 'jupiter', 'saturno'].includes(id))) return;
    for (const [file, srgb, key = 'uMap', who] of HD[id]) new THREE.TextureLoader().loadAsync(new URL(`../img/planets/${file}`, import.meta.url).href).then(t => {
      if (sharp !== job) return;
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = THREE.RepeatWrapping; t.anisotropy = aniso; renderer.initTexture(t);
      const u = who ? sys.terra.moons[0].mesh.material.uniforms[key] : id === 'sol' ? sunMap : sys[id].mat.uniforms[key];
      // guarda o mapa leve; se ele ainda não chegou, `base` o recebe quando chegar
      u.hd = t; u.base = u.value; u.value = t;
      job.undo.push(() => { u.hd = null; u.value = u.base; t.dispose(); });
    }).catch(() => {});
  }

  function bodyMaterial(c, extra = {}) {
    const u = {
      uTime, uSun, uMap: { value: flat(c.avg || [128, 128, 128]) }, uNormal: { value: flat([128, 128, 255], false) }, uData: { value: flat([0, 0, 0], false) },
      uRing: { value: null }, uRingR: { value: new THREE.Vector2(1, 2) },
      uTint: { value: V(...(c.tint || c.c1 || [1, 1, 1])) }, uTint2: { value: V(...(c.tint2 || c.c2 || [1, 1, 1])) },
      uAtm: { value: V(...(c.atm || [0, 0, 0])) }, uGain: { value: c.gain || 1.3 }, uBump: { value: c.bump ?? 1 }, ...extra
    };
    const defines = { [c.defs || (c.map ? 'ROCK' : 'MOON')]: '' };
    if (c.map) lazy(u.uMap, mapFile(c.map), true);
    if (c.nmap) { lazy(u.uNormal, `${c.nmap}.webp`, false); defines.NMAP = ''; }
    if (c.data) lazy(u.uData, `${c.data}.jpg`, false);
    if (c.rings) defines.RINGS = '';
    if (u.uOcc) defines.OCC = '';
    return new THREE.ShaderMaterial({ vertexShader: P.bodyVert, fragmentShader: P.planetFrag, uniforms: u, defines });
  }

  // ---- Sol
  const sun = new THREE.Group(); root.add(sun);
  const sunMap = { value: flat([240, 130, 30]) }; lazy(sunMap, 'sol.webp', true);
  const sunMesh = new THREE.Mesh(sphere, new THREE.ShaderMaterial({ vertexShader: P.bodyVert, fragmentShader: P.sunFrag, uniforms: { uTime, uSun, uMap: sunMap } }));
  sunMesh.scale.setScalar(SUN_R); sunMesh.rotation.z = 7.25 * D; sun.add(sunMesh);
  const corona = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.ShaderMaterial({
    vertexShader: P.coronaVert, fragmentShader: P.coronaFrag, uniforms: { uTime, uGain: { value: 1 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  }));
  corona.scale.setScalar(SUN_R); corona.renderOrder = 1; sun.add(corona);
  const halo = glowSprite('#ffb066', SUN_R * 9, 0.09); halo.renderOrder = 1; sun.add(halo);

  // ---- planetas
  const century = (Date.now() / 86400000 + 2440587.5 - 2451545) / 36525;
  let clockT = 0, speed = 1, lines = 1, current = null;
  const orbitPos = (ang, r, out) => out.set(Math.cos(ang) * r, 0, -Math.sin(ang) * r);

  for (const id in PLANETS) {
    const c = PLANETS[id], obl = c.obl || 1;
    const s = sys[id] = { c, ang0: ((c.L0 + c.n * century) % 360) * D, w: TAU / YEAR * (c.n / 35999.3724), center: V(), spinA: 0, size: OVERSIZE, moons: [], prev: V() };
    s.group = new THREE.Group(); root.add(s.group);
    s.tilt = new THREE.Group(); s.group.add(s.tilt);
    s.group.position.copy(orbitPos(s.ang0, c.a, V()));
    // inclinação do eixo: o polo se inclina para a direção `lean`
    const toSun = Math.atan2(s.group.position.z, -s.group.position.x), la = (c.lean || 0) * D + (c.abs ? 0 : toSun);
    const dir = V(Math.cos(la), 0, -Math.sin(la));
    s.tilt.quaternion.setFromAxisAngle(V().crossVectors(Y, dir).normalize(), c.tilt * D);

    const extra = {};
    if (c.moons) extra.uOcc = { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) };
    if (c.rings) { s.ring = ringTexture(RINGS[c.rings]); extra.uRing = { value: s.ring }; extra.uRingR = { value: new THREE.Vector2(...RINGS[c.rings].r) }; }
    s.mat = bodyMaterial(c, extra);
    s.mesh = new THREE.Mesh(sphere, s.mat);
    s.mesh.scale.set(c.r, c.r * obl, c.r); s.tilt.add(s.mesh);

    if (c.air) {
      const air = new THREE.Mesh(sphere, new THREE.ShaderMaterial({
        vertexShader: P.bodyVert, fragmentShader: P.airFrag, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        uniforms: { uTime, uSun, uAtm: { value: V(...c.atm) }, uDusk: { value: V(...(c.dusk || c.atm)) }, uH: { value: c.air[0] }, uGain: { value: c.air[1] } }
      }));
      // a casca usa o mesmo espaço local do planeta; a geometria é que é maior
      air.geometry = sphere.clone().scale(c.air[0], c.air[0], c.air[0]);
      air.scale.copy(s.mesh.scale); air.renderOrder = 3; s.tilt.add(air);
    }
    if (c.rings) {
      const [r0, r1] = RINGS[c.rings].r, g = new THREE.RingGeometry(r0, r1, isMobile ? 160 : 256, 1); g.rotateX(-Math.PI / 2);
      const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
        vertexShader: P.bodyVert, fragmentShader: P.ringFrag, side: THREE.DoubleSide, transparent: true, depthWrite: false,
        uniforms: { uTime, uSun, uRing: { value: s.ring }, uRingR: { value: new THREE.Vector2(r0, r1) }, uGain: { value: 0.82 }, uObl: { value: obl } }
      }));
      m.scale.setScalar(c.r); m.renderOrder = 2; s.tilt.add(m);
    }
    for (const mc of c.moons || []) {
      const mesh = new THREE.Mesh(small, bodyMaterial({ ...mc, avg: [150, 146, 140] }));
      mesh.scale.setScalar(mc.r * c.r); s.tilt.add(mesh);
      s.moons.push({ c: mc, mesh, ang: Math.random() * TAU, world: V() });
    }

    // órbita
    const pts = [], ang = [];
    for (let i = 0; i <= 360; i++) { const p = orbitPos(i * D, c.a, V()); pts.push(p.x, p.y, p.z); ang.push(i * D); }
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); lg.setAttribute('ang', new THREE.Float32BufferAttribute(ang, 1));
    s.line = new THREE.Line(lg, new THREE.ShaderMaterial({
      vertexShader: P.orbitVert, fragmentShader: P.orbitFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uHead: { value: 0 }, uAlpha: { value: 1 }, uColor: { value: V(0.42, 0.42, 0.85) } }
    }));
    s.line.renderOrder = 1; root.add(s.line);
  }

  // ---- cinturão de asteroides
  const belt = new THREE.Group(); root.add(belt);
  {
    const n = isMobile ? 2200 : 5000, pos = [], col = [], size = [];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, r = 55.5 + (Math.random() + Math.random() + Math.random() - 1.5) * 4.6;
      pos.push(Math.cos(a) * r, (Math.random() + Math.random() - 1) * 1.5, Math.sin(a) * r);
      const k = 0.35 + Math.random() * 0.5; col.push(k, k * 0.88, k * 0.74); size.push(0.5 + Math.random() * 1.1);
    }
    belt.add(makePoints(pos, col, size, { alpha: 0.7, sharp: 22, max: 2.2 }));
  }
  const beltMk = new THREE.Object3D(); beltMk.position.set(0, 0, 55.5); root.add(beltMk);

  // ---- pontos na superfície
  const local = (lat, lon) => { const p = (lon / 360 + 0.5) * TAU, c = Math.cos(lat * D); return V(-Math.cos(p) * c, Math.sin(lat * D), Math.sin(p) * c); };
  const surf = (id, lat, lon) => { const o = new THREE.Object3D(); o.position.copy(local(lat, lon)); sys[id].mesh.add(o); return () => o.getWorldPosition(V()); };
  const tiltPt = (id, x, y, z) => { const o = new THREE.Object3D(), r = PLANETS[id].r; o.position.set(x * r, y * r, z * r); sys[id].tilt.add(o); return () => o.getWorldPosition(V()); };
  // ponto dos anéis no raio dado, do lado direito de quem olha
  const ringPt = (id, rad) => ({ right }) => { const s = sys[id], n = Y.clone().applyQuaternion(s.tilt.quaternion), d = right.clone().addScaledVector(n, -right.dot(n)); return s.center.clone().addScaledVector(d.normalize(), rad * PLANETS[id].r); };
  const ringFront = (id, rad) => ({ toCam, right }) => ringPt(id, rad)({ right: toCam.clone().addScaledVector(right, -0.9) });
  const moonPt = (id, k) => () => sys[id].moons.find(m => m.c.id === k).world.clone();
  const limb = (id, ku, kr) => ({ up, right }) => sys[id].center.clone().addScaledVector(up.clone().multiplyScalar(ku).addScaledVector(right, kr).normalize(), PLANETS[id].r * 1.01);
  const sunDir = id => uSun.value.clone().sub(sys[id].center).normalize();
  // ponto da superfície entre a direção do Sol (k = 1) ou da noite (k = -1) e a câmera
  const facing = (id, k) => ({ toCam }) => sys[id].center.clone().addScaledVector(sunDir(id).multiplyScalar(k).addScaledVector(toCam, 0.75).normalize(), PLANETS[id].r);
  const spots = {
    mercurio: { day: facing('mercurio', 1), night: facing('mercurio', -1), craters: surf('mercurio', -22, 18) },
    venus: { clouds: facing('venus', 1), axis: tiltPt('venus', 0, 1.02, 0), surface: facing('venus', -0.6) },
    terra: { air: limb('terra', 1, 0.5), brazil: surf('terra', -10, -52), cities: facing('terra', -1), moon: moonPt('terra', 'moon') },
    marte: { olympus: surf('marte', 18.6, -133.8), valles: surf('marte', -13, -62), cap: surf('marte', 86, 0) },
    jupiter: { spot: surf('jupiter', -20, -48), bands: surf('jupiter', 12, -82), io: moonPt('jupiter', 'io') },
    saturno: { ring: ringFront('saturno', 1.8), cassini: ringPt('saturno', 1.99), hexagon: tiltPt('saturno', 0, 0.91, 0), titan: moonPt('saturno', 'titan') },
    urano: { axis: tiltPt('urano', 0, 1.02, 0), rings: ringPt('urano', 2.0), methane: facing('urano', 0.4) },
    netuno: { storm: surf('netuno', -16, 17), wind: surf('netuno', 14, -24), triton: moonPt('netuno', 'triton') }
  };

  // ---- registro dos corpos, no mesmo formato dos demais
  const tmp = V(), tq = new THREE.Quaternion();
  const sunBody = { center: uSun.value, solar: true, min: SUN_R * 1.35, max: 420 };
  bodies['sistema-solar'] = {
    ...sunBody, dir: V(0.2, 0.62, 1), dist: 330, min: 30, links: true, occluders: [[uSun.value, SUN_R]],
    spots: Object.fromEntries([
      ['sol', ({ up }) => uSun.value.clone().addScaledVector(up, SUN_R * 0.2)],
      ...Object.keys(PLANETS).reverse().map(id => [id, () => sys[id].center.clone()]),
      ['belt', () => beltMk.getWorldPosition(V())]
    ])
  };
  bodies['sol'] = {
    ...sunBody, dir: V(0.3, 0.12, 1), dist: SUN_R * 4.2, occluders: [[uSun.value, SUN_R]],
    spots: {
      surface: ({ toCam, up, right }) => uSun.value.clone().addScaledVector(toCam.clone().addScaledVector(right, -0.45).addScaledVector(up, 0.4).normalize(), SUN_R),
      corona: ({ up, right }) => uSun.value.clone().addScaledVector(up.clone().addScaledVector(right, 0.7).normalize(), SUN_R * 1.32),
      core: () => uSun.value.clone()
    },
    noOcc: { core: true }
  };
  for (const id in PLANETS) {
    const c = PLANETS[id], s = sys[id];
    bodies[id] = {
      center: s.center, dir: V(0, 0, 1), dist: c.r * (c.distK || 4.1), min: c.r * 1.35, max: 420, solar: true,
      occluders: [[s.center, c.r * 0.985]], spots: spots[id],
      // chega pelo lado iluminado, com o terminador à vista e o marco principal de frente
      prepare() {
        const d = sunDir(id).applyAxisAngle(Y, -52 * D); d.y += 0.2; d.normalize(); this.dir.copy(d);
        const inv = tq.copy(s.tilt.quaternion).invert();
        if (c.face !== undefined) {
          const l = tmp.copy(d).applyQuaternion(inv), p = local(0, c.face);
          s.spinA = Math.atan2(l.x, l.z) - Math.atan2(p.x, p.z);
        }
        s.moons.forEach((m, i) => {
          // a primeira lua aparece atrás e ao lado do planeta; as outras se espalham
          const l = d.clone().negate().applyAxisAngle(Y, (m.c.id === 'moon' ? 21 : 48) * D).applyQuaternion(inv);
          m.ang = Math.atan2(-l.z, l.x) + (i ? i * 1.35 : 0);
        });
      }
    };
  }

  // move os corpos; devolve o deslocamento do corpo em foco para a câmera acompanhar
  const delta = V();
  function update(dt, real = dt, jump = false) {
    const wide = !current || current === 'sistema-solar', k = 1 - Math.exp(-real * 1.8);
    speed += ((wide ? 1 : current === 'sol' ? 0.5 : 0.02) - speed) * k;
    lines += ((wide ? 1 : current === 'sol' ? 0.35 : 0) - lines) * k;
    clockT += dt * speed;
    delta.set(0, 0, 0);
    for (const id in sys) {
      const s = sys[id], c = s.c, a = s.ang0 + clockT * s.w;
      s.prev.copy(s.center);
      orbitPos(a, c.a, s.group.position); s.center.copy(s.group.position).add(center);
      if (id === current) delta.copy(s.center).sub(s.prev);
      const size = wide ? OVERSIZE : id === current ? 1 : FAR;
      s.size = jump && id === current ? size : s.size + (size - s.size) * k;
      s.group.scale.setScalar(s.size);
      s.spinA += dt * c.spin; s.mesh.rotation.y = s.spinA;
      s.line.material.uniforms.uHead.value = a; s.line.material.uniforms.uAlpha.value = lines; s.line.visible = lines > 0.01;
      s.group.updateMatrixWorld(true);
      s.moons.forEach((m, i) => {
        m.ang += dt * TAU / m.c.T;
        const r = m.c.a * c.r; m.mesh.position.set(Math.cos(m.ang) * r, id === 'terra' ? Math.sin(m.ang) * r * 0.09 : 0, -Math.sin(m.ang) * r);
        m.mesh.rotation.y = m.ang + Math.PI; m.mesh.updateMatrixWorld(); m.mesh.getWorldPosition(m.world);
        s.mat.uniforms.uOcc.value[i].set(m.world.x, m.world.y, m.world.z, m.c.r * c.r * s.size);
      });
    }
    belt.rotation.y += dt * speed * TAU / (YEAR * 4.6);
    sunMesh.rotation.y += dt * 0.01;
    return delta;
  }
  function face() { corona.quaternion.copy(camera.quaternion); }
  update(0);
  return { bodies, root, load, update, face, setCurrent: id => { current = id; sharpen(id); }, center, sunR: SUN_R };
}
