// Stazione 3D: una sola tela, a tutto schermo dietro ai contenuti. Le schermate cambiano la posa, la tela non si sposta mai.
import * as THREE from 'three';
import { createProduct, studioEnv } from './product.js';
import { adapt } from './adapt.js';
import { steps } from './warm.js';
const S = { top: 9.3, mid: 7.3, low: 5.9, fan: 4.2, probe: 4.6, dome: 3.3, core: -1.2, base: -3 };
// punti da indicare: parte e posizione nella parte
const AT = { cappello: ['top', 0, .24, .5], lamelle: ['mid', 0, .2, .58], sonda: ['probe', .94, 2.38, .42], scocca: ['dome', -.5, 1.0, 1.0], scheda: ['core', -.35, .3, .85], polveri: ['core', .35, .62, .23], gas: ['core', -.4, .5, .34], co2: ['core', -.42, .48, -.38] };
export async function createGL(cv, labelUrl) {
  let r; try { r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { return null; }
  const img = new Image(); img.src = labelUrl; await img.decode().catch(() => { });
  r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = .95; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(); scene.environment = studioEnv(r); scene.environmentIntensity = .56; scene.environmentRotation.y = -.1;
  const VH = 24 * Math.tan(THREE.MathUtils.degToRad(13)), cam = new THREE.PerspectiveCamera(26, 1, .3, 60); cam.position.z = 12;
  const p = createProduct({ labelImg: img }), rig = new THREE.Group(); rig.add(p.holder); scene.add(rig); p.parts.core.visible = p.parts.fan.visible = false;
  for (const k of ['dome', 'top', 'mid', 'low', 'probe', 'base']) p.mats[k].side = THREE.FrontSide;
  const key = new THREE.DirectionalLight(0xfff8ee, 1.55); key.position.set(-4, 7, 6.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.bias = -.0005; key.shadow.normalBias = .03; Object.assign(key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -5, near: 1, far: 24 }); scene.add(key);
  const rims = [[6, 1.5, -4, 5], [-6, -1, -4, 3], [0, -6, 2, 1.1]].map(([x, y, z, i]) => { const l = new THREE.DirectionalLight(0x7ff0b8, i); l.position.set(x, y, z); scene.add(l); return l; });
  const N = ['top', 'mid', 'low', 'dome'], cGoal = N.map(k => p.mats[k].color.clone()), tint = new THREE.Color('#7ff0b8');
  // posa: x,y in pixel dal centro; w larghezza del prodotto in pixel
  const cur = { x: 0, y: 0, w: 300, rx: .2, rz: 0, e: 0, gap: 0, ay: 0, b: 1 }, goal = { ...cur }; let ry = -.34, ryGoal = -.34, extra = 0, tilt = 0, sway = true;
  let W = 1, H = 1, ppu = 1, run = false, dirty = 3, last = 0, snap = true, onFrame = null, t0 = 0, tune = () => { }; const v = new THREE.Vector3();
  const size = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; W = w; H = h; ppu = H / VH; const z = cv.getBoundingClientRect().width / w || 1, d = Math.min(2.5, Math.max(1, (devicePixelRatio || 1) * z), Math.sqrt(3.6e6 / (W * H))); tune = adapt(f => { r.setPixelRatio(d * f); dirty = 2; }); r.setPixelRatio(d); r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); dirty = 3; };
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('calmo');
  const place = t => {
    const s = cur.w / 2.93 / ppu; rig.position.set(cur.x / ppu, -cur.y / ppu, 0); rig.scale.setScalar(s);
    p.holder.rotation.set(cur.rx + tilt, ry + extra + (sway && !calm() ? Math.sin(t * .55) * .16 : 0), cur.rz);
    for (const k in S) p.parts[k].position.y = p.parts[k].userData.home.y + S[k] * cur.e; p.parts.core.position.y -= cur.gap; p.parts.base.position.y -= cur.gap * 1.45;
    p.parts.base.scale.setScalar(Math.max(.001, cur.b)); const open = cur.e > .004; p.parts.core.visible = p.parts.fan.visible = open; p.parts.rotor.rotation.y = calm() ? 0 : t * 4; p.root.position.y = -1.5 - cur.ay;
  };
  const frame = now => {
    if (!run) return; requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; if (document.hidden) return; t0 += dt; tune(dt);
    const f = snap || calm() ? 1 : 1 - Math.exp(-dt * 7.5); let mv = 0; for (const k in goal) { const d = goal[k] - cur[k]; cur[k] += d * f; mv += Math.abs(d); } { const d = ryGoal - ry; ry += d * f; mv += Math.abs(d); }
    N.forEach((k, i) => { const c = p.mats[k].color; mv += Math.abs(c.r - cGoal[i].r) + Math.abs(c.b - cGoal[i].b); c.lerp(cGoal[i], snap ? 1 : 1 - Math.exp(-dt * 9)); }); p.mats.probe.color.copy(p.mats.dome.color);
    rims.forEach(l => { mv += Math.abs(l.color.r - tint.r); l.color.lerp(tint, snap ? 1 : 1 - Math.exp(-dt * 6)); }); snap = false;
    if (mv < .002 && dirty <= 0 && (calm() || !sway)) return; dirty--; place(t0); r.render(scene, cam); onFrame?.(api);
  };
  const api = {
    pose(o, now) { Object.assign(goal, o); if (o.ry !== undefined) { const T = Math.PI * 2; ry = ((ry + extra - o.ry + Math.PI) % T + T) % T - Math.PI + o.ry; extra = 0; ryGoal = o.ry; } if (o.sway !== undefined) sway = o.sway; delete goal.ry; delete goal.sway; if (now) snap = true; dirty = 3; },
    liv(c, now) { c.forEach((h, i) => cGoal[i].set(h)); if (now) snap = true; dirty = 3; },
    mixLiv(a, b, t) { const q = new THREE.Color(); a.forEach((h, i) => cGoal[i].set(h).lerp(q.set(b[i]), t)); dirty = 3; },
    tint(h) { tint.set(h); dirty = 3; }, turn(x) { extra = x; dirty = 3; }, get extra() { return extra; }, addTurn(x, y) { extra += x; tilt = Math.max(-.5, Math.min(.7, tilt + y)); dirty = 3; }, level() { tilt = 0; dirty = 3; },
    start() { if (run) return; run = true; last = performance.now(); requestAnimationFrame(frame); }, stop() { run = false; }, size,
    at(k) { const a = AT[k]; if (!a) return null; v.set(a[1], a[2], a[3]); if (a[0] !== 'probe' && a[0] !== 'core') { v.set(0, a[2], 0); } p.parts[a[0]].localToWorld(v); v.project(cam); return [(v.x * .5 + .5) * W, (.5 - v.y * .5) * H]; },
    set onFrame(f) { onFrame = f; }, draw() { snap = true; dirty = 3; }, shot() { place(0); r.render(scene, cam); return cv.toDataURL('image/png'); },
  };
  size(); new ResizeObserver(size).observe(cv); place(0); p.parts.core.visible = p.parts.fan.visible = true; await steps(r, scene, cam); size(); return api;
}
