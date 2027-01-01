// Renders every product illustration with the planner's own models. Not shipped.
// Bundle with `npm run illustrations`, which opens it in headless Chromium.
import { Box3, Color, DirectionalLight, Group, Mesh, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShadowMaterial, NeutralToneMapping, PCFShadowMap, Vector3, WebGLRenderer } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import * as M from './models.js';

const { C } = M;
const Y = C.tape, I = C.ice, G = '#d5dae0', N = C.ink;
const put = (o, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) => { const g = new Group(); g.add(o); g.position.set(x, y, z); g.rotation.set(rx, ry, rz); return g; };
const many = (...a) => { const g = new Group(); a.forEach(o => g.add(o)); return g; };
// name: [background, object, camera yaw, pitch (radians), zoom]
export const shots = {
  'logitech-g515-lightspeed-tkl': [I, () => M.keyboard('tkl', { body: '#e8ecf0', cap: '#ffffff', mod: '#aab6c3', slim: true }), 0.5, 0.75, 1],
  'hyperx-alloy-origins-core': [G, () => M.keyboard('tkl', { body: '#2b323d', cap: '#3c4655', mod: '#2b323d', accent: C.red }), -0.45, 0.7, 1],
  'steelseries-apex-pro-tkl': [Y, () => M.keyboard('tkl', { body: '#171c24', cap: '#262e3a', mod: '#171c24', accent: '#ffffff' }), 0.45, 0.8, 1],
  'keychron-c3-pro': [I, () => M.keyboard('tkl', { body: '#3a4350', cap: '#e9edf1', mod: '#59677a', accent: C.red }), -0.5, 0.75, 1],
  'logitech-g305-lightspeed': [Y, () => M.mouse('small', '#f4f6f8', C.ink), 2.5, 0.7, 0.8],
  'logitech-g502-lightspeed': [G, () => M.mouse('big', '#2a313c', Y), 2.35, 0.7, 0.8],
  'razer-deathadder-v3-hyperspeed': [I, () => M.mouse('light', '#2a313c', '#8a95a3'), 2.45, 0.7, 0.8],
  'steelseries-rival-3-wireless-gen-2': [G, () => M.mouse('plain', '#39424f', C.red), 2.6, 0.7, 0.8],
  'hyperx-cloud-iii': [G, () => M.headset('#2c333e', '#1b212b', C.red, { cable: false }), 0.6, 0.2, 0.9],
  'steelseries-arctis-nova-5': [I, () => M.headset('#39424f', '#232a35', '#8a95a3'), 0.55, 0.2, 0.9],
  'steelseries-arctis-nova-5p': [Y, () => M.headset('#f4f6f8', '#2a313c', '#3f7ba6'), -0.6, 0.2, 0.9],
  'logitech-g-pro-x-2-lightspeed': [Y, () => M.headset('#2c333e', '#1b212b', '#c3cad2', { slimBand: true }), 0.7, 0.2, 0.9],
  'sony-inzone-h5': [I, () => M.headset('#f4f6f8', '#39424f', '#232a35'), -0.5, 0.2, 0.9],
  'wd-black-sn850x-heatsink': [Y, () => M.ssd(), 0.6, 0.62, 0.95],
  'oivo-dualsense-charging-station': [I, () => M.dock(), 0.45, 0.35, 0.9],
  'ugreen-hdmi-2-1-cable': [G, () => M.cable(), 0.3, 0.9, 1],
  'invision-monitor-arm': [G, () => many(put(M.arm(31, 24)), put(M.desk(70, 40), 0, 0, 14)), 0.75, 0.25, 1, () => M.arm(31, 24)],
  'large-extended-desk-mat': [Y, () => many(M.deskMat(90, 40, N), put(M.keyboard('tkl'), -18, 0.4, 0), put(M.mouse('light'), 24, 0.4, 2)), 0.4, 0.75, 1],
  'quntis-monitor-light-bar': [I, () => many(M.monitor(27), put(M.lightBar(45), 0, 50.2, 2.6)), 0.5, 0.18, 1],
  'under-desk-cable-management-tray': [G, () => M.tray(), 0.5, 0.3, 1, () => M.deskMat(46, 16)],
  'guide-keyboard-sizes': [Y, () => many(...['full', 'tkl', '75', '60'].map((s, i) => put(M.keyboard(s, { body: i % 2 ? '#e8ecf0' : '#232a35', cap: i % 2 ? '#ffffff' : '#e9edf1', mod: i % 2 ? '#aab6c3' : '#59677a', accent: C.red }), M.keyboardWidth(s) / 2 - 22, 0, i * 17))), 0.25, 0.95, 1],
  'guide-mice': [G, () => many(put(M.mouse('small', '#f4f6f8', C.ink), -11, 0, 0, 0.15), put(M.mouse('big', '#2a313c', Y), 0, 0, 0, 0.05), put(M.mouse('light', '#39424f', '#8a95a3'), 11.5, 0, 0, -0.1)), 2.75, 0.85, 1],
  'guide-headsets': [I, () => many(put(M.headset('#39424f', '#232a35', '#232a35'), -20, 0, 0, 0.3), put(M.headset('#39424f', '#232a35', '#3f7ba6'), 5, 0, 0, 0.3), put(M.headset('#39424f', '#232a35', '#3d9a5a'), 30, 0, 0, 0.3)), 0.25, 0.2, 1],
  'guide-small-room': [Y, () => many(M.desk(100, 60), put(M.monitor(24, 'arm'), 0, 0, -18), put(M.arm(29, 20), 2, 0, -27), put(M.keyboard('60'), 0, 0, 13), put(M.mouse('light'), 27, 0, 14), put(M.headset('#f4f6f8'), -36, 3, 2, 0.5, -0.3)), 0.5, 0.35, 1],
};

const W = 1200, H = 800;
const renderer = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.toneMapping = NeutralToneMapping; renderer.toneMappingExposure = 1.02;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
const env = new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
window.names = Object.keys(shots);
window.shoot = name => {
  const [bg, make, yaw, pitch, zoom, frame] = shots[name], scene = new Scene(), obj = make();
  scene.environment = env; scene.environmentIntensity = 0.62; scene.add(obj);
  const b = new Box3().setFromObject(frame ? frame() : obj), c = b.getCenter(new Vector3()), size = b.getSize(new Vector3()), R = size.length() / 2;
  const floorY = new Box3().setFromObject(obj).min.y;
  const floor = new Mesh(new PlaneGeometry(R * 40, R * 40), new ShadowMaterial({ opacity: 0.24 })); floor.rotation.x = -Math.PI / 2; floor.position.y = floorY - 0.01; floor.receiveShadow = true; scene.add(floor);
  const sun = new DirectionalLight('#fff4e2', 2.5); sun.position.copy(c).add(new Vector3(-0.8, 1.7, 0.9).multiplyScalar(R * 2)); sun.target.position.copy(c); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.radius = 5; sun.shadow.normalBias = R * 0.0015; sun.shadow.bias = -0.0004;
  Object.assign(sun.shadow.camera, { left: -R * 2, right: R * 2, top: R * 2, bottom: -R * 2, near: 0.1, far: R * 9 }); scene.add(sun, sun.target);
  const cam = new PerspectiveCamera(24, W / H, R * 0.2, R * 60), dir = new Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
  let dist = R * 1.4; const pts = [0, 1, 2, 3, 4, 5, 6, 7].map(i => new Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z));
  for (let i = 0; i < 160; i++) { cam.position.copy(c).addScaledVector(dir, dist); cam.lookAt(c); cam.updateMatrixWorld(); const m = Math.max(...pts.map(p => { const q = p.clone().project(cam); return Math.max(Math.abs(q.x), Math.abs(q.y)); })); if (m <= 0.9 * zoom) break; dist *= 1.02; }
  renderer.setClearColor(new Color(bg), 1); renderer.toneMapping = NeutralToneMapping; renderer.render(scene, cam);
  return renderer.domElement.toDataURL('image/png');
};
window.ready = true;
