// "Will it fit your desk?" Real-scale planner on the homepage.
// The controls, readings and advice work without WebGL; the 3D view is an enhancement.
import { Color, DirectionalLight, Group, Mesh, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, MeshStandardMaterial, PMREMGenerator, Scene, ShadowMaterial, Vector3, WebGLRenderer } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { arm, C, desk, headset, keyboard, keyboardRight, keyboardWidth, monitor, mouse, screenWidth, tape } from './models.js';

const root = document.querySelector('#planner');
if (root) start();

function start() {
  const form = root.querySelector('form'), stage = root.querySelector('.planner-stage');
  const state = { width: 120, depth: 60, keyboard: 'tkl', screen: 27, mount: 'stand' };
  const names = { full: 'full-size', tkl: 'TKL', 75: '75%', 60: '60%' };
  const smaller = { full: 'tkl', tkl: '75', 75: '60' };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const room = (s = state) => Math.round(s.width / 2 - keyboardRight(s.keyboard) - 2);
  // Gap between the screen and the front edge of the desk.
  const distance = (s = state) => Math.round(s.depth - (s.mount === 'arm' ? 12 : 17));

  function read() {
    const data = new FormData(form);
    Object.assign(state, { width: +data.get('width'), depth: +data.get('depth'), keyboard: data.get('keyboard'), screen: +data.get('screen'), mount: data.get('mount') });
  }
  function report() {
    const mouseRoom = room(), gap = distance(), over = screenWidth(state.screen) > state.width - 4;
    form.querySelector('[data-width]').textContent = `${state.width}cm`;
    form.querySelector('[data-depth]').textContent = `${state.depth}cm`;
    root.querySelector('[data-room]').textContent = `${mouseRoom}cm`;
    root.querySelector('[data-gap]').textContent = `${gap}cm`;
    root.querySelector('[data-room-note]').textContent = mouseRoom < 20 ? 'Too tight for most games.' : mouseRoom < 32 ? 'Fine for everyday play. Low-sensitivity aim will feel cramped.' : 'Plenty, even for big sweeping aim.';
    root.querySelector('[data-gap-note]').textContent = gap < 38 ? 'Close. You’d have to push your chair back.' : 'About an arm’s length once you’re sitting down.';
    root.classList.toggle('is-tight', mouseRoom < 20);
    const tip = root.querySelector('.planner-tip'), link = (href, text) => `<a href="${href}">${text}</a>`;
    const next = smaller[state.keyboard];
    if (over) tip.innerHTML = `A ${state.screen}-inch screen is about ${Math.round(screenWidth(state.screen))}cm wide, so it crowds this desk. Try 24-inch. ${link('small-bedroom-gaming-setup-uk.html', 'Small room guide')}`;
    else if (mouseRoom < 32 && next) { const gain = room({ ...state, keyboard: next }) - mouseRoom; tip.innerHTML = `<button type="button" data-set-keyboard="${next}">Switch to ${names[next]}</button> and you gain ${gain}cm of mouse room. ${link('gaming-keyboard-size-guide.html', 'Keyboard size guide')}`; }
    else if (gap < 38 && state.mount === 'stand') tip.innerHTML = `<button type="button" data-set-mount="arm">Put the screen on an arm</button> and it sits about 5cm further back. ${link('will-a-monitor-arm-fit.html', 'Will an arm fit?')}`;
    else tip.innerHTML = `This all fits. Next job: the cables. ${link('hide-desk-cables-without-drilling.html', 'Hide them without drilling')}`;
  }
  let view;
  const update = () => { read(); report(); view?.sync(); };
  form.addEventListener('input', update);
  form.addEventListener('submit', event => event.preventDefault());
  root.addEventListener('click', event => {
    const button = event.target.closest('[data-set-keyboard],[data-set-mount]');
    if (!button) return;
    const name = button.dataset.setKeyboard ? 'keyboard' : 'mount', value = button.dataset.setKeyboard || button.dataset.setMount;
    const input = form.querySelector(`[name="${name}"][value="${value}"]`);
    input.checked = true; update(); input.focus({ preventScroll: true });
  });
  update();
  const boot = () => { try { view = createView(); } catch (error) { stage.classList.remove('is-waiting'); console.warn('3D view unavailable, showing the picture instead.', error.message); } };
  const ready = document.fonts?.load ? document.fonts.load('800 20px Archivo').catch(() => {}) : Promise.resolve();
  ready.then(() => ('requestIdleCallback' in window ? requestIdleCallback(boot, { timeout: 900 }) : setTimeout(boot, 200)));

  function createView() {
    const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.toneMapping = NeutralToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
    const el = renderer.domElement; el.setAttribute('aria-hidden', 'true');
    const scene = new Scene(), camera = new PerspectiveCamera(22, 1, 10, 3000);
    const pmrem = new PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.62; pmrem.dispose();
    const sun = new DirectionalLight('#fff4e2', 2.5); sun.position.set(-110, 210, 130); sun.castShadow = true;
    const small = innerWidth < 760; sun.shadow.mapSize.setScalar(small ? 1024 : 2048); sun.shadow.radius = 4; sun.shadow.normalBias = 0.25;
    Object.assign(sun.shadow.camera, { left: -170, right: 170, top: 150, bottom: -150, near: 10, far: 600 }); scene.add(sun);
    for (const [x, y, z, k] of [[170, 90, -160, 2.6], [-170, 110, -150, 1.8]]) { const rim = new DirectionalLight('#ffe9dc', k); rim.position.set(x, y, z); scene.add(rim); }
    const floor = new Mesh(new PlaneGeometry(1600, 1600), new ShadowMaterial({ color: new Color('#000000'), opacity: 0.55 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -72.6; floor.receiveShadow = true; scene.add(floor);

    const world = new Group(); scene.add(world);
    const slots = {}, built = {};
    for (const name of ['desk', 'tape', 'screen', 'arm', 'keys', 'mouse', 'headset']) world.add(slots[name] = new Group());
    slots.mouse.add(mouse('light', '#303036', C.tape)); slots.headset.add(headset(C.white, '#303036', C.red, { mic: false }));
    slots.headset.children[0].rotation.set(-1.42, 0, 0.3);
    const fill = (slot, key, make) => { if (built[slot] === key) return false; built[slot] = key; slots[slot].children.slice().forEach(child => { child.traverse(o => o.geometry?.dispose()); slots[slot].remove(child); }); const made = make(); if (made) slots[slot].add(made); return true; };
    const zone = new Mesh(new PlaneGeometry(1, 1), new MeshStandardMaterial({ color: C.white, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 })); zone.rotation.x = -Math.PI / 2; zone.receiveShadow = true; world.add(zone);
    const zoneTo = { x: 0, w: 1, z: 0, d: 1 };
    const target = {}, drop = {}; let first = true, running = false, last = 0, yaw = -0.5, yawTo = -0.5, fit = 0;

    const goal = (name, x, y, z, ry = 0) => { target[name] = new Vector3(x, y, z); slots[name].rotation.y = ry; };
    function sync() {
      const { width: w, depth: d } = state;
      fill('desk', `${w}|${d}`, () => desk(w, d)); fill('tape', w, () => tape(w));
      if (fill('keys', state.keyboard, () => keyboard(state.keyboard, { body: '#2a2a2f', accent: C.red })) && !first) drop.keys = 5;
      if (fill('screen', `${state.screen}|${state.mount}`, () => monitor(state.screen, state.mount)) && !first) drop.screen = 7;
      const sy = (state.mount === 'arm' ? 13 : 11) + { 24: 16.2, 27: 18.2, 32: 21.2 }[state.screen];
      fill('arm', `${state.mount}|${state.screen}`, () => (state.mount === 'arm' ? arm(sy, Math.min(22, w / 2 - 8)) : null));
      const back = -d / 2;
      goal('desk', 0, 0, 0); goal('tape', 0, -1.25, d / 2 + 0.35);
      goal('screen', 0, 0, back + (state.mount === 'arm' ? 11.5 : 16)); goal('arm', 0, 0, back + 4);
      const kz = d / 2 - 11.5; goal('keys', keyboardRight(state.keyboard) - keyboardWidth(state.keyboard) / 2, 0, kz);
      const gap = room(); goal('mouse', keyboardRight(state.keyboard) + 2 + Math.max(5, Math.min(gap / 2, 22)), 0, kz + 1, -0.06);
      const zw = Math.max(gap, 3), zd = Math.min(30, d - 30); Object.assign(zoneTo, { w: zw, x: w / 2 - 1 - zw / 2, d: zd, z: d / 2 - 2 - zd / 2 }); zone.material.color.set(gap < 20 ? C.tape : C.white);
      slots.headset.visible = w >= 110; goal('headset', -w / 2 + 15, 3.4, Math.min(d / 2 - 16, back + 26));
      if (first) { Object.keys(target).forEach((n, i) => { slots[n].position.copy(target[n]); if (!calm.matches && i > 1) { drop[n] = 26 + i * 9; } }); zone.scale.set(zoneTo.w, zoneTo.d, 1); zone.position.set(zoneTo.x, 0.06, zoneTo.z); first = false; }
      wake();
    }
    function resize() {
      const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.75 : 2)); renderer.setSize(w, h, false); camera.aspect = w / h; wake();
    }
    const points = [];
    function frame(dt) {
      const k = dt ? 1 - Math.exp(-dt * 7) : 1; let moving = false;
      for (const name in target) {
        const p = slots[name].position, t = target[name];
        if (drop[name] !== undefined) { drop[name] *= dt ? Math.exp(-dt * 6.5) : 0; if (drop[name] < 0.04) delete drop[name]; moving = true; }
        p.x += (t.x - p.x) * k; p.z += (t.z - p.z) * k; p.y = t.y + (drop[name] || 0);
        if (Math.abs(t.x - p.x) + Math.abs(t.z - p.z) > 0.02) moving = true;
      }
      const zs = { x: zoneTo.w, y: zoneTo.d }; zone.scale.x += (zs.x - zone.scale.x) * k; zone.scale.y += (zs.y - zone.scale.y) * k; zone.position.x += (zoneTo.x - zone.position.x) * k; zone.position.z += (zoneTo.z - zone.position.z) * k; zone.position.y = 0.06; if (Math.abs(zoneTo.x - zone.position.x) + Math.abs(zs.x - zone.scale.x) > 0.03) moving = true;
      yaw += (yawTo - yaw) * (dt ? 1 - Math.exp(-dt * 9) : 1); if (Math.abs(yawTo - yaw) > 0.0005) moving = true;
      // Fit the desk, screen and tape inside the stage whatever its shape.
      const wide = camera.aspect > 1.25, w = state.width / 2 + 9, d = state.depth / 2, top = 50, low = wide ? -15 : -10, pitch = 0.4;
      const dir = new Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)), look = new Vector3(0, wide ? 13 : 17, 0);
      points.length = 0; for (const x of [-w, w]) { points.push([x, low, d], [x, 0, -d]); } points.push([-36, top, -d], [36, top, -d]);
      let lo = 80, hi = 1600;
      for (let i = 0; i < 18; i++) { const mid = (lo + hi) / 2; camera.position.copy(look).addScaledVector(dir, mid); camera.lookAt(look); camera.updateMatrixWorld(); camera.updateProjectionMatrix(); const over = points.some(q => { const v = new Vector3(...q).project(camera); return Math.abs(v.x) > 0.96 || Math.abs(v.y) > 0.96; }); if (over) lo = mid; else hi = mid; }
      if (!fit || !dt) fit = hi; fit += (hi - fit) * k; if (Math.abs(hi - fit) > 0.3) moving = true;
      camera.position.copy(look).addScaledVector(dir, fit); camera.lookAt(look);
      renderer.render(scene, camera); return moving;
    }
    function wake() { if (!running && !document.hidden) { running = true; last = 0; requestAnimationFrame(tick); } }
    function tick(now) { const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016; last = now; if (frame(calm.matches ? 0 : dt)) requestAnimationFrame(tick); else running = false; }

    let from = null;
    stage.addEventListener('pointerdown', e => { if (e.button || e.target.closest('button')) return; from = { x: e.clientX, yaw: yawTo }; stage.setPointerCapture(e.pointerId); stage.classList.add('is-turning'); });
    stage.addEventListener('pointermove', e => { if (!from) return; yawTo = Math.max(-1.05, Math.min(1.05, from.yaw - (e.clientX - from.x) * 0.006)); wake(); });
    const end = () => { from = null; stage.classList.remove('is-turning'); };
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
    root.querySelectorAll('[data-turn]').forEach(b => b.addEventListener('click', () => { yawTo = Math.max(-1.05, Math.min(1.05, yawTo + b.dataset.turn * 0.35)); wake(); }));
    el.addEventListener('webglcontextlost', e => { e.preventDefault(); stage.classList.remove('is-live', 'is-waiting'); });
    sync(); new ResizeObserver(resize).observe(stage); resize(); document.addEventListener('visibilitychange', wake);
    stage.append(el); requestAnimationFrame(() => stage.classList.add('is-live'));
    return { sync };
  }
}
