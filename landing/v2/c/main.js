import './style.css';
import * as THREE from 'three';
import { createProduct, studioEnv, explode } from '../core/product.js';
import { createTrack, col } from '../core/track.js';
import { adapt } from '../core/adapt.js';
import { steps, compile, warmUp } from '../core/warm.js';
import { $, $$, GAS, LIVREE, setup, loop, still, mobile } from '../core/ui.js';
import { createConfig } from './config.js';
import labelUrl from '../assets/label-c.webp';
import fallback from '../assets/outdoor2.webp';
import dipinta from '../assets/dipinta.webp';

$('.num').dataset.wall = 'ink';
$('.gas').innerHTML = GAS.map(g => `<li><b>${g.n}</b><p>${g.t}<small>${g.s}${g.r ? ', ' + g.r : ''}</small></p></li>`).join('');
$('#livree').insertAdjacentHTML('beforeend', LIVREE.slice(1).map((l, i) => `<div class="lv ${i % 2 ? 'rt' : ''}" id="lv${i + 1}" data-tone="${i > 1 ? 'dark' : 'light'}"><p data-wall>${l.n}</p></div>`).join('') + `<figure><img src="${dipinta}" width="725" height="908" loading="lazy" alt="Stazione AirQino con lo skyline di Firenze dipinto sulla cupola e le lamelle rossa, bianca e verde"><figcaption>Esiste già: l’edizione dipinta sui tetti di Firenze.</figcaption></figure>`);

const PARTS = [['top', 'Cappello', 'Chiude la testa e la ripara da pioggia e sole.', .24], ['mid', 'Lamella', 'Tre anelli sovrapposti, con una rete fine all’interno.', .2], ['fan', 'Ventola', 'Rinnova il campione davanti ai sensori.', 0], ['probe', 'Sonda esterna', 'Un punto di misura fuori dalla scocca.', .7], ['dome', 'Scocca', 'Venti centimetri di diametro, 980 grammi in tutto. Protezione IP55.', .1], ['core', 'Scheda sensori', 'Lettura ottica per le polveri, semiconduttori per i gas, infrarosso per la CO₂.', .3], ['base', 'Base', 'Per un palo, un tetto o un muretto. Rete elettrica o pannello solare.', 0]];
$('#smontata ol').innerHTML = PARTS.map(p => `<li>${p[1]}. ${p[2]}</li>`).join('');
$('#tags').innerHTML = PARTS.map(p => `<div class="${p[0]}"><h3>${p[1]}</h3><p>${p[2]}</p></div>`).join(''); const tags = $$('#tags div'), inside = $('#smontata .note');

/* La giornata. sx,sy: direzione del sole; k: intensità; w: muro; l: luce; a: luce diffusa.
   x,y: posizione (mezzi schermi); s: scala; ry cresce sempre, dall'alba alla notte. */
const T = (wall, sun, k, amb, A) => ({ ...col('w', wall), ...col('l', sun), k, a: amb, ...col('d', A) });
const alba = T('#c9b4ab', '#ffdcc2', 3.1, .84, '#dfe0ec'), mattina = T('#bfc4c1', '#fff0da', 3.3, .7, '#dfe8f2'), giorno = T('#9fb3c2', '#fff8ec', 3.1, .7, '#e4edf6'),
  pome = T('#cfbea3', '#ffe6be', 3.4, .74, '#e6e3dd'), tramonto = T('#c08a72', '#ffc79c', 3.4, .84, '#d9c3c6'), sera = T('#6a4f60', '#ffb59a', 2.9, .52, '#a7a3cc'), notte = T('#232848', '#b9ccff', 1.7, .34, '#6f82bd');
const LV = l => ({ ...col('c0', l.r[0]), ...col('c1', l.r[1]), ...col('c2', l.r[2]), ...col('cd', l.dome) });
const Q = Math.PI / 2;
/* yw: imbardata nello spazio; ax: punto dell'asse al centro; e: apertura; back: distanza in più dal muro */
const D = { x: 0, y: -.56, s: 1.62, ry: -.5, rx: .06, rz: 0, yw: 0, ax: 0, e: 0, back: 0, sx: -1, sy: .55, gx: 0, ...alba, ...LV(LIVREE[0]) };
const track = createTrack([
  ['#inizio', 0, {}, { x: .06, y: .2, s: .58 }],
  ['#citta .say:nth-child(1)', .5, { x: .44, y: -.1, s: 1.3, ry: .5, rx: .1, rz: -.05, sx: -.86, sy: .7, gx: -.6, ...mattina }, { x: .1, y: .3, s: .82 }],
  ['#citta .say:nth-child(2)', .5, { x: -.44, y: .02, s: 1.42, ry: 1.75, rx: .16, rz: .06, sx: -.66, sy: .84, gx: .2 }, { x: -.1, y: .3, s: .84 }],
  ['#citta .say:nth-child(3)', .5, { x: .42, y: -.06, s: 1.5, ry: 3.0, rx: .05, rz: -.03, sx: -.5, sy: .95, gx: .5, ...giorno }, { x: .1, y: .34, s: .8 }],
  ['#smontata', .055, { x: .6, y: -.08, s: 1.2, ry: 4.7, rx: .12, rz: -.42, yw: 0, ax: .1, back: .1, sx: -.5, sy: .8, gx: .2 }, { x: 0, y: 0, s: .66 }],
  ['#smontata', .24, { x: 0, y: .2, s: 1.18, ry: 6.4, rx: .06, rz: -Q, yw: -.27, ax: 10.0, e: 1, back: .9, sx: -.6, sy: .42, gx: 0 }, { y: .2, s: .62, ax: 10.0 }],
  ['#smontata', .84, { x: 0, y: .2, s: 1.18, ry: 12.6, rx: .06, rz: -Q, yw: -.22, ax: -4.4, e: 1, back: .9, sx: .5, sy: .26, ...pome }, { y: .2, s: .62, ax: -5.0 }],
  ['#misura h2', .5, { x: .6, y: .06, s: 1.2, ry: 15.18, rx: .1, rz: .05, yw: 0, ax: 0, e: 0, back: 0, sx: .4, sy: .76, gx: 0 }, { x: 0, y: .52, s: .7, ax: 0 }],
  ['.gas', .5, { x: .7, y: -.04, s: 1.26, ry: 16.88, rx: .2, rz: -.04, sx: .56, sy: .62, gx: -.4 }, { x: .3, y: .36, s: .8 }],
  ['.gas', 1, { x: .66, y: .04, s: 1.24, ry: 17.88, rx: .06, rz: .03, sx: .66, sy: .54 }, { x: .1, y: .3, s: .84 }],
  ['.lv.first', .5, { x: .36, y: -.02, s: 1.36, ry: 18.78, rx: .1, rz: -.03, sx: .72, sy: .5, gx: .2, ...tramonto }, { x: 0, y: .25, s: .95 }],
  ['#lv1', .43, { x: .56, y: -.08, s: 1.4, ry: 19.68, rx: .14, rz: .03, sx: .76, sy: .46, ...LV(LIVREE[1]) }, { x: .1, y: .16, s: .84 }],
  ['#lv2', .43, { x: -.5, y: -.04, s: 1.5, ry: 20.78, rx: .06, rz: -.04, sx: .8, sy: .42, gx: -.2, ...LV(LIVREE[2]) }, { x: -.1, y: .18, s: .86 }],
  ['#lv3', .43, { x: .48, y: -.08, s: 1.46, ry: 21.88, rx: .16, rz: .04, sx: .85, sy: .38, ...sera, ...LV(LIVREE[3]) }, { x: .1, y: .16, s: .84 }],
  ['#lv4', .43, { x: -.5, y: -.06, s: 1.44, ry: 22.98, rx: .08, rz: -.02, sx: .9, sy: .36, ...LV(LIVREE[4]) }, { x: -.1, y: .18, s: .86 }],
  ['#notte .say', .5, { x: .44, y: -.05, s: 1.6, ry: 24.48, rx: .04, rz: .03, sx: .3, sy: .9, gx: .3, ...notte, ...LV(LIVREE[0]) }, { x: 0, y: .3, s: .95 }],
  ['#film', 0, { x: .3, y: .02, s: 1.8, ry: 25.68, rx: .1, sx: -.2, sy: .9 }, { x: 0, y: .1, s: 1 }],
  ['#fiducia', .16, { x: .5, y: -.12, s: 1.5, ry: 27.48, rx: .12, rz: -.04, sx: -.9, sy: .62, gx: -.4, ...mattina }, { x: 0, y: .84, s: .5 }],
  ['#fiducia', .5, { x: -.46, y: -.05, s: 1.6, ry: 29.18, rx: .22, rz: .04, sx: -.7, sy: .8 }, { x: -.1, y: .3, s: .84 }],
  ['#fiducia', .95, { x: -.4, y: .1, s: 1.5, ry: 30.88, rx: .04, rz: -.03, sx: -.5, sy: .9 }, { x: 0, y: .3, s: .84 }],
  ['#contatto', .1, { x: .0, y: -.3, s: 1.02, ry: 56.28, rx: .1, rz: 0, sx: -1, sy: .5, gx: 0, ...alba }, { x: 0, y: .5, s: .7 }],
  ['#contatto', .9, { x: .02, y: -.24, s: 1.06, ry: 57.88, rx: .06 }, { x: 0, y: 1.7, s: .8 }],
], D);
const { lenis, muro } = setup({ pinned: true }), cfg = createConfig({ lenis });

/* Ombra di una persiana sul muro: la luce del sole passa da qui */
function gobo() {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); x.fillStyle = '#6f6a68'; x.fillRect(0, 0, 1024, 1024); x.filter = 'blur(9px)'; x.fillStyle = '#fff';
  x.translate(512, 512); x.rotate(-.16);
  for (const [l, w] of [[-820, 300], [-470, 320], [-90, 660], [630, 300]]) for (let y = -900; y < 900; y += l === -90 ? 1800 : 74) x.fillRect(l, y, w, l === -90 ? 1800 : 45);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function plaster() { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, 512, 512); let a = 3; const r = () => (a = (a * 16807) % 2147483647) / 2147483647; x.filter = 'blur(2px)'; for (let i = 0; i < 2600; i++) { x.fillStyle = r() > .5 ? '#8e8e8e55' : '#70707055'; x.beginPath(); x.ellipse(r() * 512, r() * 512, 2 + r() * 14, 1 + r() * 4, r() * 3, 0, 7); x.fill(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.repeat.set(7, 5); return t; }

const img = new Image(); img.src = labelUrl; const cv = $('#stage');
const nogl = () => { document.documentElement.classList.add('nogl'); const i = new Image(); i.src = fallback; i.alt = ''; i.id = 'stage'; i.style.cssText = 'object-fit:contain;padding:14vh 0;height:100vh;padding-left:38vw'; cv.replaceWith(i); };
const boot = async () => {
  await Promise.all([img.decode().catch(() => { }), document.fonts.load('600 100px "Schibsted Grotesk Variable"', 'AirQino')]);
  const light = matchMedia('(pointer:coarse)').matches;
  let r; try { r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch { nogl(); return; }
  r.toneMapping = THREE.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(); scene.environment = studioEnv(r);
  const cam = new THREE.PerspectiveCamera(26, 1, 1, 60); cam.position.z = 12; const TAN = Math.tan(THREE.MathUtils.degToRad(13)), VH = 24 * TAN;
  const p = createProduct({ labelImg: img }); const rig = new THREE.Group(); rig.add(p.holder); scene.add(rig);
  const sun = new THREE.SpotLight(0xffffff, 1, 0, .36, .1, 0); sun.castShadow = true; sun.shadow.mapSize.set(light ? 2048 : 4096, light ? 2048 : 4096); sun.shadow.radius = 5; sun.shadow.bias = -.0004; sun.shadow.normalBias = .045; sun.shadow.camera.near = 12; sun.shadow.camera.far = 46; sun.map = gobo(); scene.add(sun, sun.target);
  const amb = new THREE.HemisphereLight(0xffffff, 0xb79f8c, 1); scene.add(amb);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, bumpMap: plaster(), bumpScale: 1.4, envMapIntensity: 0 })); wall.receiveShadow = true; scene.add(wall);

  /* Scritte sul muro: seguono al pixel l'elemento di pagina e ricevono l'ombra della stazione */
  const words = $$('[data-wall]').map(el => ({ el })); let W, H, dpr, zw = -2.4;
  const build = () => words.forEach(w => {
    const cs = getComputedStyle(w.el), fs = parseFloat(cs.fontSize), q = Math.min(2, dpr), c = document.createElement('canvas'), g = c.getContext('2d'), f = `600 ${fs * q}px "Schibsted Grotesk Variable"`; g.font = f; g.letterSpacing = -.055 * fs * q + 'px';
    const tw = g.measureText(w.el.textContent).width; c.width = Math.ceil(tw + fs * q * .16); c.height = Math.ceil(fs * q * 1.3); g.font = f; g.letterSpacing = -.055 * fs * q + 'px'; g.fillStyle = w.el.dataset.wall === 'ink' ? '#1c1f33' : '#fff'; g.textBaseline = 'middle'; g.fillText(w.el.textContent, fs * q * .08, c.height / 2);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; w.m?.material.map.dispose();
    w.m ??= scene.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ transparent: true, roughness: 1, envMapIntensity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }))).children.at(-1); w.m.material.map = t; w.m.receiveShadow = true; w.m.renderOrder = 1; w.w = c.width / q; w.h = c.height / q;
    const R = document.createRange(); R.selectNodeContents(w.el); const b = R.getBoundingClientRect(); w.cx = b.left + b.width / 2; w.cy = b.top + scrollY + b.height / 2;
  });
  let flows = [], hid = false;
  let base = 1, was = ''; const ratio = f => r.setPixelRatio(dpr = base * f);
  const size = () => {
    /* la barra del browser che si nasconde sul telefono cambia solo l'altezza della finestra: lì non si ricostruisce nulla */
    const now = [innerWidth, light ? cv.clientHeight : innerHeight, $('main').offsetHeight, devicePixelRatio, fonts].join(); if (now === was) return; was = now;
    W = innerWidth; H = cv.clientHeight; const cap = light ? 1.75 : 2; dpr = base = Math.min(devicePixelRatio || 1, cap, Math.sqrt((light ? 2.2e6 : 5e6) / (W * H))); tune = adapt(ratio); r.setPixelRatio(dpr); r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); track.measure(mobile()); build(); flows = $$('.flow').map(e => { const b = e.getBoundingClientRect(); return [b.top + scrollY, b.bottom + scrollY]; }); L?.wake(); }; size.again = () => { was = ''; size(); };
  const C = (c, S, k) => c.setRGB(S[k + 'R'], S[k + 'G'], S[k + 'B']); let L, tune, fonts = 0; const v = new THREE.Vector3();
  const draw = (S, t, { px, py, x, dt }) => {
    const su = cfg.pre?.(S, dt, W, H);
    const hh = VH / 2, hw = hh * cam.aspect, fit = mobile() ? 1 : Math.min(1, W / H / 1.62);
    rig.position.set(S.x * hw, S.y * hh, 0); rig.scale.setScalar(S.s * fit); p.holder.rotation.set(S.rx + py * .08, S.ry + px * .22 * (1 - S.e), S.rz); rig.rotation.y = S.yw + px * .12 * S.e;
    explode(p.parts, S.e); p.root.position.y = -1.5 - S.ax; const open = S.e > .004; p.parts.core.visible = p.parts.fan.visible = open; p.parts.rotor.rotation.y = still ? 0 : t * 4;
    zw = -1.55 * S.s * fit - .35 - S.back * fit; /* aperta e di traverso, la stazione occupa più profondità: il muro arretra quanto serve, a ogni larghezza */ { const a = Math.abs(rig.rotation.y) + Math.abs(S.rx), g = 1.52 * S.s * fit, need = (Math.tan(a) * (hw + g * Math.sin(a)) + g * Math.cos(a)) / (1 - hw * Math.tan(a) / 12) + .22; zw += (Math.min(zw, -need) - zw) * Math.min(1, S.e * 3.2); } wall.position.z = zw; const vivo = su && cfg.post(S, dt, { W, H, zw, fit }), via = su ? 1 - cfg.e : 1;
    const dir = new THREE.Vector3(S.sx, S.sy, 1.15).normalize(); sun.target.position.set(rig.position.x + S.gx, rig.position.y, 0); sun.position.copy(sun.target.position).addScaledVector(dir, 30); C(sun.color, S, 'l'); sun.intensity = S.k; sun.target.updateMatrixWorld();
    C(amb.color, S, 'd'); amb.intensity = S.a * 1.25; scene.environmentIntensity = S.a * .72; scene.environmentRotation.y = S.ry * .16; C(wall.material.color, S, 'w'); if (!su) muro((.2126 * S.wR + .7152 * S.wG + .0722 * S.wB) * S.k);
    C(p.mats.top.color, S, 'c0'); C(p.mats.mid.color, S, 'c1'); C(p.mats.low.color, S, 'c2'); C(p.mats.dome.color, S, 'cd'); p.mats.probe.color.copy(p.mats.dome.color);
    const u = 2 * (12 - zw) * TAN / H; for (const w of words) { const cy = w.cy - x; w.m.visible = via > .01 && cy > -w.h && cy < H + w.h; w.m.material.opacity = via; if (w.m.visible) { w.m.position.set((w.cx - W / 2) * u, (H / 2 - cy) * u, zw + .012); w.m.scale.set(w.w * u, w.h * u, 1); } }
    if (!window.__snap && !coda) tune(dt); if (coda) { if (coda.next().done) { coda = null; finita(); } L.wake(); } r.render(scene, cam);
    inside.style.opacity = Math.max(0, Math.min(1, S.e * 3 - .5)); const m = mobile(); PARTS.forEach((P, i) => {
      const el = tags[i]; if (S.e < .7) { if (el.style.opacity !== '0') el.style.opacity = 0; return; }
      v.set(0, P[3], 0); p.parts[P[0]].localToWorld(v); v.project(cam); const f = Math.abs(v.x);
      el.style.opacity = Math.max(0, Math.min(1, (.92 - f) * (m ? 3 : 4), ((m ? .4 : .7) - v.x) * (m ? 8 : 5))) * Math.min(1, (S.e - .7) * 4); el.style.transform = `translate3d(${(v.x * .5 + .5) * W}px,${H * (m ? .66 : .735)}px,0)`;
    });
    return open && !cfg.on || vivo;
  };
  /* Il riscaldamento disegna un solo pixel: va fatto nello stesso fotogramma del disegno vero, subito prima, altrimenti la tela resta vuota */
  let coda = null, finita; const scalda = async pezzi => { await compile(r, scene, cam); await new Promise(f => { finita = f; coda = warmUp(r, scene, cam, pezzi); L.wake(); }); };
  /* prima solo ciò che si vede in apertura; scheda e ventola, chiuse nella scocca, subito dopo */
  const hidden = [p.parts.core, p.parts.fan]; hidden.forEach(o => o.removeFromParent());
  size(); await steps(r, scene, cam);
  L = loop({ lenis, track, draw, cover: x => { if (cfg.busy) return false; const c = flows.some(([a, b]) => x > a + 2 && x + H < b - 2); if (c !== hid) { hid = c; $('#tags').style.visibility = c ? 'hidden' : 'visible'; } return c; } });
  addEventListener('resize', size); new ResizeObserver(size).observe($('main')); document.fonts.ready.then(() => { fonts = 1; size(); });
  window.__api = { track, scene, r, cam, p, cfg }; cfg.attach({ p, scalda, rig, scene, sun, cam, TAN, persiana: sun.map, wake: L.wake }); const root = document.documentElement;
  /* il 3D copre l'apertura solo quando ha già disegnato */
  const live = () => { root.classList.add('live'); setTimeout(() => root.classList.add('via'), 900); }; requestAnimationFrame(() => requestAnimationFrame(live));
  hidden.forEach(o => { o.visible = false; p.root.add(o); }); await scalda(hidden); window.ready = true;
  /* se il sistema toglie la scheda grafica alla pagina, si vede il muro finché non torna */
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); root.classList.remove('live', 'via'); }); cv.addEventListener('webglcontextrestored', () => { scene.environment = studioEnv(r); sun.shadow.map?.dispose(); sun.shadow.map = null; size.again(); L.wake(); setTimeout(live, 120); });
};
boot();
