import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
// AirQino Outdoor, ricostruito dalle foto pubbliche (1 unità = 100 px della foto frontale di Firenze).
const V = (x, y) => new THREE.Vector2(x, y);
const SEG = 128;

export function studioEnv(renderer) {
  const s = new THREE.Scene();
  s.background = new THREE.Color(0x66788c);
  const panel = (w, h, x, y, z, i, c = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  panel(7, 4, -5, 5, 4, 5.5);
  panel(2, 7, 6, 1.5, 3, 4.2);
  panel(9, 9, 0, 8, 0, 2.2);
  panel(3, 6, -7, 1, -4, 2.4, 0xcfe4f5);
  panel(.7, 8, -2.6, 2, 7, 7); panel(.5, 8, 4.2, 2, 6, 5);
  panel(14, 14, 0, -6, 0, .35, 0x6d7f95);
  const g = new THREE.PMREMGenerator(renderer);
  const t = g.fromScene(s, 0.03).texture;
  s.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
  g.dispose();
  return t;
}

function labelTexture(img) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 560;
  const x = c.getContext('2d');
  x.fillStyle = '#e4e8ee'; x.beginPath(); x.roundRect(4, 4, 504, 552, 34); x.fill();
  if (img) x.drawImage(img, 36, 40, 440, 440 * img.height / img.width);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function grain() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), d = x.createImageData(256, 256);
  let a = 7; const rnd = () => (a = (a * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < d.data.length; i += 4) { const v = 118 + rnd() * 20; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0); x.filter = 'blur(.7px)'; x.drawImage(c, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(22, 6); t.anisotropy = 8; return t;
}
// Faccia della scheda: piste, piazzole e serigrafia (illustrativa)
function boardTexture() {
  const N = 2048, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), M = N / 2;
  const P = (u, v) => [M + u / 1.08 * M, M + v / 1.08 * M];
  x.fillStyle = '#0e2a63'; x.fillRect(0, 0, N, N);
  let a = 11; const r = () => (a = (a * 16807) % 2147483647) / 2147483647;
  x.lineCap = 'round'; x.lineJoin = 'round';
  for (let i = 0; i < 190; i++) { let u = M + (r() - .5) * N * .92, v = M + (r() - .5) * N * .92, d = Math.floor(r() * 8) * Math.PI / 4; x.strokeStyle = r() > .5 ? '#1b4389' : '#173c7c'; x.lineWidth = 5 + r() * 6; x.beginPath(); x.moveTo(u, v); for (let k = 0; k < 4; k++) { const l = 40 + r() * 190; u += Math.cos(d) * l; v += Math.sin(d) * l; x.lineTo(u, v); d += (r() > .5 ? 1 : -1) * Math.PI / 4; } x.stroke(); x.fillStyle = '#d8b765'; x.beginPath(); x.arc(u, v, 9, 0, 7); x.fill(); x.fillStyle = '#0a1c44'; x.beginPath(); x.arc(u, v, 4, 0, 7); x.fill(); }
  x.strokeStyle = '#d8b765'; x.lineWidth = 10; x.beginPath(); x.arc(M, M, M * .965, 0, 7); x.stroke();
  x.fillStyle = '#eef3fb'; x.strokeStyle = '#eef3fb'; x.lineWidth = 4; x.font = '600 44px "Instrument Sans Variable",Arial'; x.textAlign = 'center';
  const lab = (t, u, v) => { const [p, q] = P(u, v); x.fillText(t, p, q); };
  lab('PM2.5  PM10', .38, .66); lab('NO2', -.45, .63); lab('O3', -.13, .69); lab('CO', -.74, .2); lab('VOC', -.2, .02); lab('CO2', -.42, -.62); lab('DATI', .42, -.79);
  for (let i = 0; i < 120; i++) { const t = i * Math.PI / 60, k = i % 10 ? .945 : .925; x.lineWidth = 3; x.beginPath(); x.moveTo(M + Math.cos(t) * M * k, M + Math.sin(t) * M * k); x.lineTo(M + Math.cos(t) * M * .955, M + Math.sin(t) * M * .955); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export function createProduct({ labelImg } = {}) {
  const root = new THREE.Group();
  const parts = {}, mats = {};
  const gr = grain();
  const shell = (c = 0xe8e9eb) => new THREE.MeshPhysicalMaterial({ color: c, roughness: .42, clearcoat: 1, clearcoatRoughness: .07, bumpMap: gr, bumpScale: .16, envMapIntensity: .55, side: THREE.DoubleSide });
  mats.dome = shell(); mats.top = shell(); mats.mid = shell(); mats.low = shell(); mats.probe = shell(); mats.base = shell(0xe9ebee);
  mats.steel = new THREE.MeshStandardMaterial({ color: 0xb9bec4, metalness: 1, roughness: .24 });
  mats.dark = new THREE.MeshStandardMaterial({ color: 0x23283a, roughness: .6 });
  { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#000'; x.beginPath(); x.arc(32, 32, 21, 0, 7); x.fill(); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(72, 13); t.anisotropy = 8;
    mats.mesh = new THREE.MeshStandardMaterial({ color: 0x4a5160, roughness: .5, metalness: .6, alphaMap: t, alphaTest: .5, side: THREE.DoubleSide }); }
  const add = (parent, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const part = n => (parts[n] = new THREE.Group(), parts[n].name = n, root.add(parts[n]), parts[n]);
  const lathe = p => new THREE.LatheGeometry(p, SEG);

  // Base e piedini
  const base = part('base');
  add(base, lathe([V(0, .02), V(1.40, .02), V(1.45, .04), V(1.455, .075), V(1.40, .1), V(0, .1)]), mats.base);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .78; add(base, new THREE.CylinderGeometry(.13, .115, .12, 32), mats.base, Math.cos(a) * 1.1, -.03, Math.sin(a) * 1.1); }

  add(base, new THREE.TorusGeometry(1.425, .014, 12, 160), mats.dark, 0, .1, 0).rotation.x = Math.PI / 2;
  for (let i = -5; i <= 5; i++) { const l = 2 * Math.sqrt(1 - (i * .15) ** 2 / 1.1); add(base, new THREE.BoxGeometry(l, .02, .045), mats.dark, 0, .006, i * .15); }
  for (let i = 0; i < 3; i++) { const a = i * 2.094; add(base, new THREE.CylinderGeometry(.045, .045, .03, 24), mats.steel, Math.cos(a) * 1.27, .012, Math.sin(a) * 1.27); }

  // Cupola: spline sul profilo misurato
  const curve = new THREE.SplineCurve([V(1.462, .1), V(1.455, .2), V(1.405, .5), V(1.31, .78), V(1.185, 1.05), V(1.02, 1.32), V(.83, 1.57), V(.6, 1.8)]);
  const outer = curve.getPoints(60);
  const inner = [...outer].reverse().map(p => V(p.x - .04, p.y - .015));
  const dome = part('dome');
  add(dome, lathe([...outer, V(.585, 1.825), V(.5, 1.83), ...inner.slice(2)]), mats.dome);

  // Etichetta curva sulla cupola
  const pr = outer.filter(p => p.y > .66 && p.y < 1.04).map(p => V(p.x + .004, p.y));
  const lg = new THREE.LatheGeometry(pr, 24, -.17, .34);
  const lm = new THREE.MeshPhysicalMaterial({ map: labelTexture(labelImg), transparent: true, roughness: .3, clearcoat: .8, polygonOffset: true, polygonOffsetFactor: -2 });
  const label = add(dome, lg, lm); label.castShadow = false; label.rotation.y = -.22;

  // Tre anelli dello schermo ventilato
  const ring = (rb, rt, h, closed) => {
    const t = .035, p = closed
      ? [V(0, h), V(rt - .03, h), V(rt, h - .012), V(rt + .012, h - .04), V(rb, .012), V(rb - .008, 0), V(rb - t, .004), V(rt - t, h - .07), V(0, h - .07)]
      : [V(rt - t, h), V(rt, h), V(rb, .012), V(rb - .008, 0), V(rb - t, .004), V(rt - t, h)];
    // duplica i vertici sugli spigoli, per ombre nette
    const q = []; p.forEach((v, i) => { if (i && i < p.length - 1) { const a = p[i - 1], b = p[i + 1]; q.push(v.clone().lerp(a, Math.min(.5, .006 / Math.max(v.distanceTo(a), .001)))); q.push(v); q.push(v.clone().lerp(b, Math.min(.5, .006 / Math.max(v.distanceTo(b), .001)))); } else q.push(v); });
    return lathe(q.reverse());
  };
  const low = part('low'); low.position.y = 1.84; add(low, ring(.665, .5, .42), mats.low);
  const mid = part('mid'); mid.position.y = 2.235; add(mid, ring(.665, .5, .42), mats.mid);
  const top = part('top'); top.position.y = 2.62; add(top, ring(.665, .505, .49, true), mats.top);
  // rete interna, visibile tra le lamelle
  [low, mid].forEach(g => add(g, new THREE.CylinderGeometry(.36, .36, .4, 48, 1, true), mats.mesh, 0, .2, 0));
  // colonnine distanziali
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + .3; [low, mid].forEach(g => add(g, new THREE.CylinderGeometry(.03, .03, .36, 16), mats.steel, Math.cos(a) * .4, .22, Math.sin(a) * .4)); }

  // Sonda esterna
  const probe = part('probe');
  const pg = new THREE.Group(); probe.add(pg);
  const px = 1.03;
  const podPts = []; for (let i = 0; i <= 26; i++) { const t = i / 26; podPts.push(V(.035 + .115 * Math.sin(Math.min(1, t * 1.12) * Math.PI / 2) , t * .72)); }
  podPts.push(V(.13, .735), V(.09, .74), V(0, .74));
  const pod = add(pg, lathe(podPts), mats.probe, px + .235, .68, 0); pod.rotation.z = .32;
  add(pg, new THREE.CylinderGeometry(.078, .085, .04, 32), mats.dark, px, 1.385, 0);
  add(pg, new THREE.CylinderGeometry(.052, .052, .64, 32), mats.steel, px, 1.69, 0);
  add(pg, lathe([V(0, 0), V(.07, .0), V(.135, .03), V(.175, .1), V(.185, .2), V(.185, .32), V(0, .32)]), mats.probe, px, 1.98, 0);
  const hat = add(pg, ring(.345, .215, .33, true), mats.probe, px, 2.26, 0);
  for (const s of [-1, 1]) { const b = add(pg, new THREE.SphereGeometry(.036, 20, 12), mats.steel, px + s * .11, 2.592, 0); b.scale.y = .55; }
  probe.rotation.y = -.42;

  // Elettronica: schema basato sulla letteratura CNR (scheda, ventola, sensore ottico, sensori gas)
  const core = part('core');
  const pcb = new THREE.MeshStandardMaterial({ color: 0x14306b, roughness: .45, metalness: .1 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9b45a, metalness: 1, roughness: .3 });
  const chip = new THREE.MeshStandardMaterial({ color: 0x151823, roughness: .5 });
  const blue = new THREE.MeshStandardMaterial({ color: 0x3d7fc4, roughness: .4 });
  const wht = new THREE.MeshStandardMaterial({ color: 0xe9edf2, roughness: .5 });
  add(core, new THREE.CylinderGeometry(1.08, 1.08, .045, 128), pcb, 0, .3, 0);
  const face = add(core, new THREE.CircleGeometry(1.08, 128), new THREE.MeshPhysicalMaterial({ map: boardTexture(), roughness: .42, clearcoat: .5, clearcoatRoughness: .25 }), 0, .3235, 0); face.rotation.x = -Math.PI / 2; face.castShadow = false;
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; add(core, new THREE.CylinderGeometry(.035, .035, .22, 16), mats.steel, Math.cos(a) * .98, .2, Math.sin(a) * .98); }
  const pm = new THREE.Group(); pm.position.set(.38, .33, .2); core.add(pm); parts.pm = pm;
  const met = new THREE.MeshStandardMaterial({ color: 0xc3c9d2, metalness: .85, roughness: .36 }), hole = new THREE.MeshStandardMaterial({ color: 0x0b0e18, roughness: .8 });
  const grid = new THREE.MeshStandardMaterial({ color: 0xaab1bd, metalness: .9, roughness: .4, map: mats.mesh.alphaMap.clone(), side: THREE.DoubleSide }); grid.map.repeat.set(9, 9); grid.map.colorSpace = THREE.SRGBColorSpace;
  add(pm, new RoundedBoxGeometry(.74, .25, .74, 4, .035), met, 0, .125, 0);
  add(pm, new RoundedBoxGeometry(.66, .02, .66, 3, .01), wht, 0, .254, 0);
  add(pm, new THREE.CylinderGeometry(.25, .25, .012, 64), hole, -.03, .262, .03);
  for (let i = 0; i < 9; i++) { const h = new THREE.Group(); h.position.set(-.03, .266, .03); h.rotation.y = i * Math.PI * 2 / 9; pm.add(h); add(h, new THREE.BoxGeometry(.15, .008, .062), chip, .15, 0, 0).rotation.x = .45; }
  for (const q of [.095, .165, .235]) add(pm, new THREE.TorusGeometry(q, .0075, 10, 72), met, -.03, .283, .03).rotation.x = Math.PI / 2;
  for (let i = 0; i < 4; i++) { const h = new THREE.Group(); h.position.set(-.03, .283, .03); h.rotation.y = i * Math.PI / 4; pm.add(h); add(h, new THREE.BoxGeometry(.49, .008, .013), met); }
  add(pm, new THREE.CylinderGeometry(.062, .062, .01, 32), met, -.03, .287, .03);
  [[-.3, -.3], [.3, -.3], [.3, .3], [-.3, .3]].forEach(([x, z]) => { add(pm, new THREE.CylinderGeometry(.024, .024, .012, 20), met, x, .268, z); add(pm, new THREE.BoxGeometry(.032, .004, .006), hole, x, .275, z); });
  add(pm, new THREE.CylinderGeometry(.07, .07, .2, 28), blue, .45, .14, -.22).rotation.z = Math.PI / 2; add(pm, new THREE.CylinderGeometry(.045, .045, .205, 28), hole, .452, .14, -.22).rotation.z = Math.PI / 2;
  const gas = new THREE.Group(); gas.position.set(-.45, .32, .42); core.add(gas); parts.gas = gas;
  [[0, 0], [.3, .08], [-.12, -.3], [.18, -.24]].forEach(([x, z]) => {
    add(gas, new THREE.CylinderGeometry(.128, .128, .018, 48), met, x, .02, z); add(gas, lathe([V(.112, 0), V(.112, .13), V(.106, .142), V(.094, .146), V(.084, .146)]), met, x, .02, z);
    const cap = add(gas, new THREE.CircleGeometry(.086, 40), grid, x, .163, z); cap.rotation.x = -Math.PI / 2; cap.castShadow = false; });
  const co2 = new THREE.Group(); co2.position.set(-.42, .33, -.38); core.add(co2); parts.co2 = co2;
  add(co2, new RoundedBoxGeometry(.52, .09, .34, 4, .025), gold, 0, .07, 0); add(co2, new RoundedBoxGeometry(.32, .014, .2, 3, .006), wht, 0, .118, 0); for (let i = -2; i <= 2; i++) add(co2, new THREE.CylinderGeometry(.014, .014, .006, 16), hole, i * .055, .127, 0);
  const net = new THREE.Group(); net.position.set(.2, .33, -.55); core.add(net); parts.net = net;
  add(net, new RoundedBoxGeometry(.4, .06, .3, 3, .012), met, 0, .03, 0); add(net, new THREE.BoxGeometry(.22, .03, .22), chip, .42, .02, .06);
  for (let i = 0; i < 26; i++) { const a = i * 2.399, r = .2 + .16 * (i % 5); add(core, new THREE.BoxGeometry(.05, .025, .028), i % 3 ? chip : wht, Math.cos(a) * r, .335, Math.sin(a) * r).rotation.y = a; }
  // connettori, condensatori, batteria tampone
  add(core, new THREE.BoxGeometry(.24, .2, .24), mats.steel, .72, .42, -.5).rotation.y = .6; add(core, new THREE.BoxGeometry(.18, .012, .15), chip, .72, .526, -.5).rotation.y = .6;
  add(core, new THREE.CylinderGeometry(.13, .13, .05, 40), mats.steel, -.02, .35, -.86);
  [[-.86, .02], [-.86, -.16], [.0, .3], [-.02, .5]].forEach(([x, z]) => { add(core, new THREE.CylinderGeometry(.052, .052, .15, 28), chip, x, .4, z); add(core, new THREE.CylinderGeometry(.044, .044, .006, 28), mats.steel, x, .477, z); });
  for (let i = 0; i < 9; i++) add(core, new THREE.BoxGeometry(.018, .1, .018), gold, -.12 + i * .045, .37, -.22);
  add(core, new THREE.BoxGeometry(.44, .05, .07), chip, .06, .345, -.22);
  // ventola
  const fan = part('fan'); fan.position.y = 1.42;
  add(fan, new THREE.TorusGeometry(.44, .035, 16, 64), mats.dark).rotation.x = Math.PI / 2;
  const rotor = new THREE.Group(); fan.add(rotor); parts.rotor = rotor;
  add(rotor, new THREE.CylinderGeometry(.13, .13, .09, 32), mats.dark);
  for (let i = 0; i < 7; i++) { const h = new THREE.Group(); h.rotation.y = i * Math.PI * 2 / 7; rotor.add(h); add(h, new THREE.BoxGeometry(.29, .012, .16), mats.dark, .265, 0, 0).rotation.x = .5; }
  for (let i = 0; i < 3; i++) { const h = new THREE.Group(); h.rotation.y = i * 2.094; fan.add(h); add(h, new THREE.BoxGeometry(.34, .02, .04), mats.dark, .27, -.05, 0); }

  Object.values(parts).forEach(p => { p.userData.home = p.position.clone(); });
  root.position.y = -1.5;
  const holder = new THREE.Group(); holder.rotation.order = 'ZXY'; holder.add(root);
  return { holder, root, parts, mats };
}

// e = 0 montato, 1 esploso lungo l'asse
export const SPREAD = { top: 9.3, mid: 7.3, low: 5.9, fan: 5.1, probe: 3.1, dome: 1.1, core: -2.6, base: -4.9 };
export function explode(parts, e) { for (const k in SPREAD) parts[k].position.y = parts[k].userData.home.y + SPREAD[k] * e; }
