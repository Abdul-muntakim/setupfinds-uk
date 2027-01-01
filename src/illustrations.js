// Renders every product illustration with the planner's own models. Not shipped.
// Bundle with `npm run illustrations`, which opens it in headless Chromium.
import { Box3, Color, DirectionalLight, Group, Mesh, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShadowMaterial, NeutralToneMapping, PCFShadowMap, Vector3, WebGLRenderer } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import * as M from './models.js';

const { C } = M;
const Y = C.tape, I = C.ice, G = C.grey, N = '#303036';
const put = (o, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) => { const g = new Group(); g.add(o); g.position.set(x, y, z); g.rotation.set(rx, ry, rz); return g; };
const many = (...a) => { const g = new Group(); a.forEach(o => g.add(o)); return g; };
// name: [background, object, camera yaw, pitch (radians), zoom]
export const shots = {
  'logitech-g515-lightspeed-tkl': [I, () => M.keyboard('tkl', { body: '#e6e2d9', cap: '#f7f4ec', mod: '#b4b0a7', slim: true }), 0.5, 0.75, 1],
  'hyperx-alloy-origins-core': [G, () => M.keyboard('tkl', { body: '#2c2c31', cap: '#3a3a41', mod: '#2c2c31', accent: C.red }), -0.45, 0.7, 1],
  'steelseries-apex-pro-tkl': [Y, () => M.keyboard('tkl', { body: '#1c1c20', cap: '#2b2b31', mod: '#1c1c20', accent: C.red }), 0.45, 0.8, 1],
  'keychron-c3-pro': [I, () => M.keyboard('tkl', { body: '#45454c', cap: '#e9e5dc', mod: '#6b6a6f', accent: C.red }), -0.5, 0.75, 1],
  'logitech-g305-lightspeed': [Y, () => M.mouse('small', '#f4f2ec', Y), 2.5, 0.7, 0.92],
  'logitech-g502-lightspeed': [G, () => M.mouse('big', '#34343a', Y), 2.35, 0.7, 0.92],
  'razer-deathadder-v3-hyperspeed': [I, () => M.mouse('light', '#34343a', '#96948e'), 2.45, 0.7, 0.92],
  'steelseries-rival-3-wireless-gen-2': [G, () => M.mouse('plain', '#46464d', C.red), 2.6, 0.7, 0.92],
  'hyperx-cloud-iii': [G, () => M.headset('#34343a', '#222226', C.red, { cable: false }), 0.6, 0.2, 1.04],
  'steelseries-arctis-nova-5': [I, () => M.headset('#46464d', '#28282d', '#96948e'), 0.55, 0.2, 1.04],
  'steelseries-arctis-nova-5p': [Y, () => M.headset('#f4f6f8', '#34343a', '#3f7ba6'), -0.6, 0.2, 1.04],
  'logitech-g-pro-x-2-lightspeed': [Y, () => M.headset('#34343a', '#222226', '#c3cad2', { slimBand: true }), 0.7, 0.2, 1.04],
  'sony-inzone-h5': [I, () => M.headset('#f4f6f8', '#46464d', '#28282d'), -0.5, 0.2, 1.04],
  'wd-black-sn850x-heatsink': [Y, () => M.ssd(), 0.6, 0.62, 0.95],
  'oivo-dualsense-charging-station': [I, () => M.dock(), 0.45, 0.35, 0.9],
  'ugreen-hdmi-2-1-cable': [G, () => M.cable(), 0.3, 0.9, 1],
  'invision-monitor-arm': [G, () => many(put(M.arm(31, 24)), put(M.desk(70, 40), 0, 0, 14)), 0.75, 0.25, 1, () => M.arm(31, 24)],
  'large-extended-desk-mat': [Y, () => many(M.deskMat(90, 40, N), put(M.keyboard('tkl'), -18, 0.4, 0), put(M.mouse('light'), 24, 0.4, 2)), 0.4, 0.75, 1],
  'quntis-monitor-light-bar': [I, () => many(M.monitor(27), put(M.lightBar(45), 0, 50.2, 2.6)), 0.5, 0.18, 1],
  'under-desk-cable-management-tray': [G, () => M.tray(), 0.5, 0.3, 1, () => M.deskMat(46, 16)],
  'guide-keyboard-sizes': [Y, () => many(...['full', 'tkl', '75', '60'].map((s, i) => put(M.keyboard(s, { body: i % 2 ? '#e6e2d9' : '#28282d', cap: i % 2 ? '#ffffff' : '#e9e5dc', mod: i % 2 ? '#b4b0a7' : '#6b6a6f', accent: C.red }), M.keyboardWidth(s) / 2 - 22, 0, i * 17))), 0.25, 0.95, 1],
  'guide-mice': [G, () => many(put(M.mouse('small', '#f4f2ec', Y), -11, 0, 0, 0.15), put(M.mouse('big', '#34343a', Y), 0, 0, 0, 0.05), put(M.mouse('light', '#46464d', '#96948e'), 11.5, 0, 0, -0.1)), 2.75, 0.85, 1],
  'guide-headsets': [I, () => many(put(M.headset('#46464d', '#28282d', '#28282d'), -20, 0, 0, 0.3), put(M.headset('#46464d', '#28282d', '#3f7ba6'), 5, 0, 0, 0.3), put(M.headset('#46464d', '#28282d', '#3d9a5a'), 30, 0, 0, 0.3)), 0.25, 0.2, 1],
  'guide-small-room': [Y, () => many(M.desk(100, 60), put(M.monitor(24, 'arm'), 0, 0, -18), put(M.arm(29, 20), 2, 0, -27), put(M.keyboard('60'), 0, 0, 13), put(M.mouse('light'), 27, 0, 14), put(M.headset('#f4f6f8'), -36, 3, 2, 0.5, -0.3)), 0.5, 0.35, 1],
};

const W = 1200, H = 800;
const renderer = new WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.toneMapping = NeutralToneMapping; renderer.toneMappingExposure = 0.9;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
const env = new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
window.names = Object.keys(shots);
window.shoot = name => {
  const [bg, make, yaw, pitch, zoom, frame] = shots[name], scene = new Scene(), obj = make();
  scene.environment = env; scene.environmentIntensity = 0.7; scene.add(obj);
  const b = new Box3().setFromObject(frame ? frame() : obj), c = b.getCenter(new Vector3()), size = b.getSize(new Vector3()), R = size.length() / 2;
  const floorY = new Box3().setFromObject(obj).min.y;
  const floor = new Mesh(new PlaneGeometry(R * 40, R * 40), new ShadowMaterial({ opacity: 0.5 })); floor.rotation.x = -Math.PI / 2; floor.position.y = floorY - 0.01; floor.receiveShadow = true; scene.add(floor);
  const sun = new DirectionalLight('#fff4e2', 2.1); sun.position.copy(c).add(new Vector3(-0.8, 1.7, 0.9).multiplyScalar(R * 2)); sun.target.position.copy(c); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.radius = 5; sun.shadow.normalBias = R * 0.0015; sun.shadow.bias = -0.0004;
  Object.assign(sun.shadow.camera, { left: -R * 2, right: R * 2, top: R * 2, bottom: -R * 2, near: 0.1, far: R * 9 }); scene.add(sun, sun.target);
  // Two lights from behind so graphite gear keeps its edges on the near-black background.
  for (const [x, y, z, k, tint] of [[1.6, 0.7, -1.3, 4.2, '#ffe3d3'], [-1.5, 0.9, -1.2, 2.6, '#ffffff']]) { const rim = new DirectionalLight(tint, k), r = new Vector3(x, y, z).applyAxisAngle(new Vector3(0, 1, 0), yaw); rim.position.copy(c).add(r.multiplyScalar(R * 2)); rim.target.position.copy(c); scene.add(rim, rim.target); }
  const cam = new PerspectiveCamera(24, W / H, R * 0.2, R * 60), dir = new Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
  let dist = R * 1.4; const pts = [0, 1, 2, 3, 4, 5, 6, 7].map(i => new Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z));
  for (let i = 0; i < 160; i++) { cam.position.copy(c).addScaledVector(dir, dist); cam.lookAt(c); cam.updateMatrixWorld(); const m = Math.max(...pts.map(p => { const q = p.clone().project(cam); return Math.max(Math.abs(q.x), Math.abs(q.y)); })); if (m <= 0.9 * zoom) break; dist *= 1.02; }
  renderer.setClearColor(0, 0); renderer.toneMapping = NeutralToneMapping; renderer.render(scene, cam);
  return renderer.domElement.toDataURL('image/png');
};
window.ready = true;
