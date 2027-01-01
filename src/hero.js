// The gear in the homepage headline. Each object is drawn over its own gap in the text,
// so it follows the layout at any size. Type in the search box and the keyboard types too.
// Without WebGL the matching pictures in the HTML stay in place.
import { DirectionalLight, Group, Matrix4, NeutralToneMapping, PerspectiveCamera, PMREMGenerator, Scene, WebGLRenderer } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { C, headset, keyboard, mouse } from './models.js';

const hero = document.querySelector('.hero');
const ROWS = ['`1234567890-=', 'qwertyuiop[]', "asdfghjkl;'#", '\\zxcvbnm,./'], INDENT = [0.5, 2, 2.25, 1.75];
// [width of the object in cm, resting pitch, yaw, roll, size against its gap]
const POSE = { headset: [20, 0.16, 0.62, 0.1, 0.98], mouse: [9, 0.86, 2.5, 0, 0.92], keyboard: [37, 0.92, 0.16, 0.13, 1.08] };

if (hero) {
  const boot = () => { try { start(); } catch (error) { console.warn('Showing pictures instead of 3D.', error.message); } };
  'requestIdleCallback' in window ? requestIdleCallback(boot, { timeout: 600 }) : setTimeout(boot, 100);
}

function start() {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = NeutralToneMapping; renderer.toneMappingExposure = 0.92;
  const el = renderer.domElement; el.className = 'hero-canvas'; el.setAttribute('aria-hidden', 'true');
  const scene = new Scene(), camera = new PerspectiveCamera(20, 1, 10, 20000);
  const pmrem = new PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.5; pmrem.dispose();
  for (const [x, y, z, k, tint] of [[-0.8, 1.5, 1.4, 1.7, '#fff4e8'], [1.6, 0.9, -0.7, 2.9, '#ffe3d3'], [-1.6, 0.3, -0.8, 2.2, '#ffffff']]) { const light = new DirectionalLight(tint, k); light.position.set(x, y, z); scene.add(light); }

  const keys = keyboard('tkl', { body: '#2a2a2f', cap: '#37373d', mod: '#2a2a2f', accent: C.tape });
  const make = { headset: () => headset(C.white, '#303036', C.tape, { mic: false }), mouse: () => mouse('light', '#4b4b53', C.tape), keyboard: () => keys };
  const items = [...hero.querySelectorAll('[data-gear]')].map((slot, i) => {
    const name = slot.dataset.gear, pose = POSE[name], pivot = new Group(), model = make[name]();
    if (name === 'headset') model.position.y = -9.5;
    if (name === 'mouse') model.position.y = -2;
    pivot.add(model); scene.add(pivot);
    return { slot, pose, pivot, kick: calm.matches ? 0 : 1, delay: i * 0.12 };
  });

  const lookup = new Map(), pressed = new Map(), m = new Matrix4();
  for (const key of keys.userData.keys) {
    if (key.row < 0 || key.row > 4) continue;
    if (key.row === 4) { if (key.col > 5 && key.col < 9) lookup.set(' ', key); continue; }
    const index = Math.round(key.col - INDENT[key.row]), ch = ROWS[key.row][index];
    if (ch && key.col < 14 && !lookup.has(ch)) lookup.set(ch, key);
    if (key.row === 2 && key.col === 14.4) lookup.set('enter', key);
  }
  const press = ch => { const key = lookup.get(ch.toLowerCase()); if (key) { pressed.set(key, calm.matches ? 0.2 : 1); wake(); } };
  hero.querySelector('input')?.addEventListener('keydown', e => press(e.key));
  hero.querySelector('input')?.addEventListener('input', e => { if (e.data && !pressed.size) press(e.data); });

  let w = 0, h = 0, px = 0, py = 0, tx = 0, ty = 0, running = false, last = 0, seen = true;
  function resize() {
    w = hero.clientWidth; h = hero.clientHeight; if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.position.z = h / 2 / Math.tan(Math.PI / 18); camera.far = camera.position.z * 2; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    const base = hero.getBoundingClientRect();
    for (const item of items) { const r = item.slot.getBoundingClientRect(); item.pivot.position.set(r.left - base.left + r.width / 2 - w / 2, h / 2 - (r.top - base.top + r.height / 2), 0); item.pivot.scale.setScalar(r.width * item.pose[4] / item.pose[0]); }
    wake();
  }
  function frame(dt) {
    let moving = false; const ease = dt ? 1 - Math.exp(-dt * 6) : 1;
    px += (tx - px) * ease; py += (ty - py) * ease; if (Math.abs(tx - px) + Math.abs(ty - py) > 0.002) moving = true;
    for (const item of items) {
      if (item.delay > 0) { item.delay -= dt || 1; moving = true; } else if (item.kick) { item.kick *= dt ? Math.exp(-dt * 4.2) : 0; if (item.kick < 0.002) item.kick = 0; moving = true; }
      const [, x, y, z] = item.pose, k = item.kick;
      item.pivot.rotation.set(x + py * 0.22 + k * 0.5, y + px * 0.34 - k * 1.5, z + k * 0.25);
    }
    for (const [key, t] of pressed) {
      const next = dt ? t - dt * 5 : 0, down = next > 0 ? Math.sin(Math.min(1, next) * Math.PI) * 0.75 : 0;
      key.mesh.setMatrixAt(key.i, m.makeTranslation(key.x, key.y - down, key.z)); key.mesh.instanceMatrix.needsUpdate = true;
      next > 0 ? pressed.set(key, next) : pressed.delete(key); moving = true;
    }
    renderer.render(scene, camera); return moving;
  }
  function wake() { if (!running && seen && !document.hidden) { running = true; last = 0; requestAnimationFrame(tick); } }
  function tick(now) { const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016; last = now; if (frame(dt) && seen) requestAnimationFrame(tick); else running = false; }

  if (!calm.matches) addEventListener('pointermove', e => { if (e.pointerType === 'touch' || scrollY > h) return; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; wake(); }, { passive: true });
  if (!calm.matches && matchMedia('(hover: none)').matches) addEventListener('scroll', () => { ty = Math.min(1, scrollY / (h || 1)) * 2; tx = ty * 0.6; wake(); }, { passive: true });
  el.addEventListener('webglcontextlost', e => { e.preventDefault(); hero.classList.remove('is-3d'); });
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; wake(); }).observe(hero);
  document.addEventListener('visibilitychange', wake);
  const begin = () => { resize(); renderer.render(scene, camera); hero.append(el); hero.classList.add('is-3d'); new ResizeObserver(resize).observe(hero); };
  (document.fonts?.ready || Promise.resolve()).then(begin);
}
