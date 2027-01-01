// Real-scale desk gear, built from code. 1 unit = 1cm. Used by the homepage planner
// and by src/illustrations.js, so every picture on the site shares one look.
import {
  BoxGeometry, BufferAttribute, CanvasTexture, CapsuleGeometry, CatmullRomCurve3, Color, CylinderGeometry,
  Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry,
  Quaternion, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3, RepeatWrapping,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const C = { tape: '#ee3600', ink: '#19191c', white: '#efebe2', grey: '#c9c6bf', slate: '#6b6a6f', dark: '#26262b', ice: '#9b9890', oak: '#c9975c', red: '#ee3600' };
const cache = new Map();
export function mat(color, roughness = 0.55, extra = {}) {
  const key = JSON.stringify([color, roughness, extra]);
  if (!cache.has(key)) cache.set(key, new MeshStandardMaterial({ color, roughness, metalness: 0, ...extra }));
  return cache.get(key);
}
const metal = (color = '#aeb6bf') => mat(color, 0.32, { metalness: 0.85 });
function add(group, geometry, material, x = 0, y = 0, z = 0, rotation) {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(x, y, z);
  if (rotation) mesh.rotation.set(...rotation);
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}
const box = (w, h, d, r = 0.4, s = 4) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const cyl = (r1, r2, h, s = 40) => new CylinderGeometry(r1, r2, h, s);

function canvas(w, h, draw) {
  const el = document.createElement('canvas');
  el.width = w; el.height = h;
  draw(el.getContext('2d'), w, h);
  const texture = new CanvasTexture(el);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
let oakTexture;
function oak() {
  oakTexture ||= canvas(1024, 512, (c, w, h) => {
    c.fillStyle = '#9a683f'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      const y = rnd() * h, a = 2 + rnd() * 7, f = 0.002 + rnd() * 0.004, p = rnd() * 6;
      c.strokeStyle = `rgba(${rnd() > 0.35 ? '62,34,16' : '205,150,100'},${0.05 + rnd() * 0.16})`;
      c.lineWidth = 0.6 + rnd() * 2.2; c.beginPath();
      for (let x = 0; x <= w; x += 16) c.lineTo(x, y + Math.sin(x * f + p) * a);
      c.stroke();
    }
  });
  const t = oakTexture.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}

export function desk(width = 120, depth = 60) {
  const g = new Group();
  const map = oak(); map.repeat.set(width / 110, depth / 60);
  add(g, box(width, 2.6, depth, 0.5), new MeshStandardMaterial({ map, roughness: 0.5 }), 0, -1.3, 0);
  const leg = mat('#2b2b30', 0.5);
  for (const sx of [-1, 1]) {
    const x = sx * (width / 2 - 9);
    for (const sz of [-1, 1]) add(g, box(3.4, 70, 3.4, 0.5), leg, x, -37.6, sz * (depth / 2 - 6));
    add(g, box(3.4, 3.4, depth - 12, 0.5), leg, x, -4.3, 0);
    add(g, box(3.4, 3.4, depth - 12, 0.5), leg, x, -66, 0);
  }
  add(g, box(width - 18, 3.4, 2.4, 0.5), leg, 0, -4.3, -depth / 2 + 6);
  return g;
}

// A tape measure pulled along the front edge; the numbers are the real width in cm.
export function tape(length = 120) {
  const g = new Group(), h = 4.6;
  const px = 24;
  const map = canvas(Math.min(4096, Math.round(length * px)), Math.round(h * px * 1), (c, w, ch) => {
    const s = w / length;
    c.fillStyle = C.tape; c.fillRect(0, 0, w, ch);
    c.fillStyle = C.ink; c.textBaseline = 'alphabetic';
    for (let cm = 0; cm < length; cm++) {
      const ten = cm % 10 === 0, five = cm % 5 === 0;
      c.fillRect(cm * s - 1, 0, ten ? 3 : 2, ch * (ten ? 0.92 : five ? 0.42 : 0.24));
      if (ten && cm) { c.font = `800 ${Math.round(ch * 0.56)}px Archivo, Arial, sans-serif`; c.fillText(String(cm), cm * s + 7, ch * 0.9); }
    }
  });
  const blade = new Mesh(new PlaneGeometry(length, h), new MeshStandardMaterial({ map, roughness: 0.45 }));
  blade.castShadow = true; g.add(blade);
  add(g, box(0.6, 5.4, 1.2, 0.15), metal(), -length / 2 - 0.1, 0, -0.35);
  const shell = add(g, box(7.2, 6.8, 3.6, 1.5), mat(C.ink, 0.45), length / 2 + 3.4, 1.9, 0.2);
  add(shell, cyl(2.15, 2.15, 0.3), mat(C.tape, 0.5), 0, 0.2, 1.8, [Math.PI / 2, 0, 0]);
  return g;
}

const LAYOUT = {
  full: { units: 22.5, frame: 1.9, f: true, nav: true, pad: true }, tkl: { units: 18.25, frame: 2.0, f: true, nav: true },
  75: { units: 16, frame: 1.6, f: true, side: true }, 60: { units: 15, frame: 0.8 },
};
export const keyboardWidth = size => LAYOUT[size].units * 1.905 + LAYOUT[size].frame;
// Distance from the middle of the typing keys to the right-hand edge of the case.
export const keyboardRight = size => (LAYOUT[size].units - 7.5) * 1.905 + LAYOUT[size].frame / 2;

export function keyboard(size = 'tkl', { body = C.dark, cap = '#e9e5dc', mod = C.slate, accent = C.tape, slim = false, lift = 0 } = {}) {
  const L = LAYOUT[size], u = 1.905, g = new Group(), rows = [];
  const M = 'm', A = 'a', K = 'k';
  const many = (n, t = K) => Array.from({ length: n }, () => [1, t]);
  // [width, type]; UK layout: tall Enter, short left Shift plus the extra \ key.
  rows.push({ y: 0, keys: [...many(13), [2, M]] });
  rows.push({ y: 1, keys: [[1.5, M], ...many(12)] });
  rows.push({ y: 2, keys: [[1.75, M], ...many(12)] });
  rows.push({ y: 3, keys: [[1.25, M], ...many(11), [L.side ? 1.75 : 2.75, M]] });
  rows.push({ y: 4, keys: L.side ? [[1.25, M], [1.25, M], [1.25, M], [6.25, K], ...many(3, M)] : [[1.25, M], [1.25, M], [1.25, M], [6.25, K], [1.25, M], [1.25, M], [1.25, M], [1.25, M]] });
  const fGap = L.f ? (L.side ? 1 : 1.25) : 0, list = [];
  for (const row of rows) { let x = 0; for (const [w, t] of row.keys) { list.push([x + w / 2, row.y + fGap + 0.5, w, 1, t]); x += w; } }
  list.push([14.4, 2 + fGap, 1.2, 2, A]);
  if (L.f) {
    list.push([0.5, 0.5, 1, 1, A]);
    if (L.side) for (let i = 1; i < 16; i++) list.push([i + 0.5, 0.5, 1, 1, i > 4 && i < 9 ? M : K]);
    else for (let b = 0; b < 3; b++) for (let i = 0; i < 4; i++) list.push([2.5 + b * 4.5 + i, 0.5, 1, 1, b === 1 ? M : K]);
  } else list.find(k => k[0] === 0.5 && k[1] === 0.5)[4] = A;
  if (L.nav) {
    const x = 15.25;
    for (let i = 0; i < 3; i++) { list.push([x + 0.5 + i, 0.5, 1, 1, M], [x + 0.5 + i, fGap + 0.5, 1, 1, M], [x + 0.5 + i, fGap + 1.5, 1, 1, M], [x + 0.5 + i, fGap + 4.5, 1, 1, M]); }
    list.push([x + 1.5, fGap + 3.5, 1, 1, M]);
  }
  if (L.side) {
    for (let i = 0; i < 4; i++) list.push([15.5, fGap + 0.5 + i, 1, 1, M]);
    list.push([14.5, fGap + 3.5, 1, 1, M], [13.5, fGap + 4.5, 1, 1, M], [14.5, fGap + 4.5, 1, 1, M], [15.5, fGap + 4.5, 1, 1, M]);
  }
  if (L.pad) {
    const x = 18.5;
    for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) list.push([x + 0.5 + i, fGap + 0.5 + r, 1, 1, r ? K : M]);
    list.push([x + 3.5, fGap + 0.5, 1, 1, M], [x + 3.5, fGap + 2, 1, 2, M], [x + 3.5, fGap + 4, 1, 2, M], [x + 1, fGap + 4.5, 2, 1, K], [x + 2.5, fGap + 4.5, 1, 1, K]);
  }
  const depthU = 5 + fGap, W = L.units * u + L.frame, D = depthU * u + L.frame, H = slim ? 1.3 : 2.3, capH = slim ? 0.45 : 0.95;
  const top = new Group(); g.add(top);
  add(top, box(W, H, D, slim ? 0.45 : 0.6), mat(body, 0.5), 0, H / 2, 0);
  add(top, box(L.units * u + 0.3, 0.1, depthU * u + 0.3, 0.05, 2), mat('#151518', 0.7), 0, H + 0.01, 0);
  const groups = new Map();
  for (const k of list) { const id = `${k[2]}|${k[3]}|${k[4]}`; if (!groups.has(id)) groups.set(id, []); groups.get(id).push(k); }
  const named = [];
  for (const keys of groups.values()) {
    const [, , w, d, t] = keys[0];
    const geometry = box(w * u - 0.17, capH, d * u - 0.17, 0.16, 3), p = geometry.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { const inset = slim ? 0.1 : 0.22; p.setX(i, p.getX(i) - Math.sign(p.getX(i)) * inset); p.setZ(i, p.getZ(i) - Math.sign(p.getZ(i)) * inset - 0.04); }
    geometry.computeVertexNormals();
    const mesh = new InstancedMesh(geometry, mat(t === A ? accent : t === M ? mod : cap, 0.6), keys.length), m = new Matrix4();
    keys.forEach((k, i) => mesh.setMatrixAt(i, m.makeTranslation((k[0] - L.units / 2) * u, H + capH / 2 + 0.12, (k[1] - depthU / 2) * u)));
    mesh.castShadow = mesh.receiveShadow = true; top.add(mesh);
    keys.forEach((k, i) => named.push({ mesh, i, x: (k[0] - L.units / 2) * u, y: H + capH / 2 + 0.12, z: (k[1] - depthU / 2) * u, row: Math.round(k[1] - fGap - 0.5), col: k[0] }));
  }
  top.rotation.x = slim ? 0.03 : 0.07; top.position.y = slim ? 0.1 : 0.35;
  g.userData = { W, D, keys: named };
  return g;
}

export function mouse(kind = 'light', color = C.white, accent = C.tape) {
  // [length, width, height, right-handed lean, waist]
  const spec = { light: [12.2, 6.6, 4.1, 0.2, 0.1], small: [11.7, 6.2, 3.8, 0, 0.07], big: [13.2, 7.3, 4.0, 0.14, 0.05], plain: [12.1, 6.5, 3.8, 0.04, 0.1] }[kind];
  const [len, wid, hgt, lean, waist] = spec, g = new Group();
  const geo = new SphereGeometry(1, 420, 300), p = geo.attributes.position, col = new Float32Array(p.count * 3);
  const shell = new Color(color), seam = new Color('#1b1b1f'), c = new Color();
  const sq = (v, e) => Math.sign(v) * Math.abs(v) ** e;
  for (let i = 0; i < p.count; i++) {
    const x0 = p.getX(i), y0 = p.getY(i), z0 = p.getZ(i), z = sq(z0, 0.86), x = sq(x0, 0.8);
    const w = (wid / 2) * (1 - waist * Math.exp(-((z + 0.12) ** 2) / 0.06));
    const arch = 1 - 0.3 * Math.max(0, -z) ** 1.5 - 0.05 * z;
    let y = Math.max(0, sq(Math.max(y0, 0), 0.72)) * hgt * arch * (1 - lean * x * 0.9);
    const top = y0 > 0.22;
    const edge = (v, r) => 1 - Math.min(1, Math.max(0, (Math.abs(v) - r) / r));
    const gap = top ? Math.max(z < 0.03 ? edge(x0, 0.014) : 0, Math.abs(x0) < 0.8 ? edge(z - 0.03, 0.007) : 0) : 0;
    y -= gap * 0.07;
    p.setXYZ(i, x * w, y0 < 0 ? Math.max(-0.1, y0 * 0.2) : y, z * len / 2);
    c.copy(shell).lerp(seam, gap); c.toArray(col, i * 3);
  }
  geo.setAttribute('color', new BufferAttribute(col, 3)); geo.computeVertexNormals();
  add(g, geo, new MeshStandardMaterial({ vertexColors: true, roughness: 0.48 }), 0, 0.15, 0);
  const wheelY = hgt * (kind === 'big' ? 0.68 : 0.7), dark = new Color(color).getHSL({}).l < 0.4;
  add(g, box(1, 0.5, 2.9, 0.25), mat('#151518', 0.8), 0, hgt * 0.83, -len * 0.25, [-0.2, 0, 0]);
  add(g, cyl(1.15, 1.15, 0.72, 48), mat(accent, 0.6), 0, wheelY + 0.1, -len * 0.25, [0, 0, Math.PI / 2]);
  for (const z of [-1.2, 1.3]) add(g, box(0.5, 0.75, 2.2, 0.24), mat(dark ? '#6b6a6f' : '#303036', 0.6), -wid / 2 + 0.28, hgt * 0.56, z - 0.3, [0, 0.03, 0.25]);
  if (kind === 'big') add(g, box(2.5, 0.8, 6.2, 0.4), mat('#303036', 0.8), -wid / 2 - 0.5, 0.75, 1.1);
  return g;
}

const SIZES = { 24: [54, 32.5], 27: [61.5, 36.5], 32: [71.5, 42.5] };
export const screenWidth = inches => SIZES[inches][0];
let screenMap;
export function monitor(inches = 27, mount = 'stand') {
  const [w, h] = SIZES[inches], g = new Group(), head = new Group();
  screenMap ||= canvas(1280, 720, (c, W, H) => {
    const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#1b1a22'); sky.addColorStop(0.55, '#7a2c22'); sky.addColorStop(0.8, '#ff7a3d'); c.fillStyle = sky; c.fillRect(0, 0, W, H);
    c.fillStyle = '#ffd9b0'; c.beginPath(); c.arc(900, 330, 84, 0, 7); c.fill();
    [['#a63c26', 450, 80, 0.005, 0], ['#6a2620', 515, 66, 0.008, 2], ['#37191b', 590, 46, 0.011, 4], ['#131114', 660, 26, 0.016, 1]].forEach(([f, y, a, k, o]) => {
      c.fillStyle = f; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 8) c.lineTo(x, y + Math.sin(x * k + o) * a + Math.sin(x * k * 2.3 + o) * a * 0.3); c.lineTo(W, H); c.fill();
    });
  });
  add(head, box(w, h, 1.7, 0.7), mat('#202024', 0.5));
  add(head, box(w * 0.5, h * 0.55, 2.6, 1), mat('#313137', 0.6), 0, -1, -1.5);
  const face = new Mesh(new PlaneGeometry(w - 1.4, h - 1.6), new MeshStandardMaterial({ map: screenMap, emissiveMap: screenMap, emissive: '#ffffff', emissiveIntensity: 0.55, roughness: 0.35 }));
  face.position.set(0, 0.25, 0.95); head.add(face);
  const bottom = mount === 'arm' ? 13 : 11, y = bottom + h / 2; head.position.y = y; head.rotation.x = -0.05; g.add(head);
  if (mount === 'stand') {
    add(g, box(w * 0.4, 1, 20, 0.45), mat('#313137', 0.5), 0, 0.5, -1);
    add(g, box(5.5, y, 2.6, 0.8), mat('#313137', 0.5), 0, y / 2, -4.6, [0.06, 0, 0]);
  }
  g.userData = { w, h, y };
  return g;
}
export function arm(height = 31, reach = 22) {
  const g = new Group(), m = mat('#dedad1', 0.42), j = mat('#45454c', 0.5);
  add(g, box(9, 1.2, 9, 0.5), j, 0, 0.6, 0); add(g, box(2.4, 8, 8, 0.5), j, 0, -2.8, -3.6); add(g, box(7, 1.2, 7, 0.5), j, 0, -6.4, 0.4); add(g, cyl(0.6, 0.6, 3.4), metal(), 0, -4.8, 1.2);
  add(g, cyl(1.9, 1.9, height * 0.72), m, 0, height * 0.36, 0);
  const a = new Vector3(0, height * 0.66, 0), b = new Vector3(reach, height * 0.72, -2), c = new Vector3(0, height, 0);
  for (const [s, e, r] of [[a, b, 2], [b, c, 1.8]]) { const d = e.clone().sub(s), mesh = add(g, new CapsuleGeometry(r, d.length(), 8, 28), m, ...s.clone().add(e).multiplyScalar(0.5).toArray()); mesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), d.normalize()); }
  for (const q of [a, b, c]) add(g, cyl(2.6, 2.6, 5), j, ...q.toArray());
  add(g, box(10.5, 10.5, 1, 0.6), j, 0, height, 3.4); add(g, cyl(1.5, 1.5, 3), j, 0, height, 1.8, [Math.PI / 2, 0, 0]);
  return g;
}

export function headset(shell = C.white, cushion = '#303036', accent = C.tape, { mic = true, cable = false, slimBand = false } = {}) {
  const g = new Group(), sm = mat(shell, 0.45), cm = mat(cushion, 0.9);
  const band = [], pad = [];
  for (let i = 0; i <= 40; i++) { const t = Math.PI * (i / 40); band.push(new Vector3(Math.cos(t) * 8.9, 9.5 + Math.sin(t) * 9.6, 0)); if (i > 6 && i < 34) pad.push(new Vector3(Math.cos(t) * 7.9, 9.5 + Math.sin(t) * 8.5, 0)); }
  const ribbon = (pts, w, d, material) => { const r = add(g, new TubeGeometry(new CatmullRomCurve3(pts), 90, 1, 20), material); const pos = r.geometry.attributes.position, curve = new CatmullRomCurve3(pts), v = new Vector3(); for (let i = 0; i <= 90; i++) { curve.getPointAt(i / 90, v); for (let k = 0; k <= 20; k++) { const n = i * 21 + k; pos.setXYZ(n, v.x + (pos.getX(n) - v.x) * d, v.y + (pos.getY(n) - v.y) * d, v.z + (pos.getZ(n) - v.z) * w); } } r.geometry.computeVertexNormals(); return r; };
  ribbon(band, slimBand ? 1 : 1.9, 0.55, sm); ribbon(pad, slimBand ? 1.7 : 1.5, 0.6, cm);
  for (const s of [-1, 1]) {
    const cup = new Group(); cup.position.set(s * 8.6, 6.4, 0); cup.rotation.z = s * 0.1; g.add(cup);
    const oval = (r, h, material, x) => { const m = add(cup, new LatheGeometry([[0, 0], [r * 0.9, 0], [r * 0.985, h * 0.1], [r, h * 0.28], [r, h * 0.72], [r * 0.985, h * 0.9], [r * 0.9, h], [0, h]].map(q => new Vector2(...q)), 72), material, x, 0, 0, [0, 0, -s * Math.PI / 2]); m.scale.set(1.14, 1, 0.94); return m; };
    oval(4.5, 2.7, sm, s * 0.3); oval(3, 0.35, mat(accent, 0.5), s * 2.85);
    const ear = add(cup, new TorusGeometry(3.25, 1.15, 24, 72), cm, -s * 0.75, 0, 0, [0, Math.PI / 2, 0]); ear.scale.set(0.94, 1.14, 1);
    add(g, box(1, 5.2, 2.2, 0.45), mat('#96948e', 0.4, { metalness: 0.5 }), s * 9.1, 11, 0);
  }
  if (mic) { const pts = [[-10.2, 3.6, 1], [-10.6, 1.4, 4.5], [-9.4, 0, 8.4], [-6.4, -0.6, 10.6]].map(q => new Vector3(...q)); add(g, new TubeGeometry(new CatmullRomCurve3(pts), 40, 0.32, 14), cm); add(g, new CapsuleGeometry(0.75, 1.7, 8, 20), cm, -5.6, -0.7, 10.9, [0, 0.4, Math.PI / 2]); }
  if (cable) add(g, new TubeGeometry(new CatmullRomCurve3([[10.6, 1.6, 0], [12, -1.4, 2], [14, -2.9, 8], [20, -3, 9], [26, -3, 4]].map(q => new Vector3(...q))), 80, 0.28, 12), cm);
  return g;
}

export function deskMat(w = 90, d = 40, color = C.ink) {
  const g = new Group(); add(g, box(w, 0.4, d, 0.18, 2), mat(color, 0.95), 0, 0.2, 0); return g;
}
export function lightBar(w = 45) {
  const g = new Group();
  add(g, cyl(1.35, 1.35, w), mat('#313137', 0.4), 0, 0, 0, [0, 0, Math.PI / 2]);
  add(g, box(w - 2.5, 0.35, 1.5, 0.15), mat('#fff6d6', 0.4, { emissive: '#ffe7a3', emissiveIntensity: 1.2 }), 0, -1.22, 0.35, [-0.3, 0, 0]);
  add(g, box(7, 2.2, 4.4, 0.7), mat('#45454c', 0.5), 0, -0.3, -2.6); add(g, box(5, 6.4, 1.6, 0.6), mat('#45454c', 0.5), 0, -3.4, -4.6);
  return g;
}
export function dock() {
  const g = new Group(), w = mat(C.white, 0.4), d = mat('#313137', 0.5);
  add(g, box(19, 2.6, 9, 1.1), w, 0, 1.3, 0); add(g, box(2, 7, 6, 0.9), d, 0, 5, -0.6);
  for (const s of [-1, 1]) { // simple generic pads, not a real controller design
    const c = new Group(); c.position.set(s * 5.4, 8.6, 0); c.rotation.set(-0.25, 0, 0); c.scale.setScalar(0.62); g.add(c);
    add(c, new CapsuleGeometry(3.6, 6.2, 12, 32), w, 0, 0, 0, [0, 0, Math.PI / 2]).scale.set(1, 1, 0.62);
    for (const h of [-1, 1]) add(c, new CapsuleGeometry(2, 5.6, 12, 28), w, h * 5.2, -4.2, 0.2, [0, 0, h * 0.28]).scale.set(1, 1, 0.9);
    for (const h of [-1, 1]) { add(c, cyl(1.25, 1.25, 0.9), d, h * 2.3, -1.9, 2.3, [Math.PI / 2, 0, 0]); }
    add(c, cyl(1.5, 1.5, 0.3), mat('#96948e'), -4.2, 0.8, 2.2, [Math.PI / 2, 0, 0]);
    for (const [x, y] of [[0, 0.9], [0, -0.9], [0.9, 0], [-0.9, 0]]) add(c, cyl(0.42, 0.42, 0.4, 20), mat(C.ink), 4.2 + x, 0.8 + y, 2.25, [Math.PI / 2, 0, 0]);
  }
  add(g, box(4, 0.3, 0.5, 0.12), mat(C.tape, 0.4, { emissive: C.tape, emissiveIntensity: 0.3 }), 0, 1.4, 4.45);
  return g;
}
export function ssd() {
  const g = new Group(), al = mat('#3f3f46', 0.38, { metalness: 0.55 });
  add(g, box(8, 0.12, 2.2, 0.05, 2), mat('#1f6b52', 0.5), 0, 0.3, 0); add(g, box(0.4, 0.13, 1.9, 0.03, 1), mat('#d8aa3a', 0.3, { metalness: 0.9 }), -4, 0.3, 0);
  add(g, box(7.5, 0.25, 2.34, 0.1, 3), al, 0.15, 0.5, 0);
  for (let i = 0; i < 9; i++) add(g, box(7.5, 0.42, 0.11, 0.05, 2), al, 0.15, 0.78, -1.05 + i * 0.2625);
  add(g, box(1.4, 0.06, 2.34, 0.02, 1), mat(C.tape, 0.5), 2.7, 1.0, 0);
  return g;
}
export function cable() {
  const g = new Group(), d = mat('#313137', 0.6), pts = [];
  for (let i = 0; i <= 150; i++) { const t = i / 150 * Math.PI * 2 * 3.1, r = 7.2 - i * 0.008; pts.push(new Vector3(Math.cos(t) * r, 0.5 + i * 0.012, Math.sin(t) * r)); }
  const last = pts[pts.length - 1];
  pts.push(new Vector3(last.x + 1, 2, last.z + 5), new Vector3(last.x + 5, 1, last.z + 7.5));
  pts.unshift(new Vector3(8.6, 0.5, -8), new Vector3(7.6, 0.5, -4));
  add(g, new TubeGeometry(new CatmullRomCurve3(pts), 500, 0.42, 14), d);
  const plug = (x, y, z, ry) => { const p = new Group(); p.position.set(x, y, z); p.rotation.y = ry; g.add(p); add(p, box(4, 1.25, 2.3, 0.35), d, 2, 0, 0); add(p, box(1.3, 0.5, 1.45, 0.08, 2), metal('#d9b45a'), 4.5, 0, 0); add(p, box(0.5, 1.3, 2.34, 0.2), mat(C.tape), 0.9, 0, 0); };
  plug(last.x + 5, 1, last.z + 7.5, -0.25); plug(8.6, 0.8, -8, 1.2);
  return g;
}
export function tray(w = 42) {
  const g = new Group(), m = mat('#313137', 0.45, { metalness: 0.3 });
  const map = oak(); map.repeat.set(0.6, 0.5); add(g, box(w + 18, 2.4, 26, 0.5), new MeshStandardMaterial({ map, roughness: 0.5 }), 0, 13, -3);
  for (let i = 0; i <= 14; i++) { const x = -w / 2 + i * w / 14; add(g, cyl(0.22, 0.22, 11, 10), m, x, 0, 0, [Math.PI / 2, 0, 0]); add(g, cyl(0.22, 0.22, 7, 10), m, x, 3.5, -5.5); add(g, cyl(0.22, 0.22, 3.6, 10), m, x, 1.8, 5.5); }
  for (const [y, z] of [[7, -5.5], [3.6, 5.5], [0, -5.5], [0, 5.5], [0, 0]]) add(g, cyl(0.32, 0.32, w + 0.6, 12), m, 0, y, z, [0, 0, Math.PI / 2]);
  for (const s of [-1, 1]) { add(g, box(3, 10, 1, 0.3), m, s * (w / 2 - 4), 7.2, -6.2); add(g, box(4, 1, 7, 0.3), m, s * (w / 2 - 4), 11.4, -3.4); }
  add(g, box(30, 3.6, 5.2, 0.8), mat(C.white, 0.45), -2, 2.4, 0); // extension lead with UK-style sockets
  for (let i = 0; i < 4; i++) { const x = -12.5 + i * 6.6; add(g, box(5, 0.2, 4.4, 0.1, 2), mat('#d9d5cc'), x, 4.25, 0); add(g, box(0.5, 0.25, 1, 0.05, 1), m, x, 4.3, -1); for (const s of [-1, 1]) add(g, box(0.9, 0.25, 0.45, 0.05, 1), m, x + s, 4.3, 0.8); }
  add(g, new TubeGeometry(new CatmullRomCurve3([[13, 2.4, 0], [17, 2.6, 1], [20, 1.4, 2.6], [23, -3, 4], [24, -14, 4]].map(q => new Vector3(...q))), 60, 0.42, 12), mat(C.white));
  return g;
}
