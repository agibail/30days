// Day 29 · The Net
// A cloth-simulated rope net you can mold, pole by pole, over a yellow-washed New York sidewalk.
// Clip prints onto it with warm yellow binder clips.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const $ = (s) => document.querySelector(s);

/* ---------- palette ---------- */
const Y = {
  sky: '#fffbe6', haze: '#f7e4a2', pale: '#f4e29c', light: '#ecd57d', mid: '#e0c160',
  deep: '#c9a13c', ochre: '#9c7a24', ink: '#5a4512',
};
const NET = '#ffc21a', NET_FRAME = '#d99a00', CLIP = '#f6b400';

/* ---------- tiny utils ---------- */
function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function hashStr(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
const lerp = (a, b, t) => a + (b - a) * t;
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];

function canvasTex(w, h, draw, repeat = false) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/* ---------- renderer / scene ---------- */
const stage = $('#stage');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = canvasTex(4, 256, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#fffdf2'); g.addColorStop(0.45, Y.sky); g.addColorStop(0.62, Y.haze); g.addColorStop(1, Y.haze);
  x.fillStyle = g; x.fillRect(0, 0, w, h);
});
scene.fog = new THREE.Fog(Y.haze, 30, 220);

const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 1200);
const HOME = { pos: new THREE.Vector3(8.5, 3.3, 12.5), target: new THREE.Vector3(0, 2.4, -0.8) };
camera.position.copy(HOME.pos);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.copy(HOME.target);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.497;
controls.minDistance = 1.2;
controls.maxDistance = 90;

scene.add(new THREE.HemisphereLight(0xfff4cc, 0xb8953a, 1.35));
const sun = new THREE.DirectionalLight(0xfff0b0, 2.3);
sun.position.set(7, 18, 9);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 60 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
scene.add(sun);

const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.92, ...extra });

/* ---------- textures for the city ---------- */
const paving = canvasTex(256, 256, (x, w, h) => {
  x.fillStyle = '#f3e3a0'; x.fillRect(0, 0, w, h);
  const r = rng(3);
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(150,115,20,${r() * 0.08})`; x.fillRect(r() * w, r() * h, 2, 2); }
  x.strokeStyle = '#d8bf6a'; x.lineWidth = 4; x.strokeRect(0, 0, w, h);
}, true);
const asphalt = canvasTex(256, 256, (x, w, h) => {
  x.fillStyle = '#e6cb70'; x.fillRect(0, 0, w, h);
  const r = rng(9);
  for (let i = 0; i < 2500; i++) { x.fillStyle = `rgba(${r() < .5 ? '120,90,10' : '255,250,220'},${r() * 0.12})`; x.fillRect(r() * w, r() * h, 2, 2); }
}, true);
const cobble = canvasTex(256, 256, (x, w, h) => {
  x.fillStyle = '#d9bb60'; x.fillRect(0, 0, w, h);
  const r = rng(11);
  for (let row = 0; row < 16; row++) for (let c = 0; c < 9; c++) {
    const off = row % 2 ? 14 : 0;
    x.fillStyle = `hsl(46, 60%, ${68 + r() * 10}%)`;
    x.beginPath(); x.roundRect(c * 29 + off + 2, row * 16 + 2, 25, 12, 4); x.fill();
  }
}, true);

const FACADES = {
  tower: { bw: 3, bh: 3.6, draw: (x, w, h) => { x.fillStyle = '#e8cf72'; x.fillRect(0, 0, w, h); x.fillStyle = '#f9eec0'; x.fillRect(6, 10, w - 12, h - 26); x.fillStyle = '#d6b552'; x.fillRect(w / 2 - 2, 10, 4, h - 26); } },
  masonry: { bw: 3.2, bh: 3.8, draw: (x, w, h) => { x.fillStyle = '#efdb92'; x.fillRect(0, 0, w, h); x.fillStyle = '#c7a54a'; x.fillRect(34, 22, w - 68, h - 50); x.fillStyle = '#fbf1c8'; x.fillRect(28, h - 30, w - 56, 6); x.fillStyle = '#e2c97a'; x.fillRect(0, 0, w, 6); } },
  brick: { bw: 3.4, bh: 3.4, draw: (x, w, h) => {
    x.fillStyle = '#d6ad52'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(255,240,190,.35)'; x.lineWidth = 1;
    for (let y = 0; y < h; y += 8) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); }
    x.fillStyle = '#9e7a26'; x.beginPath(); x.moveTo(36, h - 24); x.lineTo(36, 46); x.arc(w / 2, 46, w / 2 - 36, Math.PI, 0); x.lineTo(w - 36, h - 24); x.fill();
    x.fillStyle = '#f2dc96'; x.fillRect(30, h - 26, w - 60, 6);
  } },
  warehouse: { bw: 4, bh: 3.6, draw: (x, w, h) => { x.fillStyle = '#ddb65e'; x.fillRect(0, 0, w, h); x.fillStyle = '#a8832d'; x.fillRect(16, 26, w - 32, h - 46); x.strokeStyle = '#e8cd85'; x.lineWidth = 3; for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(16 + i * (w - 32) / 4, 26); x.lineTo(16 + i * (w - 32) / 4, h - 20); x.stroke(); } x.beginPath(); x.moveTo(16, h / 2); x.lineTo(w - 16, h / 2); x.stroke(); } },
};
for (const f of Object.values(FACADES)) f.tex = canvasTex(128, 128, f.draw, true);

function facadeMat(kind, w, h) {
  const f = FACADES[kind]; const t = f.tex.clone();
  t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(w / f.bw)), Math.max(1, Math.round(h / f.bh)));
  return std(0xffffff, { map: t });
}
const roofMat = std(Y.light);

function building(g, { x, z, w, d, h, kind = 'masonry' }) {
  const front = facadeMat(kind, w, h), side = facadeMat(kind, d, h);
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, roofMat, roofMat, front, front]);
  m.position.set(x, h / 2, z);
  g.add(m);
  return m;
}

const BILL_TEXTS = ['BROADWAY', 'NEW YORK', 'TONIGHT', '★ ★ ★', 'OPEN LATE', 'YELLOW', 'SIDEWALK', 'HELLO'];
let billTex = null;
const makeBillTex = () => BILL_TEXTS.map((txt, i) => canvasTex(512, 256, (x, w, h) => {
  const styles = [['#8a6a14', '#fff3bf'], ['#fff3bf', '#8a6a14'], ['#f2c230', '#5a4512'], ['#5a4512', '#ffd84a']];
  const [bg, fg] = styles[i % styles.length];
  x.fillStyle = bg; x.fillRect(0, 0, w, h);
  x.fillStyle = fg; x.font = `700 ${txt.length > 8 ? 70 : 92}px "Space Grotesk", sans-serif`;
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, h / 2 + 4);
  x.strokeStyle = fg; x.lineWidth = 6; x.strokeRect(14, 14, w - 28, h - 28);
}));
function billboard(g, w, h, x, y, z, rotY, r) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: pick(r, billTex || (billTex = makeBillTex())) }));
  m.position.set(x, y, z); m.rotation.y = rotY; g.add(m);
}

/* ---------- the street everyone shares ---------- */
const Z0 = -0.6;            // centre line of the sidewalk / net
const WALK = 0.15;          // sidewalk height
const common = new THREE.Group(); scene.add(common);
const ground = new THREE.Mesh(new THREE.CircleGeometry(600, 64), std(Y.pale));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; common.add(ground);
{
  const street = asphalt.clone(); street.needsUpdate = true; street.repeat.set(160, 5);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(800, 13), std(0xffffff, { map: street }));
  s.rotation.x = -Math.PI / 2; s.position.set(0, 0.01, 9.7); s.receiveShadow = true; common.add(s);
  for (let x = -200; x < 200; x += 6) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.15), std('#fff6cf'));
    dash.rotation.x = -Math.PI / 2; dash.position.set(x, 0.02, 9.7); common.add(dash);
  }
  const pv = paving.clone(); pv.needsUpdate = true; pv.repeat.set(400 / 1.5, 7.6 / 1.5);
  const walk = new THREE.Mesh(new THREE.BoxGeometry(400, WALK, 7.6), [std('#e9d488'), std('#e9d488'), std(0xffffff, { map: pv }), std('#e9d488'), std('#d9bd66'), std('#e9d488')]);
  walk.position.set(0, WALK / 2, Z0); walk.receiveShadow = true; common.add(walk);
  const far = new THREE.Mesh(new THREE.BoxGeometry(400, WALK, 5), std('#efdc95'));
  far.position.set(0, WALK / 2, 18.7); common.add(far);
  // across the street
  const r = rng(77);
  for (let x = -90; x < 90;) {
    const w = 9 + r() * 12, h = 12 + r() * 45;
    building(common, { x: x + w / 2, z: 21.2 + 8, w, d: 16, h, kind: pick(r, ['masonry', 'brick', 'tower']) });
    x += w + (r() < 0.2 ? 12 : 0.4);
  }
  // street lamps on the curb
  const lampMat = std(Y.ochre, { roughness: 0.6 });
  for (const lx of [-15, 15]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 7.5, 10), lampMat);
    pole.position.set(lx, 3.75 + WALK, 2.7); pole.castShadow = true; common.add(pole);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.8), lampMat);
    arm.position.set(lx, 7.4, 3.5); common.add(arm);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.18, 0.7), std('#fff3c0', { emissive: '#fff0a0', emissiveIntensity: 0.4 }));
    head.position.set(lx, 7.3, 4.3); common.add(head);
  }
}

/* ---------- places ---------- */
function canyon(g, r, { gap = 8, z0 = -4.5, z1 = -150, kinds = ['masonry'], hMin = 20, hMax = 80, billboards = false, outer = 70 }) {
  for (const s of [-1, 1]) {
    let z = z0, first = true;
    while (z > z1) {
      const blockLen = 34 + r() * 22;
      let zz = z;
      while (zz > z - blockLen) {
        const d = 9 + r() * 14, w = 16 + r() * 12, h = hMin + r() * (hMax - hMin);
        building(g, { x: s * (gap + w / 2), z: zz - d / 2, w, d, h, kind: pick(r, kinds) });
        if (billboards) {
          for (let k = 0; k < 2; k++) if (r() < 0.75) {
            const bw = Math.min(d - 1, 6 + r() * 8), bh = 4 + r() * 6;
            billboard(g, bw, bh, s * (gap - 0.06), 8 + k * 11 + r() * 6, zz - d / 2, -s * Math.PI / 2, r);
          }
          if (first && zz === z0) billboard(g, w - 2, 7 + r() * 4, s * (gap + w / 2), 13 + r() * 6, z0 + 0.06, 0, r);
        }
        zz -= d;
      }
      if (first) {
        // a row of buildings fronting our sidewalk, further out
        for (let x = gap + 28; x < outer;) {
          const w = 10 + r() * 12, h = hMin * 0.6 + r() * (hMax - hMin) * 0.7;
          building(g, { x: s * (x + w / 2), z: z0 - 11, w, d: 22, h, kind: pick(r, kinds) });
          if (billboards && r() < 0.6) billboard(g, w - 2, 5 + r() * 3, s * (x + w / 2), 9 + r() * 8, z0 + 0.06, 0, r);
          x += w + 0.3;
        }
      }
      first = false;
      z -= blockLen + 16;
    }
  }
}
function plaza(g, w, z0, z1, tex = paving, rep = 1.5) {
  const t = tex.clone(); t.needsUpdate = true; t.repeat.set(w / rep, (z0 - z1) / rep);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, z0 - z1), std(0xffffff, { map: t }));
  m.rotation.x = -Math.PI / 2; m.position.set(0, 0.03, (z0 + z1) / 2); m.receiveShadow = true; g.add(m);
}
function archShape(W, H, openW, openH) {
  const s = new THREE.Shape();
  s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(W / 2, H); s.lineTo(-W / 2, H); s.lineTo(-W / 2, 0);
  const hole = new THREE.Path(); const rr = openW / 2;
  hole.moveTo(-rr, 0); hole.lineTo(-rr, openH - rr); hole.absarc(0, openH - rr, rr, Math.PI, 0, true); hole.lineTo(rr, 0); hole.lineTo(-rr, 0);
  s.holes.push(hole);
  return s;
}

const PLACES = [
  { slug: 'times-square', name: 'Times Square', build(g) {
    const r = rng(1);
    plaza(g, 16, -4.5, -160);
    canyon(g, r, { gap: 8, z1: -140, kinds: ['tower', 'masonry', 'tower'], hMin: 30, hMax: 110, billboards: true });
    // red steps (washed yellow)
    for (let k = 0; k < 9; k++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(9, 0.42 * (k + 1), 0.9), std(k % 2 ? Y.deep : '#d4ad45'));
      step.position.set(0, 0.21 * (k + 1), -24 - k * 0.9); g.add(step);
    }
    const one = building(g, { x: 0, z: -162, w: 14, d: 12, h: 118, kind: 'tower' });
    for (let k = 0; k < 6; k++) billboard(g, 13, 9, 0, 22 + k * 13, -162 + 6.06, 0, r);
    return one;
  } },
  { slug: 'washington-square', name: 'Washington Sq', build(g) {
    const r = rng(2);
    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(130, 76), std('#e6d27f'));
    lawn.rotation.x = -Math.PI / 2; lawn.position.set(0, 0.02, -42.5); g.add(lawn);
    for (const [a, len] of [[0.6, 80], [-0.6, 80], [0, 76], [Math.PI / 2, 120]]) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(4, len), std('#f5e6ad'));
      p.rotation.set(-Math.PI / 2, 0, a); p.position.set(0, 0.04, -30); g.add(p);
    }
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(10, 10.4, 0.6, 48), std('#f6ebbf'));
    basin.position.set(0, 0.3, -30); g.add(basin);
    const water = new THREE.Mesh(new THREE.CylinderGeometry(9.4, 9.4, 0.62, 48), std('#fbf3d0', { roughness: 0.2 }));
    water.position.set(0, 0.32, -30); g.add(water);
    const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.6, 4.5, 12), new THREE.MeshStandardMaterial({ color: '#fffbe6', transparent: true, opacity: 0.7 }));
    jet.position.set(0, 2.5, -30); g.add(jet);
    // the arch
    const arch = new THREE.Mesh(new THREE.ExtrudeGeometry(archShape(19, 23, 9.5, 18), { depth: 4, bevelEnabled: false }), std('#fbf0c8', { roughness: 0.8 }));
    arch.position.set(0, 0, -50); g.add(arch);
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(20.2, 1.2, 4.8), std('#f6e7b0'));
    cornice.position.set(0, 23.2, -48); g.add(cornice);
    // trees
    const n = 90, trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.32, 4, 6), std(Y.ochre), n);
    const crowns = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), std('#d6c25a', { flatShading: true }), n);
    const m = new THREE.Matrix4(); let i = 0;
    while (i < n) {
      const x = (r() - 0.5) * 120, z = -9 - r() * 66;
      if (Math.hypot(x, z + 30) < 15 || (Math.abs(x) < 12 && z < -40)) continue;
      const s = 2.8 + r() * 2.2;
      m.makeTranslation(x, 2, z); trunks.setMatrixAt(i, m);
      m.compose(new THREE.Vector3(x, 4 + s * 0.7, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, r() * 6, 0)), new THREE.Vector3(s, s * 0.85, s)); crowns.setMatrixAt(i, m);
      i++;
    }
    g.add(trunks, crowns);
    // Fifth Ave beyond the arch, rowhouses round the park
    canyon(g, r, { gap: 10, z0: -84, z1: -240, kinds: ['masonry', 'brick'], hMin: 25, hMax: 70, outer: 50 });
    for (const s of [-1, 1]) for (let z = -6; z > -80;) { const d = 7 + r() * 6; building(g, { x: s * (72 + 8), z: z - d / 2, w: 16, d, h: 14 + r() * 14, kind: pick(r, ['brick', 'masonry']) }); z -= d + 0.3; }
    for (let x = -70; x < 70;) { const w = 7 + r() * 6; building(g, { x: x + w / 2, z: -88, w, d: 10, h: 14 + r() * 16, kind: 'brick' }); x += w + 0.2; if (Math.abs(x) < 11) x = 11; }
  } },
  { slug: 'flatiron', name: 'Flatiron', build(g) {
    const r = rng(3);
    plaza(g, 48, -4.5, -70);
    const s = new THREE.Shape();
    s.moveTo(-1.6, 17); s.quadraticCurveTo(0, 15.6, 1.6, 17); s.lineTo(13.5, 66); s.lineTo(-13.5, 66); s.lineTo(-1.6, 17);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 87, bevelEnabled: false }); geo.rotateX(-Math.PI / 2);
    const t = FACADES.masonry.tex.clone(); t.needsUpdate = true; t.repeat.set(1 / 2.6, 1 / 3.9);
    g.add(new THREE.Mesh(geo, [roofMat, std(0xffffff, { map: t })]));
    const crown = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 1.4, bevelEnabled: false }).rotateX(-Math.PI / 2), std('#f6e6ab'));
    crown.position.y = 87; crown.scale.set(1.03, 1, 1.0); g.add(crown);
    canyon(g, r, { gap: 24, z1: -180, kinds: ['masonry', 'tower', 'brick'], hMin: 25, hMax: 85 });
    for (let k = 0; k < 6; k++) building(g, { x: -20 + k * 8, z: -84 - r() * 10, w: 8, d: 14, h: 35 + r() * 40, kind: pick(r, ['masonry', 'tower']) });
    const met = building(g, { x: 62, z: -120, w: 22, d: 22, h: 190, kind: 'masonry' });
    const roof = new THREE.Mesh(new THREE.ConeGeometry(15.5, 26, 4), std('#f2dd94')); roof.rotation.y = Math.PI / 4; roof.position.set(62, 203, -120); g.add(roof);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(1.8, 12, 8), std('#ffd84a', { metalness: 0.4, roughness: 0.3 })); tip.position.set(62, 221, -120); g.add(tip);
    return met;
  } },
  { slug: 'dumbo', name: 'DUMBO', build(g) {
    const r = rng(4);
    plaza(g, 14, -4.5, -120, cobble, 3);
    canyon(g, r, { gap: 7, z1: -100, kinds: ['brick', 'warehouse'], hMin: 12, hMax: 34 });
    // Manhattan Bridge, framed at the end of the street
    const zb = -125, towerMat = std('#e7cd7e', { roughness: 0.7 });
    const tower = new THREE.Mesh(new THREE.ExtrudeGeometry(archShape(30, 98, 16, 62), { depth: 5, bevelEnabled: false }), towerMat);
    tower.position.set(0, 0, zb - 2.5); g.add(tower);
    const truss = canvasTex(256, 64, (x, w, h) => { x.fillStyle = '#d7b75e'; x.fillRect(0, 0, w, h); x.strokeStyle = '#a88a32'; x.lineWidth = 5; for (let i = 0; i < w; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 32, h); x.moveTo(i + 32, 0); x.lineTo(i, h); x.stroke(); } x.strokeRect(0, 3, w, h - 6); }, true);
    truss.repeat.set(70, 1);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(900, 9, 26), [std('#d7b75e'), std('#d7b75e'), std('#d7b75e'), std('#b9983f'), std(0xffffff, { map: truss }), std(0xffffff, { map: truss })]);
    deck.position.set(0, 44, zb); g.add(deck);
    const cableMat = std(Y.ochre, { roughness: 0.6 });
    for (const dz of [-11, 11]) {
      const pts = []; for (let x = -440; x <= 440; x += 10) { const u = (Math.abs(x) % 440) / 440; pts.push(new THREE.Vector3(x, 52 + 46 * Math.pow(Math.abs(Math.abs(x) - 220) / 220, 2), zb + dz)); }
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.55, 6), cableMat));
      const susp = []; for (const p of pts) if (Math.abs(p.x) > 8) susp.push(p.x, p.y, p.z, p.x, 48.5, p.z);
      const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(susp, 3));
      g.add(new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ color: Y.ochre })));
    }
  } },
];

const placeGroups = {};
let place = PLACES[0];

/* ---------- Google Earth photo backdrop, washed in yellow ---------- */
const photoMat = new THREE.ShaderMaterial({
  uniforms: { map: { value: null }, wash: { value: 0.8 }, dark: { value: new THREE.Color(0x6e5410) }, light: { value: new THREE.Color(0xfff6cf) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D map; uniform float wash; uniform vec3 dark; uniform vec3 light; varying vec2 vUv;
    void main(){
      vec3 c = texture2D(map, vec2(1.0 - vUv.x, vUv.y)).rgb;
      float l = dot(c, vec3(0.299, 0.587, 0.114));
      vec3 duo = mix(dark, light, smoothstep(0.02, 0.95, l));
      vec3 tint = mix(c, duo, wash);
      // soften toward the haze, like the fog does for the 3D models
      tint = mix(tint, light, wash * 0.18);
      gl_FragColor = vec4(tint, 1.0);
    }`,
  side: THREE.DoubleSide, fog: false, toneMapped: false,
});
// The shader gets raw sRGB values, so give it raw sRGB colours too.
photoMat.uniforms.dark.value.setRGB(0x6e / 255, 0x54 / 255, 0x10 / 255, THREE.SRGBColorSpace).convertLinearToSRGB();
photoMat.uniforms.light.value.setRGB(1, 0xf6 / 255, 0xcf / 255, THREE.SRGBColorSpace).convertLinearToSRGB();
const photoMesh = new THREE.Mesh(new THREE.BufferGeometry(), photoMat);
photoMesh.visible = false; photoMesh.renderOrder = -1; scene.add(photoMesh);
const PHOTO_R = 75, PHOTO_H = 64;
function showPhoto(tex) {
  const aspect = tex.image.width / tex.image.height;
  const arc = Math.min(Math.PI * 2, (PHOTO_H * aspect) / PHOTO_R);
  photoMesh.geometry.dispose();
  photoMesh.geometry = new THREE.CylinderGeometry(PHOTO_R, PHOTO_R, PHOTO_H, 128, 1, true, Math.PI - arc / 2, arc);
  photoMat.uniforms.map.value = tex;
  photoMesh.position.y = PHOTO_H / 2 + state.photoY;
}
function photoTex(img) {
  const t = new THREE.Texture(img); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t;
}
// If a screenshot is saved at ../media/<slug>.jpg (or .png) it loads automatically.
function tryLoadPhoto(p, exts = ['jpg', 'png']) {
  if (!exts.length) return;
  const img = new Image();
  img.onload = () => { p.photo = photoTex(img); if (p === place) { state.backdrop = 'photo'; applyBackdrop(); } };
  img.onerror = () => tryLoadPhoto(p, exts.slice(1));
  img.src = `../media/${p.slug}.${exts[0]}`;
}

/* ---------- the net: a rope cloth ---------- */
const COLS = 33, ROWS = 21, N = COLS * ROWS;
const id = (i, j) => j * COLS + i;
const P = new Float32Array(N * 3), Q = new Float32Array(N * 3), PIN = new Float32Array(N * 3);
const pinKind = new Uint8Array(N);  // 0 free, 1 pole, 2 rigid frame
const load = new Float32Array(N);
const EA = [], EB = [], EX = [];
for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
  if (i < COLS - 1) { EA.push(id(i, j)); EB.push(id(i + 1, j)); EX.push(0); }
  if (j < ROWS - 1) { EA.push(id(i, j)); EB.push(id(i, j + 1)); EX.push(1); }
}
const E = EA.length;

const T = new Float32Array(N * 3);          // the form the net is knitted to
const REST0 = new Float32Array(E);          // rope lengths that fit that form
const alive = new Uint8Array(E).fill(1);    // ropes you haven't cut
const degree = new Uint8Array(N);           // live ropes at each knot

const state = {
  len: 8, wid: 5, H: 3.2, slack: 1.04, wind: 0.25, wash: 0.8, photoY: -6,
  preset: 'ribbon', tool: 'sculpt', backdrop: 'model', people: true,
  hold: 0.85, brush: 'pull', brushR: 1.8,
};

const perimeter = (i, j, si = 8, sj = 10) => ((j === 0 || j === ROWS - 1) && i % si === 0) || ((i === 0 || i === COLS - 1) && j % sj === 0);
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const DRIPS = [[0.18, 0.3], [0.42, 0.72], [0.6, 0.28], [0.8, 0.62], [0.3, 0.55], [0.7, 0.85]];

// Forms hold their sculpted shape (hidden cable work); tents only hang off their poles.
const PRESETS = {
  ribbon: { label: 'Ribbon', group: 'form', slack: 1.0, hold: 0.85,
    pos: (u, v, L, W, H) => { const a = Math.PI * 1.3 * (u - 0.5), s = (v - 0.5) * W * 0.8, c = H + 0.5 * Math.sin(u * Math.PI * 2); return [(u - 0.5) * L, c + s * Math.sin(a), Z0 + s * Math.cos(a)]; },
    pins: (i, j) => (j === 10 && i % 8 === 0) ? 1 : 0 },
  cascade: { label: 'Cascade', group: 'form', slack: 1.0, hold: 0.8,
    pos: (u, v, L, W, H) => { const t = smooth(0.2, 0.95, u); const y = lerp(H + 1.4, FLOOR, t) + 0.35 * Math.sin(v * Math.PI * 3 + u * 5) * (1 - t); return [(u - 0.5) * L, Math.max(FLOOR, y), Z0 + (v - 0.5) * W * (1 + 0.3 * t)]; },
    pins: (i, j) => (i === 0 && j % 5 === 0) || (i === 10 && (j === 0 || j === ROWS - 1)) ? 1 : 0 },
  cave: { label: 'Cave', group: 'form', slack: 1.0, hold: 0.85,
    pos: (u, v, L, W, H) => { const a = v * Math.PI, e = 0.5 + 0.5 * Math.sin(u * Math.PI); return [(u - 0.5) * L, FLOOR + Math.sin(a) * H * e, Z0 - Math.cos(a) * W / 2 * (0.7 + 0.3 * e)]; },
    pins: (i, j) => (j === 0 || j === ROWS - 1) ? 1 : 0 },
  drips: { label: 'Drips', group: 'form', slack: 1.0, hold: 0.85,
    pos: (u, v, L, W, H) => { let y = H + 0.5; for (const [du, dv] of DRIPS) y -= 2.1 * Math.exp(-(((u - du) * L) ** 2 + ((v - dv) * W) ** 2) / 0.3); return [(u - 0.5) * L, Math.max(FLOOR + 0.6, y), Z0 + (v - 0.5) * W]; },
    pins: (i, j) => perimeter(i, j) ? 1 : 0 },
  ripple: { label: 'Ripple', group: 'form', slack: 1.0, hold: 0.85,
    pos: (u, v, L, W, H) => { const r = Math.hypot((u - 0.5) * L, (v - 0.5) * W); return [(u - 0.5) * L, H + 0.7 * Math.cos(r * 2.1) * Math.exp(-r * 0.12), Z0 + (v - 0.5) * W]; },
    pins: (i, j) => perimeter(i, j) ? 1 : 0 },
  bloom: { label: 'Bloom', group: 'form', slack: 1.0, hold: 0.85,
    pos: (u, v, L, W, H) => { const x = (u - 0.5) * L, z = (v - 0.5) * W, a = Math.atan2(z, x), r = Math.hypot(x / L * 2, z / W * 2); return [x, H - 0.8 + 1.8 * r * r * (0.6 + 0.4 * Math.cos(a * 5)), Z0 + z]; },
    pins: (i, j) => (i === 16 && j === 10) ? 1 : 0 },
  canopy: { label: 'Canopy', group: 'tent', slack: 1.04, hold: 0,
    shape: (u, v, H) => H,
    pins: (i, j) => ((j === 0 || j === ROWS - 1) && i % 8 === 0) || ((i === 0 || i === COLS - 1) && j === 10) ? 1 : 0 },
  sag: { label: 'Deep sag', group: 'tent', slack: 1.16, hold: 0,
    shape: (u, v, H) => H + 0.6,
    pins: (i, j) => ((j === 0 || j === ROWS - 1) && i % 8 === 0) ? 1 : 0 },
  sail: { label: 'Sail', group: 'tent', slack: 0.97, hold: 0,
    shape: (u, v, H) => H + 1.1 * (u - 0.5) * (v - 0.5) * 4,
    pins: (i, j) => ((i === 0 || i === COLS - 1) && (j === 0 || j === ROWS - 1)) ? 1 : 0 },
  peaks: { label: 'Peaks', group: 'tent', slack: 1.02, hold: 0,
    shape: (u, v, H) => H - 0.5 + 1.9 * (Math.exp(-((u - 0.25) ** 2 / 0.008 + (v - 0.5) ** 2 / 0.03)) + Math.exp(-((u - 0.75) ** 2 / 0.008 + (v - 0.5) ** 2 / 0.03))),
    pins: (i, j) => (((j === 0 || j === ROWS - 1) && i % 8 === 0) || ((i === 0 || i === COLS - 1) && j === 10) || (j === 10 && (i === 8 || i === 24))) ? 1 : 0 },
  tunnel: { label: 'Tunnel', group: 'tent', slack: 1.0, hold: 0, arch: true,
    shape: (u, v, H) => WALK + 0.02 + Math.sin(v * Math.PI) * H,
    pins: (i, j) => (j === 0 || j === ROWS - 1) ? 1 : (i % 8 === 0 ? 2 : 0) },
  awning: { label: 'Awning', group: 'tent', slack: 1.02, hold: 0,
    shape: (u, v, H) => H + 1.3 - 2.1 * v,
    pins: (i, j) => ((j === 0 && i % 4 === 0) || (j === ROWS - 1 && i % 8 === 0)) ? 1 : 0 },
};

function nodeHome(i, j, pr = PRESETS[state.preset]) {
  const u = i / (COLS - 1), v = j / (ROWS - 1);
  if (pr.pos) return pr.pos(u, v, state.len, state.wid, state.H);
  const x = (u - 0.5) * state.len;
  if (pr.arch) return [x, pr.shape(u, v, state.H), Z0 - Math.cos(v * Math.PI) * state.wid / 2];
  return [x, pr.shape(u, v, state.H), Z0 + (v - 0.5) * state.wid];
}

function computeRest() {
  for (let e = 0; e < E; e++) {
    const a = EA[e] * 3, b = EB[e] * 3;
    REST0[e] = Math.hypot(T[b] - T[a], T[b + 1] - T[a + 1], T[b + 2] - T[a + 2]);
  }
}
function setHold(v) { state.hold = v; $('#hold').value = v; fmt(); }

function applyPreset(name) {
  pushUndo();
  state.preset = name;
  const pr = PRESETS[name];
  state.slack = pr.slack; $('#slack').value = pr.slack;
  setHold(pr.hold);
  for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
    const k = id(i, j), [x, y, z] = nodeHome(i, j, pr);
    for (const A of [P, Q, PIN, T]) { A[k * 3] = x; A[k * 3 + 1] = y; A[k * 3 + 2] = z; }
    pinKind[k] = pr.pins(i, j);
  }
  alive.fill(1);
  computeRest();
  netChanged();
  settle(240);
  syncUI();
}

// Rescale the whole design (including sculpting and moved poles) when Length / Width / Height change.
function rescale(key, value) {
  const old = state[key]; if (old === value) return;
  state[key] = value;
  const f = value / old;
  for (const A of [P, Q, PIN, T]) for (let k = 0; k < N; k++) {
    if (key === 'len') A[k * 3] *= f;
    if (key === 'wid') A[k * 3 + 2] = Z0 + (A[k * 3 + 2] - Z0) * f;
    if (key === 'H') A[k * 3 + 1] = FLOOR + (A[k * 3 + 1] - FLOOR) * f;
  }
  computeRest();
}

/* undo for shaping (not for clipping) */
const undoStack = [];
function pushUndo() {
  undoStack.push({ T: T.slice(), PIN: PIN.slice(), pin: pinKind.slice(), alive: alive.slice(), preset: state.preset, hold: state.hold });
  if (undoStack.length > 50) undoStack.shift();
}
function undo() {
  const s = undoStack.pop(); if (!s) return;
  T.set(s.T); PIN.set(s.PIN); pinKind.set(s.pin); alive.set(s.alive); state.preset = s.preset; setHold(s.hold);
  computeRest(); netChanged(); syncUI();
}

const FLOOR = WALK + 0.02, H_STEP = 1 / 120, ITER = 12;
let acc = 0, time = 0;
function physicsStep(h) {
  const d2 = h * h, damp = 0.985, w = state.wind, slack = state.slack;
  const pull = state.hold * state.hold * 0.3;        // how hard each knot is held to the sculpted form
  const gust = 0.55 + 0.45 * Math.sin(time * 0.37) * Math.sin(time * 0.91 + 1.3);
  for (let k = 0; k < N; k++) {
    const o = k * 3;
    if (pinKind[k]) { P[o] = Q[o] = PIN[o]; P[o + 1] = Q[o + 1] = PIN[o + 1]; P[o + 2] = Q[o + 2] = PIN[o + 2]; continue; }
    const x = P[o], y = P[o + 1], z = P[o + 2];
    const ax = w * gust * (1.6 + Math.sin(time * 1.7 + z * 0.9 + x * 0.3)) * 1.6;
    const ay = -9.8 * (1 + load[k] * 1.6) + w * gust * 7 * Math.sin(time * 2.3 + x * 0.8 + z * 0.6);
    const az = w * gust * 3.5 * Math.sin(time * 1.3 + x * 0.5);
    let nx = x + (x - Q[o]) * damp + ax * d2, ny = y + (y - Q[o + 1]) * damp + ay * d2, nz = z + (z - Q[o + 2]) * damp + az * d2;
    if (pull) { nx += (T[o] - nx) * pull; ny += (T[o + 1] - ny) * pull; nz += (T[o + 2] - nz) * pull; }
    P[o] = nx; P[o + 1] = ny; P[o + 2] = nz;
    Q[o] = x; Q[o + 1] = y; Q[o + 2] = z;
  }
  for (let it = 0; it < ITER; it++) {
    const fwd = it % 2 === 0;
    for (let n = 0; n < E; n++) {
      const e = fwd ? n : E - 1 - n;
      if (!alive[e]) continue;
      const a = EA[e] * 3, b = EB[e] * 3;
      const dx = P[b] - P[a], dy = P[b + 1] - P[a + 1], dz = P[b + 2] - P[a + 2];
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
      const rest = REST0[e] * slack;
      if (dist <= rest || dist === 0) continue;            // rope: resists stretch, never pushes
      const wa = pinKind[EA[e]] ? 0 : 1, wb = pinKind[EB[e]] ? 0 : 1, sum = wa + wb;
      if (!sum) continue;
      const c = (dist - rest) / dist / sum;
      P[a] += dx * c * wa; P[a + 1] += dy * c * wa; P[a + 2] += dz * c * wa;
      P[b] -= dx * c * wb; P[b + 1] -= dy * c * wb; P[b + 2] -= dz * c * wb;
    }
  }
  for (let k = 0; k < N; k++) if (P[k * 3 + 1] < FLOOR) P[k * 3 + 1] = FLOOR;
  time += h;
}
function settle(steps) { const w = state.wind; state.wind = 0; for (let s = 0; s < steps; s++) physicsStep(H_STEP); state.wind = w; }

/* ---------- net rendering ---------- */
const ROPE_R = 0.016;
const ropeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, emissive: '#4a3000', emissiveIntensity: 0.25 });
const ropes = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 6, 1, true), ropeMat, E);
ropes.castShadow = true; ropes.frustumCulled = false;
const knots = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), ropeMat, N);
knots.castShadow = true; knots.frustumCulled = false;
const poleMat = std('#e2a300', { roughness: 0.45, metalness: 0.2 });
const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.045, 0.05, 1, 10), poleMat, N);
poles.castShadow = true; poles.frustumCulled = false;
const bases = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.24, 0.09, 16), std(Y.ochre, { roughness: 0.6 }), N);
bases.frustumCulled = false;
scene.add(ropes, knots, poles, bases);
const cNet = new THREE.Color(NET), cFrame = new THREE.Color(NET_FRAME), cPin = new THREE.Color('#7a5a00');

function pinsChanged() {
  for (let e = 0; e < E; e++) ropes.setColorAt(e, pinKind[EA[e]] === 2 && pinKind[EB[e]] === 2 ? cFrame : cNet);
  for (let k = 0; k < N; k++) knots.setColorAt(k, pinKind[k] ? cPin : cNet);
  ropes.instanceColor.needsUpdate = true; knots.instanceColor.needsUpdate = true;
  updateStats();
}
// After cutting, mending or undoing: count ropes per knot, drop poles and work left on loose knots.
function netChanged() {
  degree.fill(0);
  for (let e = 0; e < E; e++) if (alive[e]) { degree[EA[e]]++; degree[EB[e]]++; }
  for (let k = 0; k < N; k++) if (!degree[k] && pinKind[k]) pinKind[k] = 0;
  for (let i = clips.length - 1; i >= 0; i--) if (!degree[clips[i].node]) removeClip(clips[i]);
  pinsChanged();
}

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _d = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), _qi = new THREE.Quaternion();
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
function drawNet() {
  for (let e = 0; e < E; e++) {
    if (!alive[e]) { ropes.setMatrixAt(e, ZERO); continue; }
    const a = EA[e] * 3, b = EB[e] * 3;
    _d.set(P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]);
    const len = _d.length() || 1e-4; _d.divideScalar(len);
    _q.setFromUnitVectors(UP, _d);
    const r = pinKind[EA[e]] === 2 && pinKind[EB[e]] === 2 ? ROPE_R * 2.4 : ROPE_R;
    _m.compose(_p.set((P[a] + P[b]) / 2, (P[a + 1] + P[b + 1]) / 2, (P[a + 2] + P[b + 2]) / 2), _q, _s.set(r, len, r));
    ropes.setMatrixAt(e, _m);
  }
  ropes.instanceMatrix.needsUpdate = true;
  let np = 0;
  for (let k = 0; k < N; k++) {
    if (!degree[k]) { knots.setMatrixAt(k, ZERO); continue; }
    const o = k * 3, s = pinKind[k] === 1 ? 0.05 : 0.028;
    _m.compose(_p.set(P[o], P[o + 1], P[o + 2]), _qi, _s.set(s, s, s));
    knots.setMatrixAt(k, _m);
    if (pinKind[k] === 1 && P[o + 1] > WALK + 0.4) {
      const h = P[o + 1] - WALK;
      _m.compose(_p.set(P[o], WALK + h / 2, P[o + 2]), _qi, _s.set(1, h, 1)); poles.setMatrixAt(np, _m);
      _m.compose(_p.set(P[o], WALK + 0.045, P[o + 2]), _qi, _s.set(1, 1, 1)); bases.setMatrixAt(np, _m);
      np++;
    }
  }
  knots.instanceMatrix.needsUpdate = true;
  poles.count = bases.count = np;
  poles.instanceMatrix.needsUpdate = true; bases.instanceMatrix.needsUpdate = true;
}

/* ---------- prints to clip up ---------- */
const INK = '#1d1a16', PAPER = '#f6efdc', PINK = '#ff5fa2', BLUE = '#2f5fd8', TEAL = '#00a88f', ORANGE = '#ff7a1a', RED = '#e8402f', PURPLE = '#7b4fd6', GREEN = '#2fa84f', SUN = '#ffd21a';
const arts = [];
let selectedArt = 0;

function addArt(name, canvas, w, h) {
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const thumb = document.createElement('canvas'); const ts = 128 / Math.max(canvas.width, canvas.height);
  thumb.width = Math.round(canvas.width * ts); thumb.height = Math.round(canvas.height * ts);
  thumb.getContext('2d').drawImage(canvas, 0, 0, thumb.width, thumb.height);
  const a = { name, tex, w, h, thumb: thumb.toDataURL() };
  arts.push(a); return a;
}
function makeArt(name, w, h, draw) {
  const s = 640 / Math.max(w, h), c = document.createElement('canvas');
  c.width = Math.round(w * s); c.height = Math.round(h * s);
  const x = c.getContext('2d'); draw(x, c.width, c.height, rng(hashStr(name)));
  return addArt(name, c, w, h);
}
const font = (wt, px) => `${wt} ${px}px "Space Grotesk", sans-serif`;
function blob(x, cx, cy, rad, r, pts = 8) {
  const p = []; for (let i = 0; i < pts; i++) { const a = (i / pts) * Math.PI * 2, rr = rad * (0.6 + r() * 0.6); p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
  x.beginPath(); x.moveTo((p[0][0] + p[pts - 1][0]) / 2, (p[0][1] + p[pts - 1][1]) / 2);
  for (let i = 0; i < pts; i++) { const n = p[(i + 1) % pts]; x.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + n[0]) / 2, (p[i][1] + n[1]) / 2); }
  x.fill();
}
function halftone(x, w, h, color, f) {
  x.fillStyle = color; const st = 14;
  for (let y = 0; y < h; y += st) for (let xx = (y / st) % 2 ? st / 2 : 0; xx < w; xx += st) { const rr = f(xx / w, y / h) * st * 0.55; if (rr > 0.3) { x.beginPath(); x.arc(xx, y, rr, 0, 7); x.fill(); } }
}

function makePrints() {
  makeArt('Sidewalk Sun', 0.42, 0.56, (x, w, h) => {
    x.fillStyle = PAPER; x.fillRect(0, 0, w, h);
    halftone(x, w, h, BLUE, (u, v) => Math.max(0, (v - 0.35) * 1.5));
    x.globalCompositeOperation = 'multiply'; x.fillStyle = ORANGE; x.beginPath(); x.arc(w / 2, h * 0.42, w * 0.3, 0, 7); x.fill();
    x.globalCompositeOperation = 'source-over'; x.fillStyle = INK; x.font = font(700, w * 0.075); x.fillText('SIDEWALK SUN', w * 0.08, h * 0.93);
  });
  makeArt('Clip Your Work', 0.45, 0.6, (x, w, h) => {
    x.fillStyle = INK; x.fillRect(0, 0, w, h);
    ['CLIP', 'YOUR', 'WORK', 'HERE'].forEach((t, i) => { x.fillStyle = i % 2 ? PINK : SUN; x.font = font(700, h * 0.2); x.fillText(t, w * 0.06, h * (0.22 + i * 0.22)); });
  });
  makeArt('Cutouts', 0.5, 0.5, (x, w, h, r) => {
    x.fillStyle = BLUE; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 7; i++) { x.fillStyle = pick(r, [PINK, PAPER, INK, ORANGE, SUN]); blob(x, r() * w, r() * h, w * (0.1 + r() * 0.16), r); }
  });
  makeArt('Grid Study', 0.4, 0.5, (x, w, h, r) => {
    x.fillStyle = PAPER; x.fillRect(0, 0, w, h);
    const c = 4, rw = 5, cw = w / c, ch = h / rw, cols = [RED, BLUE, SUN, TEAL, PINK, INK];
    for (let i = 0; i < c; i++) for (let j = 0; j < rw; j++) {
      x.fillStyle = pick(r, cols); x.fillRect(i * cw + 3, j * ch + 3, cw - 6, ch - 6);
      x.fillStyle = pick(r, [PAPER, INK, SUN]); x.beginPath();
      const t = r(); if (t < 0.4) x.arc(i * cw + cw / 2, j * ch + ch / 2, cw * 0.3, 0, 7); else if (t < 0.7) x.arc(i * cw + cw / 2, j * ch + ch - 3, cw * 0.4, Math.PI, 0); else { x.moveTo(i * cw + 6, j * ch + ch - 6); x.lineTo(i * cw + cw / 2, j * ch + 8); x.lineTo(i * cw + cw - 6, j * ch + ch - 6); }
      x.fill();
    }
  });
  makeArt('Line Map', 0.6, 0.42, (x, w, h, r) => {
    x.fillStyle = PAPER; x.fillRect(0, 0, w, h); x.lineCap = x.lineJoin = 'round';
    for (const col of [RED, GREEN, ORANGE, BLUE, SUN, PURPLE]) {
      x.strokeStyle = col; x.lineWidth = 16; x.beginPath();
      let px = r() * w * 0.3, py = r() * h; x.moveTo(px, py);
      for (let k = 0; k < 4; k++) { const dx = w * (0.15 + r() * 0.2); const dy = pick(r, [-1, 0, 1]) * dx * 0.7; px += dx; py = Math.max(20, Math.min(h - 20, py + dy)); x.lineTo(px, py); }
      x.stroke();
    }
    for (let k = 0; k < 9; k++) { x.fillStyle = '#fff'; x.strokeStyle = INK; x.lineWidth = 4; x.beginPath(); x.arc(r() * w, r() * h, 9, 0, 7); x.fill(); x.stroke(); }
  });
  makeArt('Skyline at Dusk', 0.6, 0.42, (x, w, h, r) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, PINK); g.addColorStop(0.6, ORANGE); g.addColorStop(1, SUN);
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = PAPER; x.beginPath(); x.arc(w * 0.7, h * 0.4, h * 0.16, 0, 7); x.fill();
    x.fillStyle = INK; let px = 0;
    while (px < w) { const bw = 18 + r() * 40, bh = h * (0.15 + r() * 0.45); x.fillRect(px, h * 0.78 - bh, bw, bh); px += bw + 2; }
    x.fillRect(0, h * 0.78, w, h); x.fillStyle = ORANGE; for (let y = h * 0.82; y < h; y += 10) x.fillRect(w * r() * 0.5, y, w * (0.2 + r() * 0.4), 3);
  });
  makeArt('Rings', 0.45, 0.45, (x, w, h) => {
    x.fillStyle = TEAL; x.fillRect(0, 0, w, h);
    for (let i = 9; i > 0; i--) { x.fillStyle = i % 2 ? PAPER : TEAL; x.beginPath(); x.arc(w * 0.45 + i * 3, h * 0.55 - i * 2, i * w * 0.05, 0, 7); x.fill(); }
    x.fillStyle = INK; x.font = font(700, w * 0.06); x.fillText('OPEN STUDIO · SAT', w * 0.06, h * 0.1);
  });
  makeArt('Zine No. 07', 0.4, 0.54, (x, w, h, r) => {
    x.fillStyle = PAPER; x.fillRect(0, 0, w, h); x.strokeStyle = INK; x.lineWidth = 8; x.strokeRect(14, 14, w - 28, h - 28);
    x.fillStyle = INK; x.font = font(700, w * 0.3); x.fillText('ZINE', w * 0.1, h * 0.27);
    x.font = font(500, w * 0.07); x.fillText('No. 07 · free, take one', w * 0.1, h * 0.36);
    x.globalCompositeOperation = 'multiply';
    x.fillStyle = '#ffd3e6'; x.fillRect(w * 0.1, h * 0.42, w * 0.8, h * 0.45);
    x.save(); x.beginPath(); x.rect(w * 0.1, h * 0.42, w * 0.8, h * 0.45); x.clip();
    halftone(x, w, h, PINK, (u, v) => Math.max(0, Math.sin(u * 5 + v * 3) * 0.5 + 0.5 - (v < 0.42 ? 9 : 0)));
    x.restore(); x.globalCompositeOperation = 'source-over';
    x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); for (let k = 0; k < 40; k++) x.lineTo(w * (0.12 + r() * 0.76), h * (0.45 + r() * 0.4)); x.stroke();
  });
  makeArt('Flowers for the Block', 0.42, 0.56, (x, w, h, r) => {
    x.fillStyle = '#ffe8f1'; x.fillRect(0, 0, w, h);
    for (let k = 0; k < 6; k++) {
      const fx = w * (0.15 + r() * 0.7), fy = h * (0.15 + r() * 0.45);
      x.strokeStyle = GREEN; x.lineWidth = 7; x.beginPath(); x.moveTo(fx, fy); x.quadraticCurveTo(fx + (r() - 0.5) * 80, h * 0.8, fx + (r() - 0.5) * 40, h); x.stroke();
      const pc = pick(r, [PINK, ORANGE, RED, PURPLE]);
      for (let p = 0; p < 6; p++) { const a = p / 6 * Math.PI * 2; x.fillStyle = pc; x.beginPath(); x.ellipse(fx + Math.cos(a) * 22, fy + Math.sin(a) * 22, 18, 11, a, 0, 7); x.fill(); }
      x.fillStyle = SUN; x.beginPath(); x.arc(fx, fy, 12, 0, 7); x.fill();
    }
  });
  makeArt('Open Studio Banner', 0.3, 0.78, (x, w, h) => {
    x.fillStyle = RED; x.fillRect(0, 0, w, h);
    x.fillStyle = PAPER; x.font = font(700, w * 0.34); x.textAlign = 'center';
    'ART HERE'.split('').forEach((ch, i) => x.fillText(ch, w / 2, h * (0.12 + i * 0.112)));
  });
}

/* ---------- binder clip + hanging print ---------- */
function makeClipProto() {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-0.026, 0.034); s.lineTo(0.026, 0.034); s.lineTo(0.005, 0); s.lineTo(-0.005, 0); s.lineTo(-0.026, 0.034);
  const body = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 1 });
  body.translate(0, 0, -0.025); body.rotateY(Math.PI / 2);
  const bm = new THREE.Mesh(body, new THREE.MeshStandardMaterial({ color: CLIP, roughness: 0.3, metalness: 0.25 }));
  bm.castShadow = true; g.add(bm);
  const wire = new THREE.MeshStandardMaterial({ color: '#d9d4c4', roughness: 0.25, metalness: 0.6 });
  for (const sd of [-1, 1]) {
    const pts = [[-0.02, 0.03, sd * 0.024], [-0.02, 0.058, sd * 0.012], [-0.017, 0.074, 0], [0.017, 0.074, 0], [0.02, 0.058, sd * 0.012], [0.02, 0.03, sd * 0.024]].map((p) => new THREE.Vector3(...p));
    const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.0018, 5), wire);
    g.add(t);
  }
  g.position.y = -0.074;   // the wire handles loop over the rope at the origin
  const wrap = new THREE.Group(); wrap.add(g); wrap.scale.setScalar(1.5);
  return wrap;
}
const clipProto = makeClipProto();
const CLIP_DROP = 0.074 * 1.5;      // from rope to jaws
const paperBack = new THREE.MeshStandardMaterial({ color: '#f1ead6', roughness: 0.95 });
const clips = [];
const printMeshes = [];

function addClip(node, art, yaw) {
  const root = new THREE.Group();
  root.add(clipProto.clone());
  const pivot = new THREE.Group(); pivot.position.y = -CLIP_DROP + 0.008; root.add(pivot);
  const geo = new THREE.PlaneGeometry(art.w, art.h); geo.translate(0, -art.h / 2, 0.0015);
  const front = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: art.tex, roughness: 0.85 }));
  const back = new THREE.Mesh(geo, paperBack); back.rotation.y = Math.PI;
  front.castShadow = back.castShadow = true;
  pivot.add(front, back);
  scene.add(root);
  const c = { node, art, root, pivot, yaw, phase: Math.random() * 10, swing: 0, vel: 0 };
  front.userData.clip = back.userData.clip = c;
  printMeshes.push(front, back);
  clips.push(c); load[node] += Math.min(1.2, art.w * art.h * 4);
  updateStats();
  return c;
}
function removeClip(c) {
  scene.remove(c.root);
  const i = clips.indexOf(c); if (i >= 0) clips.splice(i, 1);
  for (let k = printMeshes.length - 1; k >= 0; k--) if (printMeshes[k].userData.clip === c) printMeshes.splice(k, 1);
  load[c.node] = Math.max(0, load[c.node] - Math.min(1.2, c.art.w * c.art.h * 4));
  updateStats();
}
function clearClips() { while (clips.length) removeClip(clips[0]); }

function updateClips(dt) {
  for (const c of clips) {
    const o = c.node * 3;
    c.root.position.set(P[o], P[o + 1], P[o + 2]);
    c.root.rotation.y = c.yaw;
    // a damped pendulum pushed by the wind
    const push = state.wind * (Math.sin(time * 1.4 + c.phase) * 0.8 + Math.sin(time * 3.1 + c.phase * 2) * 0.3);
    c.vel += (push * 1.2 - c.swing * 9) * dt; c.vel *= 0.96; c.swing += c.vel * dt * 2;
    c.pivot.rotation.x = c.swing;
    c.pivot.rotation.z = Math.sin(time * 0.9 + c.phase) * state.wind * 0.08;
  }
}

function faceCamera(node) {
  const o = node * 3; return Math.atan2(camera.position.x - P[o], camera.position.z - P[o + 2]);
}
function fillWithWork(n = 18) {
  const r = Math.random, used = new Set(clips.map((c) => c.node));
  let tries = 0;
  while (n > 0 && tries++ < 400) {
    const i = 2 + Math.floor(r() * (COLS - 4)), j = 2 + Math.floor(r() * (ROWS - 4)), k = id(i, j);
    if (used.has(k) || pinKind[k] || !degree[k] || P[k * 3 + 1] < 1.6) continue;
    let near = false; for (const u of used) { const ui = u % COLS, uj = Math.floor(u / COLS); if (Math.abs(ui - i) < 3 && Math.abs(uj - j) < 3) near = true; }
    if (near) continue;
    used.add(k); addClip(k, arts[Math.floor(r() * arts.length)], faceCamera(k) + (r() - 0.5) * 0.6); n--;
  }
}

/* ---------- people ---------- */
const peopleGroup = new THREE.Group(); scene.add(peopleGroup);
const people = [];
{
  const r = rng(29), tones = ['#b89a4a', '#8f7530', '#d4b65c', '#6f5a20', '#a5873a', '#c8a24a'];
  const legGeo = new THREE.BoxGeometry(0.13, 0.82, 0.15); legGeo.translate(0, -0.41, 0);
  const bodyGeo = new THREE.CapsuleGeometry(0.2, 0.48, 4, 8), headGeo = new THREE.SphereGeometry(0.12, 12, 10);
  for (let n = 0; n < 16; n++) {
    const mat = std(pick(r, tones), { flatShading: true }), g = new THREE.Group();
    const s = 0.88 + r() * 0.22;
    const l1 = new THREE.Mesh(legGeo, mat), l2 = new THREE.Mesh(legGeo, mat);
    l1.position.set(-0.1, 0.86, 0); l2.position.set(0.1, 0.86, 0);
    const body = new THREE.Mesh(bodyGeo, mat); body.position.y = 1.22;
    const head = new THREE.Mesh(headGeo, mat); head.position.y = 1.66;
    for (const m of [l1, l2, body, head]) { m.castShadow = true; g.add(m); }
    g.scale.setScalar(s);
    const standing = n < 4;
    const p = { g, l1, l2, head, x: standing ? (r() - 0.5) * 6 : (r() - 0.5) * 50, z: lerp(-3.6, 2.4, r()), speed: standing ? 0 : (r() < 0.5 ? -1 : 1) * (1 + r() * 0.5), phase: r() * 6 };
    g.position.set(p.x, WALK, p.z);
    g.rotation.y = standing ? r() * Math.PI * 2 : (p.speed > 0 ? Math.PI / 2 : -Math.PI / 2);
    if (standing) { head.rotation.x = -0.45; head.position.z = -0.02; }
    peopleGroup.add(g); people.push(p);
  }
}
function updatePeople(dt) {
  for (const p of people) {
    if (!p.speed) { p.g.rotation.y += Math.sin(time * 0.3 + p.phase) * 0.002; continue; }
    p.x += p.speed * dt; if (p.x > 26) p.x = -26; if (p.x < -26) p.x = 26;
    p.g.position.x = p.x;
    const sw = Math.sin(time * 6 * Math.abs(p.speed) + p.phase) * 0.5;
    p.l1.rotation.x = sw; p.l2.rotation.x = -sw;
    p.g.position.y = WALK + Math.abs(Math.cos(time * 6 * Math.abs(p.speed) + p.phase)) * 0.03;
  }
}

/* ---------- picking + tools ---------- */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), _v = new THREE.Vector3();
const marker = new THREE.Mesh(new THREE.RingGeometry(0.07, 0.1, 24), new THREE.MeshBasicMaterial({ color: '#3d2f05', depthTest: false, transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
marker.renderOrder = 10; marker.visible = false; scene.add(marker);
// the sculpt brush: a soft sphere showing how much of the net a stroke moves
const brushBall = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.MeshBasicMaterial({ color: '#7a5a00', transparent: true, opacity: 0.12, depthWrite: false }));
const brushRing = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), new THREE.MeshBasicMaterial({ color: '#5a4512', wireframe: true, transparent: true, opacity: 0.18, depthWrite: false }));
brushBall.add(brushRing); brushBall.visible = false; brushBall.renderOrder = 9; scene.add(brushBall);
let hoverNode = -1, drag = null, stroke = null, cutting = null;

function setNDC(e) {
  const b = renderer.domElement.getBoundingClientRect();
  ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
  return b;
}
function nearestNode(e, maxPx = 26) {
  const b = setNDC(e);
  let best = -1, bd = maxPx * maxPx;
  for (let k = 0; k < N; k++) {
    if (!degree[k]) continue;
    _v.set(P[k * 3], P[k * 3 + 1], P[k * 3 + 2]).project(camera);
    if (_v.z > 1) continue;
    const dx = (_v.x - ndc.x) * b.width / 2, dy = (_v.y - ndc.y) * b.height / 2, d = dx * dx + dy * dy;
    if (d < bd) { bd = d; best = k; }
  }
  return best;
}
function hitPrint(e) {
  setNDC(e); ray.setFromCamera(ndc, camera);
  const h = ray.intersectObjects(printMeshes, false)[0];
  return h ? h.object.userData.clip : null;
}

const HINTS = {
  look: 'Drag to orbit · scroll or pinch to zoom · right-drag to pan',
  sculpt: {
    pull: 'Drag any part of the net and the whole area comes with it · Shift slides along the ground · ⌘/Ctrl-Z undoes',
    puff: 'Drag up to puff the net out into a bubble, down to dent it in · ⌘/Ctrl-Z undoes',
    smooth: 'Rub over the net to smooth out lumps and creases · ⌘/Ctrl-Z undoes',
  },
  poles: 'Click a knot to add or remove a pole · drag a pole to move it, or tug the net and let go',
  cut: 'Drag across ropes to cut them and change the outline · Shift-drag to mend',
  clip: 'Click a knot to clip the selected work there · click a hung work to unclip it',
};
function setTool(t) {
  state.tool = t;
  document.querySelectorAll('#tools button[data-tool]').forEach((b) => b.classList.toggle('on', b.dataset.tool === t));
  $('#sculpt-opts').hidden = t !== 'sculpt';
  $('#cut-opts').hidden = t !== 'cut';
  updateHint();
  marker.visible = false; brushBall.visible = false; hoverNode = -1;
  renderer.domElement.style.cursor = '';
}
function updateHint() {
  const h = HINTS[state.tool];
  $('#hint').textContent = typeof h === 'string' ? h : h[state.brush];
}
function setBrush(b) {
  state.brush = b;
  document.querySelectorAll('#brush button').forEach((x) => x.classList.toggle('on', x.dataset.v === b));
  updateHint();
}

function dragPlane(pt, shift) {
  const n = new THREE.Vector3();
  if (shift) n.set(0, 1, 0);
  else { camera.getWorldDirection(n); n.y = 0; if (n.lengthSq() < 1e-4) n.set(0, 0, 1); n.normalize(); }
  return new THREE.Plane().setFromNormalAndCoplanarPoint(n, pt);
}
function planeHit(e, plane) { setNDC(e); ray.setFromCamera(ndc, camera); return ray.ray.intersectPlane(plane, new THREE.Vector3()); }

/* --- sculpting --- */
function brushWeights(cx, cy, cz, R) {
  const w = new Float32Array(N);
  for (let k = 0; k < N; k++) {
    const d = Math.hypot(T[k * 3] - cx, T[k * 3 + 1] - cy, T[k * 3 + 2] - cz);
    if (d < R) w[k] = 0.5 * (1 + Math.cos(Math.PI * d / R));
  }
  return w;
}
function formNormals(src) {
  const n = new Float32Array(N * 3), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const at = (i, j) => id(Math.min(COLS - 1, Math.max(0, i)), Math.min(ROWS - 1, Math.max(0, j))) * 3;
  for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
    const r = at(i + 1, j), l = at(i - 1, j), u = at(i, j + 1), d = at(i, j - 1);
    a.set(src[r] - src[l], src[r + 1] - src[l + 1], src[r + 2] - src[l + 2]);
    b.set(src[u] - src[d], src[u + 1] - src[d + 1], src[u + 2] - src[d + 2]);
    c.crossVectors(b, a).normalize();
    n.set([c.x, c.y, c.z], id(i, j) * 3);
  }
  return n;
}
function syncPinsToForm(w) { for (let k = 0; k < N; k++) if (pinKind[k] && w[k] > 0) PIN.set(T.subarray(k * 3, k * 3 + 3), k * 3); }
function clampForm() { for (let k = 0; k < N; k++) if (T[k * 3 + 1] < FLOOR) T[k * 3 + 1] = FLOOR; }

function startStroke(e, k) {
  pushUndo();
  if (state.hold < 0.5) setHold(0.75);   // sculpting needs the net to hold its form
  const c = [T[k * 3], T[k * 3 + 1], T[k * 3 + 2]];
  stroke = { k, x0: e.clientX, y0: e.clientY, T0: T.slice(), w: brushWeights(...c, state.brushR), shift: e.shiftKey };
  if (state.brush === 'pull') { stroke.pt = new THREE.Vector3(...c); stroke.plane = dragPlane(stroke.pt, e.shiftKey); stroke.start = planeHit(e, stroke.plane); }
  if (state.brush === 'puff') stroke.n = formNormals(T);
  showBrush(k);
}
function moveStroke(e) {
  const s = stroke;
  if (state.brush === 'pull') {
    if (e.shiftKey !== s.shift) { // switch between up/down and along-the-ground mid-stroke
      s.T0 = T.slice(); s.shift = e.shiftKey; s.pt.set(T[s.k * 3], T[s.k * 3 + 1], T[s.k * 3 + 2]); s.plane = dragPlane(s.pt, s.shift); s.start = planeHit(e, s.plane);
    }
    const hit = planeHit(e, s.plane); if (!hit || !s.start) return;
    const dx = hit.x - s.start.x, dy = hit.y - s.start.y, dz = hit.z - s.start.z;
    for (let k = 0; k < N; k++) { const w = s.w[k]; if (!w) continue; T[k * 3] = s.T0[k * 3] + dx * w; T[k * 3 + 1] = s.T0[k * 3 + 1] + dy * w; T[k * 3 + 2] = s.T0[k * 3 + 2] + dz * w; }
  } else if (state.brush === 'puff') {
    const amt = (s.y0 - e.clientY) * 0.012;
    for (let k = 0; k < N; k++) { const w = s.w[k]; if (!w) continue; for (let a = 0; a < 3; a++) T[k * 3 + a] = s.T0[k * 3 + a] + s.n[k * 3 + a] * amt * w; }
  } else {
    const k0 = nearestNode(e, 80); if (k0 < 0) return;
    s.k = k0;
    const w = brushWeights(T[k0 * 3], T[k0 * 3 + 1], T[k0 * 3 + 2], state.brushR); s.w = w;
    const src = T.slice();
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
      const k = id(i, j); if (!w[k]) continue;
      let ax = 0, ay = 0, az = 0, n = 0;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= COLS || jj >= ROWS) continue;
        const q = id(ii, jj) * 3; ax += src[q]; ay += src[q + 1]; az += src[q + 2]; n++;
      }
      const f = w[k] * 0.35;
      T[k * 3] = lerp(src[k * 3], ax / n, f); T[k * 3 + 1] = lerp(src[k * 3 + 1], ay / n, f); T[k * 3 + 2] = lerp(src[k * 3 + 2], az / n, f);
    }
  }
  clampForm(); syncPinsToForm(s.w); computeRest();
  showBrush(s.k);
}
function showBrush(k) {
  brushBall.visible = true;
  brushBall.position.set(P[k * 3], P[k * 3 + 1], P[k * 3 + 2]);
  brushBall.scale.setScalar(state.brushR);
}

/* --- cutting --- */
const SX = new Float32Array(N), SY = new Float32Array(N), SV = new Uint8Array(N);
function projectAll() {
  const b = renderer.domElement.getBoundingClientRect();
  for (let k = 0; k < N; k++) {
    _v.set(P[k * 3], P[k * 3 + 1], P[k * 3 + 2]).project(camera);
    SV[k] = _v.z < 1 ? 1 : 0;
    SX[k] = b.left + (_v.x + 1) / 2 * b.width; SY[k] = b.top + (1 - _v.y) / 2 * b.height;
  }
}
function segDist(px, py, ax, ay, bx, by) {
  const vx = bx - ax, vy = by - ay, l = vx * vx + vy * vy;
  const t = l ? Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / l)) : 0;
  return Math.hypot(px - ax - vx * t, py - ay - vy * t);
}
function cutAlong(x0, y0, x1, y1, mend) {
  projectAll();
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 3)), tol = mend ? 14 : 5;
  let changed = false;
  for (let e = 0; e < E; e++) {
    if (alive[e] === (mend ? 1 : 0)) continue;
    const a = EA[e], b = EB[e]; if (!SV[a] || !SV[b]) continue;
    for (let s = 0; s <= steps; s++) {
      const px = lerp(x0, x1, s / steps), py = lerp(y0, y1, s / steps);
      if (segDist(px, py, SX[a], SY[a], SX[b], SY[b]) < tol) { alive[e] = mend ? 1 : 0; changed = true; break; }
    }
  }
  if (changed) netChanged();
}

/* --- pointer routing --- */
stage.addEventListener('pointerdown', (e) => {
  if (state.tool === 'look' || e.button !== 0) return;
  let handled = false;
  if (state.tool === 'clip') {
    const c = hitPrint(e);
    if (c) { removeClip(c); handled = true; }
    else {
      const k = nearestNode(e);
      if (k >= 0 && arts[selectedArt]) { addClip(k, arts[selectedArt], faceCamera(k)); handled = true; }
    }
  } else if (state.tool === 'sculpt') {
    const k = nearestNode(e, 40);
    if (k >= 0) { startStroke(e, k); handled = true; }
  } else if (state.tool === 'cut') {
    pushUndo();
    cutting = { x: e.clientX, y: e.clientY, mend: e.shiftKey };
    cutAlong(e.clientX, e.clientY, e.clientX, e.clientY, cutting.mend);
    handled = true;
  } else if (state.tool === 'poles') {
    const k = nearestNode(e);
    if (k >= 0) {
      pushUndo();
      const was = pinKind[k];
      if (!was) { pinKind[k] = 1; PIN.set(P.subarray(k * 3, k * 3 + 3), k * 3); }
      const pt = new THREE.Vector3(P[k * 3], P[k * 3 + 1], P[k * 3 + 2]);
      drag = { k, was, pt, shift: e.shiftKey, plane: dragPlane(pt, e.shiftKey), offset: null, x0: e.clientX, y0: e.clientY, moved: false };
      renderer.domElement.style.cursor = 'grabbing';
      handled = true;
    }
  }
  if (handled) { stage.setPointerCapture(e.pointerId); e.stopPropagation(); e.preventDefault(); }
}, { capture: true });

stage.addEventListener('pointermove', (e) => {
  if (stroke) { moveStroke(e); return; }
  if (cutting) { cutAlong(cutting.x, cutting.y, e.clientX, e.clientY, cutting.mend || e.shiftKey); cutting.x = e.clientX; cutting.y = e.clientY; return; }
  if (drag) {
    if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 4) drag.moved = true;
    if (!drag.moved) return;
    if (e.shiftKey !== drag.shift) { drag.shift = e.shiftKey; drag.pt.set(PIN[drag.k * 3], PIN[drag.k * 3 + 1], PIN[drag.k * 3 + 2]); drag.plane = dragPlane(drag.pt, drag.shift); drag.offset = null; }
    const hit = planeHit(e, drag.plane);
    if (hit) {
      if (!drag.offset) drag.offset = drag.pt.clone().sub(hit);
      hit.add(drag.offset);
      PIN[drag.k * 3] = hit.x; PIN[drag.k * 3 + 1] = Math.max(FLOOR, Math.min(12, hit.y)); PIN[drag.k * 3 + 2] = hit.z;
    }
    return;
  }
  if (state.tool === 'look' || e.buttons) { marker.visible = brushBall.visible = false; return; }
  if (state.tool === 'cut') { marker.visible = false; renderer.domElement.style.cursor = 'crosshair'; return; }
  const overPrint = state.tool === 'clip' && hitPrint(e);
  hoverNode = overPrint ? -1 : nearestNode(e, state.tool === 'sculpt' ? 40 : 26);
  if (state.tool === 'sculpt') { marker.visible = false; if (hoverNode >= 0) showBrush(hoverNode); else brushBall.visible = false; }
  else marker.visible = hoverNode >= 0;
  renderer.domElement.style.cursor = overPrint ? 'not-allowed' : hoverNode >= 0 ? (state.tool === 'poles' || state.tool === 'sculpt' ? 'grab' : 'crosshair') : '';
});
function endPointer() {
  if (stroke) { stroke = null; brushBall.visible = false; }
  if (cutting) cutting = null;
  if (drag) {
    const k = drag.k;
    if (!drag.moved) pinKind[k] = drag.was ? 0 : 1;          // a click adds or removes a pole
    else if (!drag.was) pinKind[k] = 0;                      // tugged rope springs back
    if (pinKind[k]) T.set(PIN.subarray(k * 3, k * 3 + 3), k * 3);
    pinsChanged();
    drag = null; renderer.domElement.style.cursor = '';
  }
}
stage.addEventListener('pointerup', endPointer);
stage.addEventListener('pointercancel', endPointer);

addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); return; }
  if (e.target.matches('input')) return;
  const t = { 1: 'look', 2: 'sculpt', 3: 'poles', 4: 'cut', 5: 'clip' }[e.key];
  if (t) setTool(t);
  if (e.key === '[' || e.key === ']') { const v = Math.min(4, Math.max(0.5, state.brushR + (e.key === ']' ? 0.25 : -0.25))); state.brushR = v; $('#brushR').value = v; }
});

/* ---------- UI ---------- */
function updateStats() {
  let np = 0; for (let k = 0; k < N; k++) if (pinKind[k] === 1 && PIN[k * 3 + 1] > WALK + 0.4) np++;
  $('#stats').textContent = `${clips.length} work${clips.length === 1 ? '' : 's'} up · ${np} poles`;
}
function fmt() {
  $('#len-o').textContent = `${state.len} m`; $('#wid-o').textContent = `${state.wid} m`; $('#hgt-o').textContent = `${state.H.toFixed(1)} m`;
  $('#slack-o').textContent = `${Math.round((state.slack - 1) * 100)}%`; $('#wind-o').textContent = state.wind < 0.05 ? 'still' : state.wind < 0.4 ? 'breeze' : state.wind < 0.75 ? 'gusty' : 'blustery';
  $('#hold-o').textContent = state.hold < 0.15 ? 'hangs free' : state.hold < 0.6 ? 'soft' : state.hold < 0.9 ? 'holds its form' : 'rigid';
}
function syncUI() {
  document.querySelectorAll('.presets button').forEach((b) => b.classList.toggle('on', b.dataset.v === state.preset));
  document.querySelectorAll('#places button').forEach((b) => b.classList.toggle('on', b.dataset.v === place.slug));
  const hasPhoto = !!place.photo;
  const pb = document.querySelector('#backdrop [data-v=photo]'); pb.disabled = !hasPhoto;
  document.querySelectorAll('#backdrop button').forEach((b) => b.classList.toggle('on', b.dataset.v === (hasPhoto ? state.backdrop : 'model')));
  $('#photoY-row').hidden = !(hasPhoto && state.backdrop === 'photo');
  $('#photo-note').textContent = hasPhoto
    ? `Using your Google Earth view of ${place.name}. Add another to replace it.`
    : `Screenshot a Google Earth street view of ${place.name} and add it here. It gets washed in yellow and wrapped behind the net.`;
  fmt();
}

function applyBackdrop() {
  const usePhoto = state.backdrop === 'photo' && place.photo;
  for (const [slug, g] of Object.entries(placeGroups)) g.visible = !usePhoto && slug === place.slug;
  photoMesh.visible = !!usePhoto;
  if (usePhoto) showPhoto(place.photo);
  syncUI();
}
function setPlace(slug) {
  place = PLACES.find((p) => p.slug === slug);
  if (!placeGroups[slug]) { const g = new THREE.Group(); place.build(g); placeGroups[slug] = g; scene.add(g); }
  state.backdrop = place.photo ? 'photo' : 'model';
  applyBackdrop();
}
function applyWash() {
  const w = state.wash;
  scene.fog.near = lerp(140, 12, w); scene.fog.far = lerp(700, 170, w);
  photoMat.uniforms.wash.value = w;
}

function buildUI() {
  const places = $('#places');
  for (const p of PLACES) { const b = document.createElement('button'); b.textContent = p.name; b.dataset.v = p.slug; b.onclick = () => setPlace(p.slug); places.append(b); }
  for (const [k, p] of Object.entries(PRESETS)) { const b = document.createElement('button'); b.textContent = p.label; b.dataset.v = k; b.onclick = () => applyPreset(k); $(p.group === 'form' ? '#forms' : '#tents').append(b); }
  document.querySelectorAll('#brush button').forEach((b) => b.onclick = () => setBrush(b.dataset.v));
  $('#brushR').oninput = (e) => { state.brushR = +e.target.value; };
  $('#hold').oninput = (e) => { state.hold = +e.target.value; fmt(); };
  $('#undo').onclick = undo;
  $('#mend').onclick = () => { pushUndo(); alive.fill(1); netChanged(); };
  document.querySelectorAll('#backdrop button').forEach((b) => b.onclick = () => { state.backdrop = b.dataset.v; applyBackdrop(); });
  document.querySelectorAll('#tools button[data-tool]').forEach((b) => b.onclick = () => setTool(b.dataset.tool));

  $('#upload-photo').onchange = (e) => {
    const f = e.target.files[0]; if (!f) return;
    const img = new Image();
    img.onload = () => { place.photo = photoTex(img); state.backdrop = 'photo'; applyBackdrop(); };
    img.src = URL.createObjectURL(f); e.target.value = '';
  };
  $('#photoY').oninput = (e) => { state.photoY = +e.target.value; photoMesh.position.y = PHOTO_H / 2 + state.photoY; };
  $('#wash').oninput = (e) => { state.wash = +e.target.value; applyWash(); };
  for (const [idEl, key] of [['len', 'len'], ['wid', 'wid'], ['hgt', 'H']]) $('#' + idEl).oninput = (e) => { rescale(key, +e.target.value); fmt(); };
  $('#slack').oninput = (e) => { state.slack = +e.target.value; fmt(); };
  $('#wind').oninput = (e) => { state.wind = +e.target.value; fmt(); };
  $('#people').onchange = (e) => { peopleGroup.visible = e.target.checked; };
  $('#fill').onclick = () => fillWithWork();
  $('#clear').onclick = clearClips;
  $('#reset-view').onclick = homeView;
  $('#save').onclick = () => {
    marker.visible = false; renderer.render(scene, camera);
    const a = document.createElement('a'); a.download = `the-net-${place.slug}.png`; a.href = renderer.domElement.toDataURL('image/png'); a.click();
  };
  const toggle = $('#panel-toggle'), panel = $('#panel');
  if (matchMedia('(max-width: 860px)').matches) { panel.classList.add('closed'); toggle.setAttribute("aria-expanded", "false"); } else toggle.textContent = "Hide controls ▴";
  toggle.onclick = () => { const closed = panel.classList.toggle("closed"); toggle.textContent = closed ? "Controls ▾" : "Hide controls ▴"; toggle.setAttribute('aria-expanded', String(!closed)); };
  const tt = $("#tray-toggle"), tw = $("#tray-wrap");
  tt.onclick = () => { tw.hidden = !tw.hidden; tt.textContent = tw.hidden ? "Show works ▴" : "Hide works ▾"; tt.setAttribute("aria-expanded", String(!tw.hidden)); };
}

function renderTray() {
  const tray = $('#tray'); tray.innerHTML = '';
  const add = document.createElement('label'); add.className = 'add'; add.title = 'Add your own work';
  add.innerHTML = '<input type="file" accept="image/*" multiple aria-label="Add your own work"><span>＋<br>your<br>work</span>';
  add.querySelector('input').onchange = (e) => {
    for (const f of e.target.files) {
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, 1024 / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        const long = 0.6, asp = img.width / img.height;
        addArt(f.name, c, asp >= 1 ? long : long * asp, asp >= 1 ? long / asp : long);
        selectedArt = arts.length - 1; renderTray(); setTool('clip');
      };
      img.src = URL.createObjectURL(f);
    }
  };
  tray.append(add);
  arts.forEach((a, i) => {
    const b = document.createElement('button'); b.title = a.name; b.className = i === selectedArt ? 'on' : '';
    const im = new Image(); im.src = a.thumb; im.alt = a.name; b.append(im);
    b.onclick = () => { selectedArt = i; renderTray(); setTool('clip'); };
    tray.append(b);
  });
}

function homeView() {
  controls.target.copy(HOME.target);
  const far = camera.aspect < 0.9 ? 1.2 : 1;   // step back a little on tall phone screens
  camera.position.copy(HOME.pos).sub(HOME.target).multiplyScalar(far).add(HOME.target);
}
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = camera.aspect < 0.9 ? 68 : 45; camera.updateProjectionMatrix();
}
addEventListener('resize', resize);

/* ---------- go ---------- */
try { await Promise.race([document.fonts.load('700 40px "Space Grotesk"'), new Promise((r) => setTimeout(r, 1500))]); } catch {}
makePrints();
buildUI();
renderTray();
setTool('sculpt');
setBrush('pull');
resize();
homeView();
applyWash();
setPlace('times-square');
applyPreset('ribbon');
undoStack.length = 0;
for (const p of PLACES) tryLoadPhoto(p);
fillWithWork(12);

let last = performance.now();
renderer.setAnimationLoop((now) => {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  acc += dt; let n = 0;
  while (acc >= H_STEP && n < 6) { physicsStep(H_STEP); acc -= H_STEP; n++; }
  if (n === 6) acc = 0;
  drawNet();
  updateClips(dt);
  if (peopleGroup.visible) updatePeople(dt);
  if (marker.visible && hoverNode >= 0) { marker.position.set(P[hoverNode * 3], P[hoverNode * 3 + 1], P[hoverNode * 3 + 2]); marker.quaternion.copy(camera.quaternion); }
  controls.update();
  renderer.render(scene, camera);
});
