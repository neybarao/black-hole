import * as THREE from 'three';
import { TrackballControls } from 'three/addons/controls/TrackballControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import * as S from './shaders.js?v=18';
import { createSolar, SOLAR_ORDER } from './solar.js?v=18';
import { SOLAR_TEXT } from './content-solar.js?v=18';
import { CONTENT as CONTENT_PT, ORDER as DEEP_ORDER } from './content.js?v=18';
import { CONTENT_EN } from './content-en.js?v=18';
import { CONTENT_ES } from './content-es.js?v=18';
import { UI, LANG_NAMES, detectLang } from './i18n.js?v=18';
const LANGS = { pt: { ...CONTENT_PT, ...SOLAR_TEXT.pt }, en: { ...CONTENT_EN, ...SOLAR_TEXT.en }, es: { ...CONTENT_ES, ...SOLAR_TEXT.es } };
const GROUPS = { deep: DEEP_ORDER, solar: SOLAR_ORDER };
const ORDER = [...DEEP_ORDER, ...SOLAR_ORDER];
const groupOf = id => SOLAR_ORDER.includes(id) ? 'solar' : 'deep';
let lang = detectLang();
let CONTENT = LANGS[lang];

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rand = (a, b) => a + Math.random() * (b - a);
const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const easeIO = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const isMobile = matchMedia('(pointer:coarse)').matches || innerWidth < 760;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------------------------------------------------------------- renderer
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
let pixelRatio = Math.min(devicePixelRatio, isMobile ? 1.25 : 1.75);
renderer.setPixelRatio(pixelRatio);
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 30000);
camera.position.set(0, 140, 1400);

// rotação livre em qualquer eixo: no espaço não existe "em cima"
const controls = new TrackballControls(camera, canvas);
controls.rotateSpeed = isMobile ? 2.4 : 2.0;
controls.zoomSpeed = 1.0;
controls.noPan = true;
controls.staticMoving = false;
controls.dynamicDampingFactor = 0.08;
controls.keys = [];
controls.enabled = false;
let autoSpin = false;
const spinQ = new THREE.Quaternion(), spinV = new THREE.Vector3();

const composer = new EffectComposer(renderer);
// a cena é desenhada no segundo alvo; suavização de bordas só nele
const MSAA = isMobile ? 2 : 4;
composer.renderTarget2.samples = MSAA;
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new ShaderPass(S.sanitizeShader));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.7, 0.5, 0.85);
composer.addPass(bloom);
composer.addPass(new OutputPass());

const uTime = { value: 0 };
const uPx = { value: renderer.getPixelRatio() * (innerHeight / 900) };

// ---------------------------------------------------------------- helpers
// textura de brilho calculada (sem o pontilhado de cor que o canvas do Safari aplica em gradientes)
const glowTexture = (() => {
  const N = 128, d = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const r = Math.hypot(x + 0.5 - N / 2, y + 0.5 - N / 2) / (N / 2);
    const v = r >= 1 ? 0 : Math.exp(-r * r * 9) * 0.75 + Math.exp(-r * r * 3) * 0.18 + (1 - r) * 0.07;
    const i = (y * N + x) * 4, c = Math.round(Math.min(1, v) * 255);
    d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = c;
  }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
})();

// estrela com os raios de difração do James Webb: seis fortes, dois fracos na horizontal
const spikeTexture = (() => {
  const N = 256, d = new Uint8Array(N * N * 4), arms = [[90, 1], [30, 1], [150, 1], [0, 0.45]].map(([a, k]) => [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180), k]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const X = (x + 0.5) / N * 2 - 1, Y = (y + 0.5) / N * 2 - 1, r = Math.hypot(X, Y);
    let v = Math.exp(-r * r * 900) * 1.3 + Math.exp(-r * 13) * 0.32;
    for (const [c, s, k] of arms) { const off = Math.abs(X * s - Y * c); v += k * Math.exp(-off * 130) * Math.exp(-r * 4.6) * Math.max(0, 1 - r) * 0.85; }
    const i = (y * N + x) * 4; d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = Math.round(Math.min(1, r >= 1 ? 0 : v) * 255);
  }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
})();

function glowSprite(color, size, intensity = 1) {
  const m = new THREE.SpriteMaterial({ map: glowTexture, color: new THREE.Color(color).multiplyScalar(intensity), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
  const s = new THREE.Sprite(m); s.scale.set(size, size, 1); return s;
}

function makePoints(pos, col, size, { additive = true, alpha = 1, sharp = 14, spin = 0, max = 6 } = {}) {
  const n = size.length;
  const g = new THREE.BufferGeometry();
  const seed = new Float32Array(n); for (let i = 0; i < n; i++) seed[i] = Math.random();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('size', new THREE.Float32BufferAttribute(size, 1));
  g.setAttribute('seed', new THREE.Float32BufferAttribute(seed, 1));
  const m = new THREE.ShaderMaterial({
    vertexShader: S.pointsVert, fragmentShader: S.pointsFrag,
    uniforms: { uTime, uPx, uAlpha: { value: alpha }, uSharp: { value: sharp }, uSpin: { value: spin }, uMax: { value: max } },
    transparent: true, depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending
  });
  const p = new THREE.Points(g, m); p.frustumCulled = false; return p;
}

function starMaterial({ c1, c2, c3, scale, gain, limb }) {
  return new THREE.ShaderMaterial({
    vertexShader: S.starVert, fragmentShader: S.starFrag,
    uniforms: { uTime, uC1: { value: V(...c1) }, uC2: { value: V(...c2) }, uC3: { value: V(...c3) }, uScaleN: { value: scale }, uGain: { value: gain }, uLimb: { value: limb } }
  });
}

function glowShell(center, r, width, color, pow = 2.2, scale = 1) {
  const m = new THREE.ShaderMaterial({
    vertexShader: S.glowVert, fragmentShader: S.glowFrag,
    uniforms: { uCenter: { value: center }, uR: { value: r }, uW: { value: width }, uColor: { value: V(...color).multiplyScalar(scale) }, uPow: { value: pow } },
    side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r + width, 64, 32), m);
  mesh.position.copy(center); return mesh;
}

const marker = (parent, x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); parent.add(o); return o; };

// ---------------------------------------------------------------- céu
// O mapa é equatorial. No sistema solar, o plano das órbitas é a eclíptica de verdade, então as
// constelações aparecem onde estariam; no espaço profundo o céu gira para o centro da galáxia ficar ao fundo.
const black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, THREE.RGBAFormat); black.needsUpdate = true;
const skyU = { uSkyM: { value: new THREE.Matrix3() }, uMilky: { value: black }, uStarMap: { value: black } };
const SKY_SOLAR = (() => {
  const e = 23.4393 * Math.PI / 180, c = Math.cos(e), s = Math.sin(e);
  // equatorial → eclíptica → cena (x, z, −y)
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().set(1, 0, 0, 0, 0, -s, c, 0, 0, -c, -s, 0, 0, 0, 0, 1));
})();
const SKY_DEEP = (() => {
  // centro da galáxia (AR 266,4°, dec −28,9°) atrás do buraco negro, com a faixa na diagonal
  const at = (ra, de) => { ra *= Math.PI / 180; de *= Math.PI / 180; return V(Math.cos(de) * Math.cos(ra), Math.cos(de) * Math.sin(ra), Math.sin(de)); };
  const gc = at(266.4, -28.94), gn = at(192.86, 27.13), third = V().crossVectors(gn, gc);
  const tgt = V(0.34, 0.20, -1).normalize(), up = V(0.62, 1, 0).addScaledVector(tgt, -V(0.62, 1, 0).dot(tgt)).normalize(), t3 = V().crossVectors(up, tgt);
  const a = new THREE.Matrix4().makeBasis(gc, gn, third), b = new THREE.Matrix4().makeBasis(tgt, up, t3);
  return new THREE.Quaternion().setFromRotationMatrix(b.multiply(a.transpose()));
})();
const skyQ = SKY_DEEP.clone(), skyM4 = new THREE.Matrix4();
const starsG = new THREE.Group(); starsG.renderOrder = -9; scene.add(starsG);
function updateSky(dt) {
  const goal = current && bodies[current].solar ? SKY_SOLAR : SKY_DEEP;
  if (reduceMotion || skyQ.angleTo(goal) < 1e-3) skyQ.copy(goal); else skyQ.slerp(goal, 1 - Math.exp(-dt * 1.6));
  starsG.quaternion.copy(skyQ); starsG.position.copy(camera.position);
  skyU.uSkyM.value.setFromMatrix4(skyM4.makeRotationFromQuaternion(skyQ)).transpose();
}
{
  const base = new URL('../img/sky/', import.meta.url).href;
  const tex = (f, u) => new THREE.TextureLoader().load(base + f, t => { t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; u.value = t; });
  tex(isMobile ? 'via-lactea-2k.webp' : 'via-lactea-4k.webp', skyU.uMilky);
  tex('estrelas-mapa.webp', skyU.uStarMap);
  // 9 mil estrelas do catálogo Hipparcos/Tycho: direção (3×int16), brilho e cor (4×uint8)
  fetch(base + 'estrelas.bin').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(buf => {
    const v = new DataView(buf), n = buf.byteLength / 10, pos = new Float32Array(n * 3), mag = new Float32Array(n), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 3; k++) { pos[i * 3 + k] = v.getInt16(i * 10 + k * 2, true) / 32767 * 11000; col[i * 3 + k] = v.getUint8(i * 10 + 7 + k) / 255; }
      mag[i] = v.getUint8(i * 10 + 6) / 255;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('mag', new THREE.BufferAttribute(mag, 1)); g.setAttribute('tint', new THREE.BufferAttribute(col, 3));
    const p = new THREE.Points(g, new THREE.ShaderMaterial({ vertexShader: S.starsVert, fragmentShader: S.starsFrag, uniforms: { uPx }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    p.frustumCulled = false; p.renderOrder = -9; starsG.add(p);
  }).catch(() => {});
}
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(12000, 64, 32),
  new THREE.ShaderMaterial({ vertexShader: S.skyVert, fragmentShader: S.skyFrag, uniforms: { ...skyU, uStarK: { value: 0 } }, side: THREE.BackSide, depthWrite: false })
);
sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);

// o sistema solar fica longe dos demais corpos: de lá, o céu é só o fundo de estrelas
const SOLAR_CENTER = V(300, -2300, 3100);

// estrelas próximas: só aparecem durante a viagem, para dar a sensação de velocidade
let nearStars;
{
  const n = isMobile ? 2500 : 5000, pos = [], col = [], size = [];
  for (let i = 0; i < n; i++) {
    const d = V(gauss(), gauss(), gauss()).normalize().multiplyScalar(rand(600, 5000));
    if (d.distanceTo(SOLAR_CENTER) < 700) continue;
    pos.push(d.x, d.y, d.z);
    const warm = Math.random();
    col.push(...(warm < 0.3 ? [1.4, 1.0, 0.75] : warm < 0.8 ? [1.2, 1.2, 1.3] : [0.8, 0.95, 1.6]));
    size.push(rand(1.5, 4.5));
  }
  nearStars = makePoints(pos, col, size, { sharp: 30, max: 3.5, alpha: 0.5 }); scene.add(nearStars);
}

// ---------------------------------------------------------------- corpos
const bodies = {};
// de cada corpo, só o que está em foco (e o de partida, durante a viagem) é desenhado
const owned = {}, claimed = new Set(scene.children);
const own = id => { owned[id] = scene.children.filter(o => !claimed.has(o)); owned[id].forEach(o => claimed.add(o)); };

// ---- Buraco negro
{
  const c = V(0, 0, 0), s = 2.2, R = 22;
  const mat = new THREE.ShaderMaterial({
    vertexShader: S.bhVert, fragmentShader: S.bhFrag, side: THREE.BackSide,
    uniforms: { uCenter: { value: c }, uScale: { value: s }, uRadius: { value: R }, uTime, ...skyU, uStarK: { value: 0.75 } },
    defines: { STEPS: isMobile ? 110 : 180, STEPK: isMobile ? '0.14' : '0.09' }
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(R * s, 64, 32), mat);
  mesh.position.copy(c); scene.add(mesh);
  const tmp = V();
  // eixo do disco projetado no plano da tela: é para onde a imagem da parte de trás do disco se curva
  const du = V(), dv = V(); let diskUpLen = 1;
  const diskUp = () => {
    dv.copy(camera.position).sub(c).normalize();
    du.set(0, 1, 0).addScaledVector(dv, -dv.y);
    diskUpLen = du.length();
    if (diskUpLen < 1e-3) return du.setFromMatrixColumn(camera.matrixWorld, 1);
    // visto por baixo, a imagem da parte de trás do disco aparece do outro lado
    return du.divideScalar(dv.y < 0 ? -diskUpLen : diskUpLen);
  };
  const approachAngle = () => { tmp.copy(camera.position).sub(c); return Math.atan2(tmp.x, -tmp.z); };
  bodies['buraco-negro'] = {
    center: c, dir: V(0, 0.11, 1), dist: 46, min: 10, max: 600,
    occluders: [[c, 1.2 * s]],
    spots: {
      shadow: () => c.clone(),
      ring: () => c.clone().addScaledVector(diskUp(), 2.75 * s),
      lens: () => { const u = diskUp(); return diskUpLen < 0.45 ? null : c.clone().addScaledVector(u, 4.9 * s); },
      disk: () => { const a = approachAngle() + Math.PI; return c.clone().add(V(Math.cos(a), 0, Math.sin(a)).multiplyScalar(10.5 * s)); },
      doppler: () => { const a = approachAngle(); return c.clone().add(V(Math.cos(a), 0, Math.sin(a)).multiplyScalar(7 * s)); }
    }
  };
}

own('buraco-negro');
// ---- Pulsar
{
  const c = V(320, 40, -220);
  const g = new THREE.Group(); g.position.copy(c); scene.add(g);
  const spin = new THREE.Group(); g.add(spin);
  const tilt = new THREE.Group(); tilt.rotation.z = 0.55; spin.add(tilt);
  const star = new THREE.Mesh(new THREE.SphereGeometry(1.6, 64, 32), starMaterial({ c1: [0.18, 0.28, 0.8], c2: [0.55, 0.72, 1.35], c3: [1.1, 1.25, 1.8], scale: 3.5, gain: 0.85, limb: 0.5 }));
  spin.add(star);
  g.add(glowSprite('#7fa8ff', 10, 0.7));
  g.add(glowSprite('#5a6fd8', 40, 0.25));
  const flash = glowSprite('#d8e6ff', 55, 1.3); flash.material.opacity = 0; g.add(flash);

  const beamMat = (color, soft) => new THREE.ShaderMaterial({
    vertexShader: S.beamVert, fragmentShader: S.beamFrag,
    uniforms: { uTime, uColor: { value: V(...color) }, uSoft: { value: soft } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
  });
  const core = new THREE.CylinderGeometry(0.15, 2.2, 95, 48, 1, true); core.translate(0, -47.5, 0);
  const halo = new THREE.CylinderGeometry(0.4, 6.5, 95, 48, 1, true); halo.translate(0, -47.5, 0);
  const coreM = beamMat([0.7, 0.82, 1.5], 3.0), haloM = beamMat([0.22, 0.3, 0.95], 2.2);
  for (const flip of [0, Math.PI]) {
    const a = new THREE.Mesh(core, coreM), h = new THREE.Mesh(halo, haloM);
    a.rotation.x = h.rotation.x = flip; tilt.add(a, h);
  }
  for (const y of [2.2, -2.2]) { const s = glowSprite('#bcd0ff', 5, 1.0); s.position.y = y; tilt.add(s); }

  const lineMat = new THREE.ShaderMaterial({
    vertexShader: S.lineVert, fragmentShader: S.lineFrag,
    uniforms: { uTime, uColor: { value: V(0.35, 0.6, 1.3) } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
  for (let k = 0; k < 8; k++) {
    const phi = k / 8 * Math.PI * 2;
    for (const L of [4.5, 7.5, 12.5]) {
      const tmin = Math.asin(Math.sqrt(1.6 / L)), pts = [], prog = [];
      for (let i = 0; i <= 80; i++) {
        const th = tmin + (Math.PI - 2 * tmin) * i / 80, r = L * Math.sin(th) ** 2;
        pts.push(r * Math.sin(th) * Math.cos(phi), r * Math.cos(th), r * Math.sin(th) * Math.sin(phi));
        prog.push(i / 80 + k * 0.13);
      }
      const lg = new THREE.BufferGeometry();
      lg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      lg.setAttribute('prog', new THREE.Float32BufferAttribute(prog, 1));
      tilt.add(new THREE.Line(lg, lineMat));
    }
  }
  const axisGeo = new THREE.BufferGeometry().setFromPoints([V(0, -16, 0), V(0, 16, 0)]);
  g.add(new THREE.Line(axisGeo, new THREE.LineDashedMaterial({ color: 0x8fa3c8, dashSize: 0.8, gapSize: 0.6, transparent: true, opacity: 0.45 })).computeLineDistances());

  // nebulosa de vento do pulsar, inspirada no Caranguejo: anéis equatoriais, névoa em toro e jatos polares
  const wind = new THREE.Group(); g.add(wind);
  const q = isMobile ? 0.5 : 1;
  {
    const pos = [], col = [], size = [];
    [[6.5, 1400, [0.75, 0.9, 1.5]], [10.5, 1600, [0.5, 0.65, 1.3]], [15.5, 1800, [0.55, 0.45, 1.2]]].forEach(([R, n, c]) => {
      for (let i = 0; i < n * q; i++) {
        const a = Math.random() * Math.PI * 2, r = R + gauss() * R * 0.035 + Math.sin(a * 5) * 0.4;
        pos.push(Math.cos(a) * r, gauss() * 0.25, Math.sin(a) * r);
        const k = rand(0.5, 1.1); col.push(c[0] * k, c[1] * k, c[2] * k); size.push(rand(0.6, 1.5));
      }
    });
    wind.add(makePoints(pos, col, size, { alpha: 0.7, sharp: 22, max: 3 }));
  }
  {
    const pos = [], col = [], size = [];
    for (let i = 0; i < 3500 * q; i++) {
      const a = Math.random() * Math.PI * 2, r = 4 + Math.abs(gauss()) * 9;
      pos.push(Math.cos(a) * r, gauss() * (0.6 + r * 0.08), Math.sin(a) * r);
      const t = Math.random(); col.push(0.25 + t * 0.3, 0.28 + t * 0.2, 0.85); size.push(rand(0.8, 2));
    }
    wind.add(makePoints(pos, col, size, { alpha: 0.28, sharp: 18, max: 4.5 }));
  }
  {
    const pos = [], col = [], size = [];
    for (let i = 0; i < 1600 * q; i++) {
      const sgn = Math.random() < 0.65 ? 1 : -1, t = Math.random(), y = 2 + t * 13;
      const sp = 0.25 + t * 1.3, bend = t * t * 2.2;
      pos.push(gauss() * sp + bend * sgn, y * sgn, gauss() * sp);
      col.push(0.6, 0.75, 1.5); size.push(rand(0.6, 1.4));
    }
    g.add(makePoints(pos, col, size, { alpha: 0.6, sharp: 22, max: 3 }));
  }

  const beamMk = marker(tilt, 0, 30, 0), fieldMk = marker(tilt, 12.5, 0, 0), axisMk = marker(g, 0, 15, 0);
  const beamDir = V(), toCam = V();
  bodies['pulsar'] = {
    center: c, dir: V(0.9, 0.25, 1), dist: 42, min: 6, max: 400,
    occluders: [[c, 1.6]],
    spots: {
      star: ({ up }) => c.clone().addScaledVector(up, 2.8),
      beam: () => beamMk.getWorldPosition(V()),
      axis: () => axisMk.getWorldPosition(V()),
      field: () => fieldMk.getWorldPosition(V())
    },
    update(t) {
      spin.rotation.y = t * (Math.PI * 2 / 2.8);
      wind.rotation.y = t * 0.05;
      tilt.updateMatrixWorld();
      beamDir.set(0, 1, 0).transformDirection(tilt.matrixWorld);
      toCam.copy(camera.position).sub(c).normalize();
      const d = Math.abs(beamDir.dot(toCam));
      flash.material.opacity = smooth(0.94, 0.995, d);
    }
  };
}

own('pulsar');
// ---- Betelgeuse
{
  const c = V(-520, -40, -360), R = 40;
  const g = new THREE.Group(); g.position.copy(c); scene.add(g);
  const star = new THREE.Mesh(new THREE.SphereGeometry(R, 128, 64), starMaterial({ c1: [0.3, 0.035, 0.01], c2: [1.35, 0.26, 0.05], c3: [2.2, 0.85, 0.28], scale: 2.1, gain: 1.15, limb: 0.6 }));
  g.add(star);
  scene.add(glowShell(c, R * 0.985, R * 1.1, [1.0, 0.28, 0.07], 2.4, 0.85));

  const dustG = new THREE.Group(); g.add(dustG);
  const bias = V(0.4, -0.8, 0.45).normalize();
  const n = isMobile ? 4000 : 8000, pd = [], cd = [], sd = [], pl = [], cl = [], sl = [];
  for (let i = 0; i < n; i++) {
    const d = V(gauss(), gauss(), gauss()).normalize();
    if (d.dot(bias) < Math.random() * 1.6 - 0.75) continue;
    const r = R * (1.08 + Math.abs(gauss()) * 0.7);
    const p = d.multiplyScalar(r);
    if (Math.random() < 0.2) { pd.push(p.x, p.y, p.z); cd.push(0.1, 0.04, 0.025); sd.push(rand(16, 46)); }
    else if (Math.random() < 0.5) { pl.push(p.x, p.y, p.z); cl.push(1.0, 0.42, 0.15); sl.push(rand(3, 8)); }
  }
  const dark = makePoints(pd, cd, sd, { additive: false, alpha: 0.13, sharp: 6, max: 130 }); dark.renderOrder = 2; dustG.add(dark);
  const lit = makePoints(pl, cl, sl, { alpha: 0.25, max: 2.6 }); lit.renderOrder = 3; dustG.add(lit);

  // órbita de Júpiter em escala (raio ~800 R☉ → 1 UA ≈ 10,75 unidades)
  const jr = 5.2 * 10.75, ring = [];
  for (let i = 0; i <= 256; i++) { const a = i / 256 * Math.PI * 2; ring.push(V(Math.cos(a) * jr, 0, Math.sin(a) * jr)); }
  const ringG = new THREE.Group(); ringG.rotation.set(0.32, 0, 0.12); g.add(ringG);
  ringG.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(ring), new THREE.LineDashedMaterial({ color: 0xa9c0e8, dashSize: 2, gapSize: 1.5, transparent: true, opacity: 0.55 })).computeLineDistances());
  const jup = new THREE.Mesh(new THREE.SphereGeometry(0.9, 24, 12), new THREE.MeshBasicMaterial({ color: 0xd8c3a0 }));
  ringG.add(jup);
  const dustMk = marker(dustG, ...bias.clone().multiplyScalar(R * 1.55).toArray());
  const e1 = V(), e2 = V(), tmp = V();
  bodies['betelgeuse'] = {
    center: c, dir: V(0.35, 0.18, 1), dist: 150, min: 55, max: 700,
    occluders: [[c, R]],
    spots: {
      cells: ({ up, toCam }) => c.clone().add(tmp.copy(toCam).addScaledVector(up, 0.9).normalize().multiplyScalar(R * 1.01)),
      dust: () => dustMk.getWorldPosition(V()),
      glow: ({ right }) => c.clone().addScaledVector(right, R * 1.22),
      jupiter: () => jup.getWorldPosition(V())
    },
    update(t, cam) {
      dustG.rotation.y = t * 0.01;
      // Júpiter acompanha o ponto do anel mais à direita da tela, para o rótulo ficar legível
      ringG.updateMatrixWorld();
      e1.set(1, 0, 0).transformDirection(ringG.matrixWorld);
      e2.set(0, 0, 1).transformDirection(ringG.matrixWorld);
      const a = Math.atan2(e2.dot(cam.right), e1.dot(cam.right));
      jup.position.set(Math.cos(a) * jr, 0, Math.sin(a) * jr);
    }
  };
}

own('betelgeuse');
// ---- Anã branca + Terra em escala
{
  const c = V(260, -70, 380), R = 1.8;
  const g = new THREE.Group(); g.position.copy(c); scene.add(g);
  g.add(new THREE.Mesh(new THREE.SphereGeometry(R, 64, 32), starMaterial({ c1: [0.35, 0.45, 0.8], c2: [0.7, 0.8, 1.15], c3: [1.15, 1.25, 1.6], scale: 3.2, gain: 0.8, limb: 0.55 })));
  g.add(glowSprite('#b9d0ff', 9, 0.45));
  scene.add(glowShell(c, R * 0.98, R * 1.6, [0.55, 0.72, 1.2], 3.5, 0.3));

  const earthMat = new THREE.ShaderMaterial({ vertexShader: S.earthVert, fragmentShader: S.earthFrag, uniforms: { uMap: { value: null }, uData: { value: null }, uLight: { value: c } } });
  for (const [file, key, srgb] of [['terra-2k.webp', 'uMap', true], ['terra-dados.jpg', 'uData', false]]) new THREE.TextureLoader().load(new URL(`../img/planets/${file}`, import.meta.url).href, t => {
    if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; earthMat.uniforms[key].value = t;
  });
  const earth = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 32), earthMat);
  earth.position.set(12, 0.8, -3); earth.rotation.z = 0.41; g.add(earth);

  const shell = new THREE.Group(); g.add(shell);
  {
    const n = isMobile ? 7000 : 16000, pos = [], col = [], size = [];
    for (let i = 0; i < n; i++) {
      const d = V(gauss(), gauss() * 1.25, gauss()).normalize();
      const wav = Math.sin(d.x * 7 + d.y * 5) * 2.2 + Math.sin(d.z * 9 - d.y * 3) * 1.4;
      const inner = Math.random() < 0.45;
      const r = (inner ? 24 : 31) + wav + gauss() * (inner ? 0.6 : 1.0);
      const p = d.multiplyScalar(r); p.y *= 1.2;
      pos.push(p.x, p.y, p.z);
      const c = inner ? [0.2, 0.75, 0.8] : (Math.random() < 0.7 ? [0.95, 0.32, 0.42] : [0.55, 0.4, 0.95]);
      const k = rand(0.5, 1.2); col.push(c[0] * k, c[1] * k, c[2] * k); size.push(rand(0.7, 1.8));
    }
    shell.add(makePoints(pos, col, size, { alpha: 1, sharp: 16, max: 3.2 }));
    const hp = [], hc = [], hs = [];
    for (let i = 0; i < 900; i++) {
      const d = V(gauss(), gauss() * 1.25, gauss()).normalize().multiplyScalar(rand(18, 33)); d.y *= 1.2;
      hp.push(d.x, d.y, d.z); const t = Math.random() < 0.5; hc.push(t ? 0.1 : 0.5, t ? 0.45 : 0.15, t ? 0.5 : 0.3); hs.push(rand(40, 75));
    }
    shell.add(makePoints(hp, hc, hs, { alpha: 0.012, sharp: 5, max: 420 }));
  }
  const tmp = V();
  bodies['ana-branca'] = {
    center: c, dir: V(-0.55, 0.15, 1), dist: 21, min: 5, max: 260,
    occluders: [[c, R], [earth.getWorldPosition(V()), R]],
    spots: {
      star: ({ up }) => c.clone().addScaledVector(up, 3.0),
      earth: ({ up }) => earth.getWorldPosition(V()).addScaledVector(up, 3.0),
      shell: ({ up, right }) => c.clone().add(tmp.copy(right).add(up).normalize().multiplyScalar(30))
    },
    update(t) { earth.rotation.y = t * 0.08; shell.rotation.y = t * 0.006; }
  };
}

own('ana-branca');
// ---- Berçário estelar (volume calculado por raio)
const nebulaSteps = { value: isMobile ? 36 : 64 };
{
  const c = V(-380, 160, 560), R = 170;
  const g = new THREE.Group(); g.position.copy(c); scene.add(g);
  const mat = new THREE.ShaderMaterial({
    vertexShader: S.bhVert, fragmentShader: S.nebulaFrag,
    uniforms: { uCenter: { value: c }, uR: { value: R }, uTime, uSteps: nebulaSteps },
    side: THREE.BackSide, transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor
  });
  const vol = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 32), mat); vol.renderOrder = 1; g.add(vol);

  const sp = [], sc = [], ss = [];
  for (let i = 0; i < 140; i++) {
    sp.push(gauss() * 75, 30 + gauss() * 40, gauss() * 45 + 25);
    const k = rand(1.2, 3.2); sc.push(0.9 * k, 0.95 * k, 1.2 * k); ss.push(rand(1.5, 4));
  }
  const stars = makePoints(sp, sc, ss, { sharp: 40, max: 3.5 }); stars.renderOrder = 4; g.add(stars);
  const hot = [V(-10, 75, 40), V(45, 62, 30), V(-75, 55, 35)];
  const spiked = [...hot.map(h => [h, 62]), [V(82, 18, 60), 26], [V(-104, 6, 55), 30], [V(20, 98, 20), 24], [V(98, 70, 10), 20], [V(-46, 100, 30), 22]];
  for (const [h, size] of spiked) { const s = glowSprite('#d6e6ff', size, 1.5); s.material.map = spikeTexture; s.position.copy(h); s.renderOrder = 5; g.add(s); }
  const pilMk = marker(g, -30, 46, 8), starMk = marker(g, hot[0].x, hot[0].y, hot[0].z), gasMk = marker(g, 70, 30, -20);
  bodies['nebulosa'] = {
    center: c, dir: V(0.2, 0.12, 1), dist: 290, min: 40, max: 900, occluders: [],
    spots: { pillars: () => pilMk.getWorldPosition(V()), stars: () => starMk.getWorldPosition(V()), gas: () => gasMk.getWorldPosition(V()) },
    update(t) { g.rotation.y = Math.sin(t * 0.03) * 0.05; }
  };
}

own('nebulosa');
// ---- Galáxia espiral
{
  const c = V(200, 700, -1300), R = 330, K = 3.3, SPIN = 0.02;
  const g = new THREE.Group(); g.position.copy(c); g.rotation.set(-0.45, 0, 0.18); scene.add(g);
  const armAngle = (arm, r) => arm * Math.PI + K * Math.log(1 + r / 22);
  const N = isMobile ? 32000 : 85000, p = [], col = [], sz = [];
  const warm = [1.0, 0.8, 0.55], blue = [0.55, 0.72, 1.0];
  for (let i = 0; i < N; i++) {
    const roll = Math.random();
    if (roll < 0.16) {
      const d = V(gauss(), gauss() * 0.55, gauss()).multiplyScalar(26);
      p.push(d.x, d.y, d.z);
      const k = rand(0.7, 1.3); col.push(warm[0] * k * 1.2, warm[1] * k * 1.15, warm[2] * k);
      sz.push(rand(1.8, 3.6)); continue;
    }
    const r = Math.min(-Math.log(1 - Math.random() * 0.985) * R / 4.2 + 8, R * 1.1);
    const inArm = roll < 0.78;
    const th = inArm ? armAngle(Math.floor(Math.random() * 2), r) + gauss() * 0.12 : Math.random() * Math.PI * 2;
    const spread = inArm ? 5 + r * 0.09 : 4;
    const x = Math.cos(th) * r + gauss() * spread, z = Math.sin(th) * r + gauss() * spread;
    const y = gauss() * (2.5 + 7 * Math.exp(-r / 55));
    p.push(x, y, z);
    const t = smooth(0.04, 0.45, r / R);
    const k = rand(0.55, 1.1) * (inArm ? 1.1 : 0.7);
    if (inArm && Math.random() < 0.03 && r > 40) { col.push(1.3, 0.38, 0.55); sz.push(rand(3.5, 6)); continue; }
    col.push((warm[0] + (blue[0] - warm[0]) * t) * k, (warm[1] + (blue[1] - warm[1]) * t) * k, (warm[2] + (blue[2] - warm[2]) * t) * k);
    sz.push(rand(1.4, 3.2));
  }
  g.add(makePoints(p, col, sz, { alpha: 0.5, sharp: 24, spin: SPIN, max: 2.6 }));
  const ND = isMobile ? 7000 : 18000, dp = [], dc = [], ds = [];
  for (let i = 0; i < ND; i++) {
    const r = 25 + Math.random() * R * 0.85, th = armAngle(Math.floor(Math.random() * 2), r) - 0.2 + gauss() * 0.06;
    dp.push(Math.cos(th) * r + gauss() * 4, gauss() * 1.4, Math.sin(th) * r + gauss() * 4);
    dc.push(0.05, 0.035, 0.03); ds.push(rand(5, 10));
  }
  const dustP = makePoints(dp, dc, ds, { additive: false, alpha: 0.10, sharp: 9, spin: SPIN, max: 8 }); dustP.renderOrder = 2; g.add(dustP);
  const diskMat = new THREE.ShaderMaterial({
    vertexShader: S.galaxyVert, fragmentShader: S.galaxyFrag,
    uniforms: { uTime, uR: { value: R }, uK: { value: K }, uSpin: { value: SPIN } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
  });
  const diskGeo = new THREE.PlaneGeometry(R * 2.4, R * 2.4, 1, 1); diskGeo.rotateX(-Math.PI / 2);
  const diskMesh = new THREE.Mesh(diskGeo, diskMat); diskMesh.renderOrder = 0; g.add(diskMesh);
  g.add(glowSprite('#ffd9a8', 120, 0.12));
  g.add(glowSprite('#fff1dc', 22, 0.4));
  const mkBase = [[0, 0], [R * 0.36, 1], [R * 0.55, 0]].map(([r, arm]) => { const th = armAngle(arm, r); return [Math.cos(th) * r, Math.sin(th) * r, r]; });
  const mks = mkBase.map(([x, z]) => marker(g, x, 0, z));
  const bulgeMk = marker(g, 0, 26, 0);
  bodies['galaxia'] = {
    center: c, dir: V(0.25, 1.9, 0.9), dist: 640, min: 120, max: 2200, occluders: [],
    spots: {
      core: () => mks[0].getWorldPosition(V()),
      bulge: () => bulgeMk.getWorldPosition(V()),
      arm: () => mks[1].getWorldPosition(V()),
      sun: () => mks[2].getWorldPosition(V())
    },
    update(t) {
      mkBase.forEach(([x, z, r], i) => {
        const a = -t * SPIN * 18 / (r + 25), cs = Math.cos(a), sn = Math.sin(a);
        mks[i].position.set(cs * x + sn * z, 0, -sn * x + cs * z);
      });
    }
  };
}


own('galaxia');
// ---- Sistema solar
const solar = createSolar({ hd: !isMobile && renderer.capabilities.maxTextureSize >= 8192, scene, camera, renderer, uTime, center: SOLAR_CENTER, isMobile, makePoints, glowSprite });
Object.assign(bodies, solar.bodies);
let solarWarm = false;
function warmSolar() {
  if (solarWarm) return;
  solarWarm = true; solar.load();
  // compila os shaders no mesmo alvo do composer, para a viagem não engasgar
  const vis = solar.root.visible; solar.root.visible = true;
  renderer.setRenderTarget(composer.renderTarget1); renderer.compile(scene, camera); renderer.setRenderTarget(null);
  solar.root.visible = vis;
}

// ---------------------------------------------------------------- squircle (superelipse) para o vidro líquido
function squirclePath(w, h, r, inset = 0, n = 4.6) {
  r = Math.max(0, Math.min(r, w / 2, h / 2) - inset);
  const x0 = inset, y0 = inset, x1 = w - inset, y1 = h - inset, f = v => Math.sign(v) * Math.abs(v) ** (2 / n);
  const cs = [[x1 - r, y0 + r, -0.5], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 0.5], [x0 + r, y0 + r, 1]];
  let d = '';
  for (const [cx, cy, a0] of cs) for (let i = 0; i <= 14; i++) {
    const t = (a0 + i / 28) * Math.PI;
    d += (d ? 'L' : 'M') + (cx + r * f(Math.cos(t))).toFixed(2) + ' ' + (cy + r * f(Math.sin(t))).toFixed(2);
  }
  return d + 'Z';
}
let rimId = 0;
const squircleRO = new ResizeObserver(entries => {
  for (const e of entries) {
    const el = e.target, w = el.offsetWidth, h = el.offsetHeight;
    if (!w || !h) continue;
    const r = +el.dataset.r * (innerWidth < 760 ? 0.85 : 1);
    // a forma vem só do clip-path; um border-radius circular por baixo deixaria o desfoque com outro canto
    el.style.clipPath = `path('${squirclePath(w, h, r)}')`;
    el.style.borderRadius = '0';
    const svg = el.querySelector(':scope > .rim');
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.querySelector('.p1').setAttribute('d', squirclePath(w, h, r, 0.75));
    svg.querySelector('.p2').setAttribute('d', squirclePath(w, h, r, 2.5));
    svg.querySelector('.p3').setAttribute('d', squirclePath(w, h, r, 0));
  }
});
document.querySelectorAll('.lg').forEach(el => {
  const id = 'rim' + rimId++;
  el.insertAdjacentHTML('beforeend', `<svg class="rim" aria-hidden="true" preserveAspectRatio="none"><defs>
    <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ece6ff" stop-opacity=".85"/><stop offset=".3" stop-color="#b3a4ff" stop-opacity=".22"/><stop offset=".62" stop-color="#7c5cff" stop-opacity=".12"/><stop offset="1" stop-color="#8fa8ff" stop-opacity=".6"/></linearGradient>
    <filter id="${id}f" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="9"/></filter>
    <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9bdff" stop-opacity=".18"/><stop offset=".5" stop-color="#7c5cff" stop-opacity=".04"/><stop offset="1" stop-color="#7c5cff" stop-opacity=".3"/></linearGradient></defs>
    <path class="p3" fill="none" stroke="#7c5cff" stroke-opacity=".5" stroke-width="22" filter="url(#${id}f)"/><path class="p2" fill="none" stroke="url(#${id}b)" stroke-width="3"/><path class="p1" fill="none" stroke="url(#${id})" stroke-width="1.5"/></svg>`);
  squircleRO.observe(el);
});

// ---------------------------------------------------------------- UI
const $ = s => document.querySelector(s);
const T = k => UI[lang][k] ?? UI.pt[k];
const panel = $('#panel'), chips = $('#chips'), spotsEl = $('#spots'), pop = $('#pop');
let labelSize = null, leaving = null;
let current = null, flight = null, tab = 'how', lastInteract = performance.now();

function renderChips() {
  const group = groupOf(current || startId);
  document.querySelectorAll('#groups button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === group));
  chips.dataset.g = group;
  chips.innerHTML = GROUPS[group].map(id => `<button class="chip${id === current ? ' on' : ''}" data-id="${id}"><i class="orb" aria-hidden="true"></i><span>${CONTENT[id].name}</span><small>${CONTENT[id].type}</small></button>`).join('');
}

function applyLang(l) {
  lang = l; CONTENT = LANGS[l];
  try { localStorage.setItem('horizon-lang', l); } catch (e) {}
  document.documentElement.lang = l === 'pt' ? 'pt-BR' : l;
  document.title = T('title');
  $('#meta-desc')?.setAttribute('content', T('desc'));
  document.querySelectorAll('[data-i18n]').forEach(el => el.textContent = T(el.dataset.i18n));
  document.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', T(el.dataset.i18nAria)); el.title = T(el.dataset.i18nAria); });
  $('#lang').textContent = l.toUpperCase();
  document.querySelectorAll('.langs [data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l));
  document.querySelectorAll('#lang-menu [data-lang]').forEach(b => b.setAttribute('aria-current', b.dataset.lang === l));
  renderChips();
  if (current) { renderPanel(); buildSpots(); }
}
document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => { applyLang(b.dataset.lang); $('#lang-menu').hidden = true; $('#lang').setAttribute('aria-expanded', 'false'); }));
$('#lang').onclick = e => { e.stopPropagation(); const m = $('#lang-menu'); m.hidden = !m.hidden; e.currentTarget.setAttribute('aria-expanded', !m.hidden); };
document.addEventListener('click', e => { if (!e.target.closest('.lang-wrap')) { $('#lang-menu').hidden = true; $('#lang').setAttribute('aria-expanded', 'false'); } });

// ícones dos cartões de números (órbita, régua, medidor, planeta, estrela)
const NUM_ICONS = [
  '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(-25 12 12)"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M3 16l13-13 5 5-13 13z"/><path d="M7 12l2 2M10 9l2 2M13 6l2 2"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-5"/></svg>',
  '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6"/><path d="M3 15c3-1 15-5 18-7"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M12 3l2.5 6 6.5.5-5 4.2 1.6 6.3L12 16.6 6.4 20l1.6-6.3-5-4.2 6.5-.5z"/></svg>'
];

function renderPanel() {
  const d = CONTENT[current];
  const list = GROUPS[groupOf(current)];
  const ix = String(list.indexOf(current) + 1).padStart(2, '0'), tot = String(list.length).padStart(2, '0');
  $('#credit').hidden = groupOf(current) !== 'solar';
  $('#p-type').innerHTML = `<i class="tb" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"/></svg></i><span class="ix">${ix} / ${tot}</span><span>${d.type}</span>`;
  $('#p-name').textContent = d.name;
  $('#p-intro').textContent = d.intro;
  document.querySelectorAll('.tab').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab));
  const body = $('#p-body');
  if (tab === 'how') body.innerHTML = d.how.map(p => `<p>${p}</p>`).join('');
  else if (tab === 'numbers') body.innerHTML = `<dl class="nums">${d.numbers.map(([k, v], i) => `<div><i class="ni" aria-hidden="true">${NUM_ICONS[i % NUM_ICONS.length]}</i><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  else body.innerHTML = `<ul class="facts">${d.facts.map(f => `<li>${f}</li>`).join('')}</ul>`;
  body.scrollTop = 0;
}

function buildSpots() {
  const d = CONTENT[current], links = bodies[current].links;
  // na visão geral, cada planeta é um atalho para visitá-lo
  spotsEl.innerHTML = Object.keys(bodies[current].spots).map(k => d.spots[k]
    ? `<button class="spot" data-k="${k}"><i></i><span>${d.spots[k][0]}</span></button>`
    : `<button class="spot link" data-k="${k}" data-go="${k}"><i></i><span>${CONTENT[k].name}</span></button>`).join('');
  spotsEl.classList.toggle('links', !!links);
  labelSize = null;
  closePop();
}

function select(id, instant = false) {
  if (!bodies[id]) return;
  leaving = current;
  const newGroup = !current || groupOf(current) !== groupOf(id);
  current = id;
  solar.setCurrent(id);
  if (groupOf(id) === 'solar') warmSolar();
  if (newGroup) renderChips();
  document.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.id === id));
  chips.querySelector(`[data-id="${id}"]`)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: instant ? 'auto' : 'smooth' });
  panel.classList.add('swap');
  setTimeout(() => { renderPanel(); panel.classList.remove('swap'); }, instant ? 0 : 220);
  buildSpots();
  if (location.hash.slice(1) !== id) history.replaceState(null, '', '#' + id);
  flyTo(id, instant);
}

function flyTo(id, instant) {
  const b = bodies[id];
  b.prepare?.();
  const fit = camera.aspect < 1 ? Math.min(1.9, Math.pow(1 / camera.aspect, 0.75)) : 1;
  const endPos = b.center.clone().addScaledVector(b.dir.clone().normalize(), b.dist * fit);
  autoSpin = false;
  if (instant || reduceMotion) {
    camera.position.copy(endPos); controls.target.copy(b.center); camera.up.set(0, 1, 0); camera.lookAt(b.center);
    finishFlight(b); return;
  }
  const startPos = camera.position.clone(), d = startPos.distanceTo(endPos);
  let lift = d * 0.18;
  if (b.solar) {
    // desvia por cima do Sol quando a rota passaria perto dele
    const ab = endPos.clone().sub(startPos), k = clamp(solar.center.clone().sub(startPos).dot(ab) / ab.lengthSq(), 0, 1);
    if (k > 0 && k < 1 && startPos.clone().addScaledVector(ab, k).distanceTo(solar.center) < solar.sunR * 2.6) lift = Math.max(lift, solar.sunR * 7);
  }
  const mid = startPos.clone().lerp(endPos, 0.5).add(V(0, lift, 0));
  flight = { upEnd: V(0, 1, 0), t0: performance.now(), dur: clamp(1600 + d * 1.6, 2200, 5200), startPos, endPos, mid, st: controls.target.clone(), et: b.center, off: endPos.clone().sub(b.center), b };
  controls.enabled = false;
  controls.minDistance = 0; controls.maxDistance = Infinity;
  document.body.classList.add('flying');
}

function finishFlight(b) {
  flight = null;
  camera.fov = 50; camera.updateProjectionMatrix();
  controls.minDistance = b.min; controls.maxDistance = b.max * (camera.aspect < 1 ? 1.6 : 1);
  controls.enabled = true; controls.update();
  document.body.classList.remove('flying');
  lastInteract = performance.now();
}

chips.addEventListener('click', e => { const c = e.target.closest('.chip'); if (c) select(c.dataset.id); });
$('#groups').addEventListener('click', e => { const g = e.target.closest('button')?.dataset.g; if (g && g !== groupOf(current)) select(GROUPS[g][0]); });
const step = k => select(ORDER[(ORDER.indexOf(current) + k + ORDER.length) % ORDER.length]);
$('#prev').onclick = () => step(-1);
$('#next').onclick = () => step(1);
document.querySelectorAll('.tab').forEach(b => b.onclick = () => { tab = b.dataset.tab; renderPanel(); });
$('#more').onclick = () => panel.classList.toggle('open');
$('#info').onclick = () => document.body.classList.toggle('no-panel');
$('#cinema').onclick = () => { document.body.classList.add('cinema'); autoSpin = !reduceMotion; closePop(); };
$('#exit-cinema').onclick = () => { document.body.classList.remove('cinema'); autoSpin = false; };
addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') step(1);
  else if (e.key === 'ArrowLeft') step(-1);
  else if (e.key === 'Escape') { closePop(); document.body.classList.remove('cinema'); if (document.body.classList.contains('photo')) setPhoto(false); }
});
addEventListener('hashchange', () => { const id = location.hash.slice(1); if (id !== current && bodies[id]) select(id); });

const startId = bodies[location.hash.slice(1)] ? location.hash.slice(1) : 'buraco-negro';
applyLang(lang);

// pontos de interesse
let popKey = null;
spotsEl.addEventListener('click', e => {
  const b = e.target.closest('.spot'); if (!b) return;
  e.stopPropagation();
  if (b.dataset.go) return select(b.dataset.go);
  if (popKey === b.dataset.k) return closePop();
  popKey = b.dataset.k;
  const [t, txt] = CONTENT[current].spots[popKey];
  $('#pop-t').textContent = t; $('#pop-x').textContent = txt;
  pop.hidden = false;
  placePop(b);
});
$('#pop-close').onclick = closePop;
canvas.addEventListener('pointerdown', () => { closePop(); lastInteract = performance.now(); autoSpin = document.body.classList.contains('cinema') && !reduceMotion; $('#hint').classList.add('gone'); });
canvas.addEventListener('wheel', () => { autoSpin = document.body.classList.contains('cinema') && !reduceMotion; lastInteract = performance.now(); $('#hint').classList.add('gone'); }, { passive: true });
function closePop() { pop.hidden = true; popKey = null; }
function placePop(btn) {
  if (innerWidth < 760) { pop.style.transform = ''; return; }
  const r = btn.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
  const x = clamp(r.left, 12, innerWidth - w - 12), y = r.bottom + h + 16 > innerHeight - 110 ? r.top - h - 10 : r.bottom + 10;
  pop.style.transform = `translate(${x}px,${y}px)`;
}

// som ambiente gerado na hora
let audio = null;
$('#sound').onclick = () => {
  if (!audio) {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    const buf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate), d = buf.getChannelData(0);
    let last = 0; for (let i = 0; i < d.length; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.2; }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 320;
    const ng = ctx.createGain(); ng.gain.value = 0.5;
    src.connect(lp); lp.connect(ng); ng.connect(master); src.start();
    [55, 82.41, 110, 164.81].forEach((f, i) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.detune.value = rand(-6, 6);
      const gg = ctx.createGain(); gg.gain.value = 0.06 / (i + 1);
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.04 + i * 0.025;
      const lg = ctx.createGain(); lg.gain.value = 0.045 / (i + 1);
      lfo.connect(lg); lg.connect(gg.gain); o.connect(gg); gg.connect(master); o.start(); lfo.start();
    });
    audio = { ctx, master, on: false };
  }
  audio.on = !audio.on; audio.ctx.resume();
  audio.master.gain.setTargetAtTime(audio.on ? 0.55 : 0, audio.ctx.currentTime, 0.8);
  $('#sound').setAttribute('aria-pressed', audio.on);
};


// ---------------------------------------------------------------- modo foto
const RATIOS = { '16:9': [3840, 2160], '9:16': [2160, 3840], '21:9': [5040, 2160] };
let ratio = innerWidth >= innerHeight ? '16:9' : '9:16', photoPaused = false, shooting = false;
const frameEl = $('#frame'), phStatus = $('#ph-status'), shotBtn = $('#ph-shot');
const gl = renderer.getContext();
const maxDim = Math.min(renderer.capabilities.maxTextureSize, gl.getParameter(gl.MAX_RENDERBUFFER_SIZE), ...gl.getParameter(gl.MAX_VIEWPORT_DIMS));
function outSize() {
  let [w, h] = RATIOS[ratio];
  const k = Math.min(1, maxDim / Math.max(w, h));
  return [Math.floor(w * k / 2) * 2, Math.floor(h * k / 2) * 2];
}
function guideRect() {
  const [w, h] = outSize(), a = w / h, small = innerWidth < 760;
  const mx = small ? 12 : 48, top = small ? 56 : 64, bottom = small ? 215 : 120;
  const aw = innerWidth - mx * 2, ah = innerHeight - top - bottom;
  let gw = aw, gh = gw / a; if (gh > ah) { gh = ah; gw = gh * a; }
  return { x: (innerWidth - gw) / 2, y: top + (ah - gh) / 2, w: gw, h: gh };
}
function layoutPhoto() {
  const g = guideRect();
  Object.assign(frameEl.style, { width: g.w + 'px', height: g.h + 'px', transform: `translate(${g.x}px,${g.y}px)` });
  document.querySelectorAll('.ratio').forEach(b => {
    b.setAttribute('aria-checked', b.dataset.r === ratio);
    if (b.dataset.r === ratio) { const [w, h] = outSize(); b.querySelector('small').textContent = `${w}×${h}`; }
  });
}
function setPhoto(on) {
  document.body.classList.toggle('photo', on);
  closePop(); autoSpin = false; lastInteract = performance.now();
  if (on) layoutPhoto();
  else if (photoPaused) $('#ph-pause').click();
}
$('#photo-btn').onclick = () => setPhoto(true);
$('#ph-exit').onclick = () => setPhoto(false);
document.querySelectorAll('.ratio').forEach(b => b.onclick = () => { ratio = b.dataset.r; layoutPhoto(); });
$('#ph-pause').onclick = e => { photoPaused = !photoPaused; e.currentTarget.setAttribute('aria-pressed', photoPaused); };
shotBtn.onclick = shoot;

async function shoot() {
  if (shooting) return;
  shooting = true; shotBtn.disabled = true; phStatus.textContent = T('photoWorking');
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const [W, H] = outSize(), g = guideRect();
  let blob = null;
  try {
    if (isMobile) composer.renderTarget2.samples = 0; // 4K já é nítido e poupa memória
    renderer.setPixelRatio(1); renderer.setSize(W, H, false);
    composer.setPixelRatio(1); composer.setSize(W, H);
    camera.aspect = innerWidth / innerHeight;
    camera.setViewOffset(innerWidth, innerHeight, g.x, g.y, g.w, g.h);
    camera.updateProjectionMatrix();
    uPx.value = (innerHeight / 900) * (H / g.h);
    const prevSteps = nebulaSteps.value; nebulaSteps.value = isMobile ? 64 : 110;
    sky.position.copy(camera.position);
    composer.render();
    const p = new Promise(r => renderer.domElement.toBlob(r, 'image/jpeg', 0.95));
    camera.clearViewOffset(); composer.renderTarget2.samples = MSAA; resize(); nebulaSteps.value = prevSteps;
    blob = await p;
  } catch (err) { camera.clearViewOffset(); composer.renderTarget2.samples = MSAA; resize(); }
  shooting = false; shotBtn.disabled = false;
  if (!blob) { phStatus.textContent = T('photoFail'); setTimeout(() => phStatus.textContent = '', 3500); return; }
  document.body.classList.remove('flash'); void document.body.offsetWidth; document.body.classList.add('flash');
  const name = `horizon-${current}-${W}x${H}.jpg`;
  const file = new File([blob], name, { type: 'image/jpeg' });
  let done = false;
  if (isMobile && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Horizon' }); done = true; }
    catch (e) {
      if (e.name === 'AbortError') done = true;
      else if (e.name === 'NotAllowedError') {
        // o Safari exige um novo toque depois de uma renderização demorada
        const btn = $('#ph-save'); btn.hidden = false; phStatus.textContent = T('photoReady') + ` ${W}×${H}`;
        btn.onclick = async () => { btn.hidden = true; try { await navigator.share({ files: [file], title: 'Horizon' }); } catch (err) {} phStatus.textContent = ''; };
        return;
      }
    }
  }
  if (!done) {
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
  phStatus.textContent = T('photoSaved') + ` ${W}×${H}`;
  setTimeout(() => phStatus.textContent = '', 3000);
}

// ---------------------------------------------------------------- loop
const camBasis = { up: V(), right: V(), toCam: V() };
const proj = V(), seg = V(), oc = V();
function occluded(p, list) {
  seg.copy(p).sub(camera.position); const L = seg.length(); seg.divideScalar(L);
  for (const [c, r] of list) {
    oc.copy(c).sub(camera.position);
    const t = oc.dot(seg); if (t < 0 || t > L - r * 0.05) continue;
    if (oc.lengthSq() - t * t < r * r * 0.98) return true;
  }
  return false;
}

function updateSpots() {
  const b = bodies[current]; if (!b) return;
  const els = spotsEl.children; let i = 0;
  if (b.links) labelSize ??= [...els].map(el => el.querySelector('span').offsetWidth + 34);
  const placed = [];
  for (const k in b.spots) {
    const el = els[i++]; if (!el) break;
    const p = b.spots[k](camBasis);
    if (p) proj.copy(p).project(camera);
    const hidden = !p || flight || proj.z > 1 || Math.abs(proj.x) > 1.05 || Math.abs(proj.y) > 1.05 || (!b.noOcc?.[k] && occluded(p, b.occluders));
    el.classList.toggle('hide', !!hidden);
    if (hidden) continue;
    const x = (proj.x * 0.5 + 0.5) * innerWidth, y = (-proj.y * 0.5 + 0.5) * innerHeight;
    el.style.transform = `translate(${x}px,${y}px)`;
    if (b.links) {
      // esconde o nome que cairia em cima de outro; o ponto continua clicável
      const box = [x - 12, y - 13, x + labelSize[i - 1], y + 13];
      const hit = placed.some(q => box[0] < q[2] && box[2] > q[0] && box[1] < q[3] && box[3] > q[1]);
      el.classList.toggle('mute', hit); placed.push(hit ? [x - 12, y - 13, x + 12, y + 13] : box);
    }
  }
  if (popKey && !pop.hidden && innerWidth >= 760) { const btn = spotsEl.querySelector(`[data-k="${popKey}"]`); if (btn && !btn.classList.contains('hide')) placePop(btn); }
}

// centraliza os corpos no espaço livre: acima do painel no celular; no computador, só o sistema solar, entre a lista e o painel
let shiftX = 0, shiftY = 0;
function updateShift(dt) {
  const cl = document.body.classList;
  let gx = 0, gy = 0;
  if (current && (bodies[current].solar || innerWidth <= 760) && !cl.contains('cinema') && !cl.contains('photo')) {
    const hidden = cl.contains('no-panel');
    if (innerWidth > 760) gx = ((hidden ? 0 : panel.offsetWidth) - $('#dock').offsetWidth) / 2;
    else gy = Math.min(innerHeight * 0.24, (innerHeight - (hidden ? $('#dock').offsetTop : panel.offsetTop) - 56) / 2);
  }
  const k = reduceMotion ? 1 : 1 - Math.exp(-dt * 3.5);
  const ease = (v, goal) => Math.abs(goal - v) < 0.3 ? goal : v + (goal - v) * k;
  const x = ease(shiftX, gx), y = ease(shiftY, gy), on = !!(x || y);
  if (x === shiftX && y === shiftY && on === !!camera.view?.enabled) return;
  shiftX = x; shiftY = y;
  if (on) camera.setViewOffset(innerWidth, innerHeight, x, y, innerWidth, innerHeight); else camera.clearViewOffset();
}

let frames = 0, fpsT = performance.now(), started = false;
const clock = new THREE.Clock();
function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden) return;
  const dt = Math.min(clock.getDelta(), 0.1);
  if (!reduceMotion && !photoPaused) uTime.value += dt;
  const t = uTime.value;

  updateShift(dt);
  // o planeta em foco se move na órbita e a câmera vai junto
  const moved = solar.update(reduceMotion || photoPaused ? 0 : dt, dt, reduceMotion);
  if (!flight && current && bodies[current].solar) { camera.position.add(moved); controls.target.add(moved); }

  if (flight) {
    flight.endPos.copy(flight.b.center).add(flight.off);
    const k = clamp((now - flight.t0) / flight.dur, 0, 1), e = easeIO(k);
    const a = flight.startPos, m = flight.mid, z = flight.endPos, u = 1 - e;
    camera.position.set(u * u * a.x + 2 * u * e * m.x + e * e * z.x, u * u * a.y + 2 * u * e * m.y + e * e * z.y, u * u * a.z + 2 * u * e * m.z + e * e * z.z);
    controls.target.copy(flight.st).lerp(flight.et, easeIO(clamp(k * 1.35, 0, 1)));
    camera.fov = 50 + Math.sin(Math.PI * e) * 16; camera.updateProjectionMatrix();
    camera.up.lerp(flight.upEnd, Math.min(1, e * 1.2)).normalize();
    camera.lookAt(controls.target);
    if (k >= 1) finishFlight(flight.b);
  } else if (controls.enabled) {
    if (!autoSpin && !reduceMotion && !document.body.classList.contains('photo') && now - lastInteract > 9000) autoSpin = true;
    if (autoSpin) {
      spinQ.setFromAxisAngle(spinV.copy(camera.up).normalize(), dt * 0.07);
      camera.position.sub(controls.target).applyQuaternion(spinQ).add(controls.target);
    }
    controls.update();
  }

  camera.updateMatrixWorld();
  camBasis.right.setFromMatrixColumn(camera.matrixWorld, 0);
  camBasis.up.setFromMatrixColumn(camera.matrixWorld, 1);
  if (current) camBasis.toCam.copy(camera.position).sub(bodies[current].center).normalize();
  for (const id in bodies) bodies[id].update?.(t, camBasis);
  sky.position.copy(camera.position);
  updateSky(dt);
  const near = camera.position.distanceTo(solar.center) < 1900;
  solar.root.visible = near; for (const id in owned) { const v = !near && (id === (current || 'buraco-negro') || (!!flight && id === leaving)); for (const o of owned[id]) o.visible = v; }
  if (near) solar.face();
  nearStars.visible = !!flight;

  composer.render();
  updateSpots();

  if (!started) { started = true; document.body.classList.add('ready'); if (!isMobile) setTimeout(warmSolar, 8000); }
  frames++;
  if (now - fpsT > 2500) {
    const fps = frames * 1000 / (now - fpsT); frames = 0; fpsT = now;
    if (fps < 32 && pixelRatio > 0.7) { pixelRatio = Math.max(0.7, pixelRatio * 0.8); resize(); }
  }
}

function resize() {
  if (camera.view?.enabled) camera.clearViewOffset();
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(innerWidth, innerHeight);
  composer.setPixelRatio(pixelRatio);
  composer.setSize(innerWidth, innerHeight);
  uPx.value = pixelRatio * (innerHeight / 900);
  controls.handleResize();
  if (document.body.classList.contains('photo')) layoutPhoto();
}
addEventListener('resize', resize);

// ---------------------------------------------------------------- início
camera.lookAt(0, 0, 0);
requestAnimationFrame(frame);
$('#start').onclick = () => {
  document.body.classList.add('started');
  select(startId);
};
window.__select = select;
