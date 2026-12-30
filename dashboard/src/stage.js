import * as THREE from 'three';
import { createProduct, studioEnv, explode } from './product.js';
import { adapt } from './adapt.js';
import { ST, V, H, P, LEV, level, PK } from './data.js';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, Q = Math.PI / 2;
export const LIV = [
  { k: 'orig', n: 'Originale', dome: '#e8e9eb', r: ['#e8e9eb', '#e8e9eb', '#e8e9eb'] }, { k: 'tri', n: 'Tricolore', dome: '#e8e9eb', r: ['#c8283c', '#e8e9eb', '#12804a'] },
  { k: 'cotto', n: 'Cotto', dome: '#eaddcb', r: ['#b4532f', '#c96f45', '#dc9468'] }, { k: 'laguna', n: 'Laguna', dome: '#dbe8e7', r: ['#0f5c6e', '#2b8a98', '#7dc0c4'] }, { k: 'bosco', n: 'Bosco', dome: '#e3e6d6', r: ['#2f5a3a', '#5d8a4e', '#a2b86a'] },
];
// posizione dei sensori sulla scheda (illustrativa)
const SPOT = { pm25: [.35, .23, .42], pm10: [.35, .23, .42], no2: [-.45, .42, .17], o3: [-.15, .5, .17], co: [-.57, .12, .17], voc: [-.27, .18, .17], co2: [-.42, -.38, .33] };
export const PART = [['base', 0, 'Base'], ['core', .3, 'Sensori'], ['dome', .9, 'Scocca'], ['fan', 0, 'Ventola'], ['low', .2, 'Lamella'], ['mid', .2, 'Lamella'], ['top', .2, 'Cappello']];
export async function createStage(labelUrl) {
  const cv = document.createElement('canvas'); cv.className = 'gl'; cv.setAttribute('aria-hidden', 'true');
  let r; try { r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { return null; }
  const img = new Image(); img.src = labelUrl; await img.decode().catch(() => { });
  r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = .95; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const env = studioEnv(r), FOV = 26, VH = 24 * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  /* ---- prodotto ---- */
  const scene = new THREE.Scene(); scene.environment = env; scene.environmentIntensity = .62; const cam = new THREE.PerspectiveCamera(FOV, 1, .3, 90); cam.position.z = 12;
  const p = createProduct({ labelImg: img }), rig = new THREE.Group(); rig.add(p.holder); scene.add(rig);
  const key = new THREE.DirectionalLight(0xfff6ea, 1.7); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.bias = -.0005; key.shadow.normalBias = .03; Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 26 }); key.position.set(-4, 6, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9cb8ff, 1.2); rim.position.set(6, 3, -5); scene.add(rim);
  const glow = new THREE.DirectionalLight(0xffffff, 1.5); glow.position.set(5, -2, 3); scene.add(glow);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(1, .035, 12, 96), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); halo.rotation.x = Q; halo.visible = false; p.parts.core.add(halo);
  /* ---- mappa ---- */
  const ms = new THREE.Scene(); ms.environment = env; ms.environmentIntensity = .55; const mc = new THREE.PerspectiveCamera(24, 1, .5, 120); let map = null;
  const S = 5; // semilato della città
  const river = z => 1.5 * Math.sin(z * .55 + .6) + 1.35 + z * .12;
  const hc = document.createElement('canvas'); hc.width = hc.height = 1024; const hx = hc.getContext('2d'); const lo = document.createElement('canvas'); lo.width = lo.height = 96; const lx = lo.getContext('2d');
  const base = document.createElement('canvas'); base.width = base.height = 1024; const heat = new THREE.CanvasTexture(hc); heat.colorSpace = THREE.SRGBColorSpace; heat.anisotropy = 8;
  const LC = LEV.map(l => { const c = parseInt(l.c.slice(1), 16); return [c >> 16, c >> 8 & 255, c & 255]; });
  const cont = (pi, x) => { const b = P[pi].b; if (!b) return null; let a = 0; for (let i = 0; i < 5; i++) { if (x <= b[i]) return i - .5 + (x - a) / (b[i] - a); a = b[i]; } return 5; };
  const mix = t => { t = Math.max(0, Math.min(5, t)); const i = Math.min(4, Math.floor(t)), f = t - i; return LC[i].map((c, k) => c + (LC[i + 1][k] - c) * f); };
  const buildMap = () => {
    const x = base.getContext('2d'), U = 1024 / (2 * S), X = v => (v + S) * U; x.fillStyle = '#eef0f4'; x.fillRect(0, 0, 1024, 1024);
    x.fillStyle = '#d5e4d6'; x.beginPath(); x.ellipse(X(-1.6), X(-3.75), 1.75 * U, 1.0 * U, -.15, 0, 7); x.fill(); x.beginPath(); x.ellipse(X(-4.1), X(3.8), 1.7 * U, 1.9 * U, .3, 0, 7); x.fill();
    x.strokeStyle = '#b9cbe4'; x.lineWidth = .62 * U; x.lineCap = 'round'; x.beginPath(); for (let z = -S - .5; z <= S + .5; z += .1) x.lineTo(X(river(z)), X(z)); x.stroke();
    x.strokeStyle = '#fff'; x.lineWidth = .17 * U; for (const z of [-2.35, .55, 2.9]) { x.beginPath(); x.moveTo(0, X(z)); x.lineTo(1024, X(z)); x.stroke(); } for (const c of [-2.75, -.15, 3.3]) { x.beginPath(); x.moveTo(X(c), 0); x.lineTo(X(c), 1024); x.stroke(); }
    const g = new THREE.Group(); ms.add(g);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(2 * S, .28, 2 * S), new THREE.MeshStandardMaterial({ color: 0xf6f7f9, roughness: .8 })); plate.position.y = -.145; plate.receiveShadow = true; g.add(plate);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(2 * S, 2 * S), new THREE.MeshStandardMaterial({ map: heat, roughness: 1, envMapIntensity: .5 })); ground.rotation.x = -Q; ground.receiveShadow = true; g.add(ground);
    let a = 42; const rnd = () => (a = (a * 48271) % 2147483647) / 2147483647; const m = new THREE.Matrix4(), list = [];
    const c = .47; for (let i = -10; i <= 10; i++) for (let j = -10; j <= 10; j++) {
      const px = i * c, pz = j * c; if (Math.abs(px) > S - .25 || Math.abs(pz) > S - .25 || Math.abs(px - river(pz)) < .62) continue;
      if ([-2.35, .55, 2.9].some(v => Math.abs(pz - v) < .29) || [-2.75, -.15, 3.3].some(v => Math.abs(px - v) < .29)) continue;
      if (((px + 1.6) / 1.85) ** 2 + ((pz + 3.75) / 1.1) ** 2 < 1 || ((px + 4.1) / 1.8) ** 2 + ((pz - 3.8) / 2) ** 2 < 1) continue;
      if (ST.some(s => Math.hypot(s.x * S - px, s.z * S - pz) < .5)) continue; if (rnd() < .06) continue;
      const near = Math.exp(-(px * px + pz * pz) / 9), hgt = .1 + rnd() * .22 + near * rnd() * .55, w = c * (.66 + rnd() * .16), d = c * (.66 + rnd() * .16); list.push([px, hgt / 2, pz, w, hgt, d]);
    }
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .75 }), list.length); im.castShadow = im.receiveShadow = true;
    list.forEach(([px, y, pz, w, h, d], i) => im.setMatrixAt(i, m.makeScale(w, h, d).setPosition(px, y, pz))); g.add(im);
    const tl = []; for (let i = 0; i < 150; i++) { const A = rnd() * 6.283, R = Math.sqrt(rnd()), k = i % 2; const px = k ? -1.6 + Math.cos(A) * R * 1.6 : -4 + Math.cos(A) * R * 1.4, pz = k ? -3.75 + Math.sin(A) * R * .9 : 3.8 + Math.sin(A) * R * 1.6; if (Math.abs(px) < S - .15 && Math.abs(pz) < S - .15 && !ST.some(s => Math.hypot(s.x * S - px, s.z * S - pz) < .42)) tl.push([px, pz, .1 + rnd() * .1]); }
    const tr = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0x9dbd9f, roughness: .9 }), tl.length); tr.castShadow = true; tl.forEach(([px, pz, s], i) => tr.setMatrixAt(i, m.makeScale(s, s * 1.15, s).setPosition(px, s, pz))); g.add(tr);
    const pole = new THREE.CylinderGeometry(.035, .045, .8, 20), pm = new THREE.MeshStandardMaterial({ color: 0x8b93a5, metalness: .7, roughness: .4 });
    const whites = ['dome', 'top', 'mid', 'low', 'probe', 'base'].map(k => p.mats[k]), mw = new THREE.MeshStandardMaterial({ color: 0xf1f2f5, roughness: .5 });
    const pins = ST.map(s => { const o = new THREE.Group(); o.position.set(s.x * S, 0, s.z * S); const q = new THREE.Mesh(pole, pm); q.position.y = .4; q.castShadow = true; o.add(q);
      const h = p.holder.clone(true); h.rotation.set(0, -.3 + s.x, 0); h.traverse(e => { if (['core', 'fan'].includes(e.name)) e.visible = false; if (e.isMesh) { e.receiveShadow = false; if (whites.includes(e.material)) e.material = mw; } }); const T = h.children[0]; T.position.y = 0; T.children.forEach(c => { const o = p.parts[c.name]; if (o?.userData.home) c.position.copy(o.userData.home); }); h.scale.setScalar(.3); h.position.y = .82; o.add(h);
      const d = new THREE.Mesh(new THREE.RingGeometry(.3, .36, 64), new THREE.MeshBasicMaterial({ color: 0x10183a, toneMapped: false })); d.rotation.x = -Q; d.position.y = .012; o.add(d); g.add(o); o.userData = { ring: d }; return o; });
    const sun = new THREE.DirectionalLight(0xfff4e4, 2.5); sun.position.set(-6, 9, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 4; sun.shadow.normalBias = .02; Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 26 }); ms.add(sun);
    map = { g, pins };
  };
  const paint = (pi, h) => {
    const d = lx.createImageData(96, 96), v = ST.map((_, j) => V[j][pi][h]), id = !!P[pi].b, mx = id ? 0 : Math.max(...v), mn = id ? 0 : Math.min(...v);
    for (let j = 0; j < 96; j++) for (let i = 0; i < 96; i++) { const x = (i + .5) / 48 - 1, z = (j + .5) / 48 - 1; let s = 0, w = 0; ST.forEach((q, k) => { const D = 1 / ((x - q.x) ** 2 + (z - q.z) ** 2 + .012) ** 1.35; s += D * v[k]; w += D; }); s /= w;
      const c = id ? mix(cont(pi, s)) : [36 + (1 - (s - mn) / (mx - mn)) * 170, 71 + (1 - (s - mn) / (mx - mn)) * 145, 200 + (1 - (s - mn) / (mx - mn)) * 40], o = (j * 96 + i) * 4; d.data[o] = c[0]; d.data[o + 1] = c[1]; d.data[o + 2] = c[2]; d.data[o + 3] = 255; }
    lx.putImageData(d, 0, 0); hx.globalCompositeOperation = 'source-over'; hx.globalAlpha = 1; hx.drawImage(base, 0, 0); hx.globalCompositeOperation = 'multiply'; hx.globalAlpha = .62; hx.imageSmoothingQuality = 'high'; hx.drawImage(lo, 0, 0, 1024, 1024); hx.globalCompositeOperation = 'source-over'; hx.globalAlpha = 1; heat.needsUpdate = true; dirty = 4;
  };
  /* ---- stato ---- */
  let tune = () => { }, warm = 0, host = null, mode = '', W = 1, Hh = 1, dirty = 4, spin = 0, vel = 0, drag = null, auto = -.35, lt = 0, ang = -.62, angT = -.62, api, cur = null, selMap = 0; const st = { open: 0, sensor: null, tone: '#2f9e6e' }, tv = new THREE.Vector3();
  for (const k of ['dome', 'top', 'mid', 'low', 'probe', 'base']) p.mats[k].side = THREE.FrontSide;
  const col = {}; const setLiv = l => { [['top', l.r[0]], ['mid', l.r[1]], ['low', l.r[2]], ['dome', l.dome], ['probe', l.dome]].forEach(([k, c]) => col[k] = new THREE.Color(c)); dirty = 60; };
  setLiv(LIV[0]);
  const goal = () => {
    const vw = VH * W / Hh, o = st.open; let g = { x: 0, y: 0, s: 1, rx: .16, rz: -.05, ax: .05, e: 0, foc: 0 };
    if (mode === 'card') { const L = 3.1 + 14.6 * o * .5; g.e = o * .5; g.s = Math.min(vw * .82 / 2.9, VH * (o ? .62 : .56) / L); g.ax = o ? 1.15 : .05; g.y = VH * .1; g.rx = o ? .3 : .2; }
    else if (st.sensor && SPOT[st.sensor]) { const q = SPOT[st.sensor]; g = { ...g, s: Math.min(2.5, VH * .46, vw * .3) * 1.0, rx: .92, rz: 0, e: 2, foc: 1, ry: -Math.atan2(q[0], q[1]) + .32, y: .55, x: 0 }; }
    else if (o) { g.e = .6; g.s = Math.min(vw * .9 / 12.4, VH * .6 / 2.9); g.rz = -Q; g.ax = 1.37; g.y = VH * .03; g.rx = .12; g.yw = -.3; }
    else { g.s = Math.min(VH * .74 / 3.2, vw * .5 / 2.9); g.rx = .18; if (W > 700) g.x = vw * .12; }
    g.yw ??= 0; return g;
  };
  const resize = () => { if (!host) return; W = Math.max(1, host.clientWidth); Hh = Math.max(1, host.clientHeight); const d = Math.min(2, Math.max(1, Math.sqrt(5e6 / (W * Hh)))); tune = adapt(f => { r.setPixelRatio(d * f); dirty = Math.max(dirty, 2); }); r.setPixelRatio(d); r.setSize(W, Hh, false); cam.aspect = mc.aspect = W / Hh; cam.updateProjectionMatrix(); dirty = 4; };
  const ro = new ResizeObserver(resize);
  cv.addEventListener('pointerdown', e => { if (e.button) return; drag = { id: e.pointerId, x: e.clientX }; cv.setPointerCapture(e.pointerId); cv.classList.add('grab'); });
  cv.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const d = e.clientX - drag.x; drag.x = e.clientX; if (mode === 'map') angT = Math.max(-1.7, Math.min(.5, angT + d * .005)); else { spin += d * .009; vel = d * .5; } dirty = 4; });
  const up = () => { drag = null; cv.classList.remove('grab'); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const step = now => {
    requestAnimationFrame(step); const dt = Math.min(.05, (now - lt) / 1000); lt = now; if (!host || document.hidden || !vis) return; if (!still) tune(dt);
    if (mode === 'map') {
      const d = angT - ang; if (Math.abs(d) > .0004) { ang += d * (still ? 1 : 1 - Math.exp(-dt * 8)); dirty = Math.max(dirty, 1); } if (dirty <= 0) return; dirty--;
      const a = W / Hh, dist = Math.max(32, 40.5 / a); mc.position.set(Math.sin(ang) * dist * .76, dist * .62, Math.cos(ang) * dist * .76); mc.lookAt(0, .1, 0); mc.setViewOffset(W, Hh, 0, Hh * .05, W, Hh);
      map.pins.forEach((o, i) => { const on = i === selMap; o.children[1].scale.setScalar(on ? .42 : .3); o.userData.ring.scale.setScalar(on ? 1.45 : 1); o.userData.ring.material.color.set(o.userData.c || '#10183a'); });
      r.render(ms, mc); api.onProject?.(map.pins.map((o, i) => { tv.set(0, i === selMap ? 2.28 : 1.88, 0).add(o.position).project(mc); return [(tv.x * .5 + .5) * W, (-tv.y * .5 + .5) * Hh]; })); return;
    }
    const g = goal(), sel = g.ry !== undefined, k = still ? 1 : 1 - Math.exp(-dt * 4.2); if (!cur) cur = { ...g, ry: g.ry ?? auto };
    if (!drag && !still) { spin += vel * dt; vel *= Math.exp(-dt * 3); if (!sel) auto += dt * .22; }
    if (sel) { let t = g.ry + spin; t = cur.ry + Math.atan2(Math.sin(t - cur.ry), Math.cos(t - cur.ry)); cur.ry += (t - cur.ry) * k; auto = cur.ry - spin; }
    else { const t = auto + spin; cur.ry += (t - cur.ry) * (drag || still ? 1 : 1 - Math.exp(-dt * 9)); }
    let mv = 0; for (const n of ['x', 'y', 's', 'rx', 'rz', 'ax', 'e', 'foc', 'yw']) { const d = g[n] - cur[n]; mv += Math.abs(d); cur[n] += d * k; }
    for (const n in col) p.mats[n].color.lerp(col[n], still ? 1 : 1 - Math.exp(-dt * 7)); if (still && mv < 1e-4 && !drag && dirty <= 0) return; dirty--;
    const s = cur; rig.position.set(s.x, s.y, 0); rig.scale.setScalar(s.s); rig.rotation.y = s.yw; p.holder.rotation.set(s.rx, s.ry, s.rz); explode(p.parts, s.e);
    p.root.position.y = -1.5 - (s.ax + ((-1.2 - 2.6 * s.e) - s.ax) * s.foc); const open = s.e > .004; p.parts.core.visible = p.parts.fan.visible = open; p.parts.dome.visible = p.parts.probe.visible = p.parts.base.visible = s.foc < .55; if (!still) p.parts.rotor.rotation.y += dt * 4;
    const q = st.sensor && SPOT[st.sensor]; halo.visible = !!q && s.foc > .6; if (halo.visible) { halo.position.set(q[0], st.sensor[0] === 'p' ? .625 : .365, q[1]); halo.scale.set(...(st.sensor[0] === 'p' ? [.295, .295, 1] : st.sensor === 'co2' ? [.36, .36, 1] : [.165, .165, 1])); halo.material.color.set(st.tone); }
    glow.color.set(st.tone);
    const B = 7 * s.s * (s.foc > .5 ? .5 : .36) * (1 + s.e * 2); if (Math.abs(key.shadow.camera.right - B) > .1) { Object.assign(key.shadow.camera, { left: -B, right: B, top: B, bottom: -B }); key.shadow.camera.updateProjectionMatrix(); }
    /* prepara mappa e interno mentre la pagina è ferma: la mappa si disegna in un pixel, subito coperta dal prodotto nello stesso fotogramma */
    if (warm) { warm = 0; mc.position.set(0, 20, 25); mc.lookAt(0, 0, 0); mc.updateMatrixWorld(); r.setScissorTest(true); r.setScissor(0, 0, 1, 1); r.render(ms, mc); r.setScissorTest(false); p.parts.core.visible = p.parts.fan.visible = true; }
    r.render(scene, cam); if (api.onParts) api.onParts(mode === 'station' && st.open && !st.sensor && s.e > .5 ? PART.map(([k, y]) => { tv.set(0, y, 0); p.parts[k].localToWorld(tv); tv.project(cam); return [(tv.x * .5 + .5) * W, (-tv.y * .5 + .5) * Hh + s.s * 1.72 * Hh / VH]; }) : null); if (halo.visible) { halo.getWorldPosition(tv); tv.y += .0; tv.project(cam); api.onSensor?.([(tv.x * .5 + .5) * W, (-tv.y * .5 + .5) * Hh]); } else api.onSensor?.(null);
  };
  let vis = true; const io = new IntersectionObserver(es => vis = es[es.length - 1].isIntersecting);
  api = {
    mount(el, m) { if (host === el && mode === m) return; if (host) { ro.unobserve(host); io.unobserve(host); } host = el; mode = m; if (m === 'map' && !map) buildMap(); cur = null; vis = true; if (el) { el.prepend(cv); ro.observe(el); io.observe(el); resize(); } },
    set(o) { Object.assign(st, o); if ('sensor' in o) { spin = 0; vel = 0; } dirty = 90; }, livery: setLiv,
    map(pi, h, sel) { selMap = sel; if (!map) buildMap(); map.pins.forEach((o, j) => { const l = level(pi, V[j][pi][h]); o.userData.c = l < 0 ? '#2447c8' : LEV[l].c; }); paint(pi, h); },
    turn(d) { angT = Math.max(-1.7, Math.min(.5, angT + d)); dirty = 4; }, st, _cur: () => cur,
  };
  requestAnimationFrame(step); await r.compileAsync(scene, cam).catch(() => { });
  const idle = window.requestIdleCallback || (f => setTimeout(f, 300)); idle(async () => { if (!map) buildMap(); await r.compileAsync(ms, mc).catch(() => { }); idle(() => warm = 1, { timeout: 1500 }); }, { timeout: 2500 });
  return api;
}
