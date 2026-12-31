import * as THREE from 'three';
import Lenis from 'lenis';
import { adapt } from './adapt.js';
import { steps } from './warm.js';
import { createProduct, studioEnv, explode } from './product.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement;
root.classList.add('js');
const cl = v => Math.max(0, Math.min(1, v)), ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t;
const lenis = still ? null : new Lenis({ lerp: .09 }); window.__lenis = lenis;

/* titolo parola per parola */
{ const h = $('#headline'); let i = 0; [...h.childNodes].forEach(n => { if (n.nodeType === 3) { const f = document.createDocumentFragment(); n.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) return f.append(' '); const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i++); s.textContent = w; f.append(s); }); n.replaceWith(f); } else { n.classList.add('w'); n.style.setProperty('--i', i++); } }); }

/* ancore, testata, comparsa */
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const t = document.getElementById(a.hash.slice(1)); if (!t) return; e.preventDefault(); lenis ? lenis.scrollTo(t, { duration: 1.5, offset: t.id === 'app' || t.id === 'inizio' ? 0 : 60 }) : t.scrollIntoView(); t.tabIndex = -1; t.focus({ preventScroll: true }); });
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }); $$('.rv').forEach(e => io.observe(e));
const vid = $('.frame video'); new IntersectionObserver(([e]) => { if (still) return; e.isIntersecting ? vid.play().catch(() => { }) : vid.pause(); }, { threshold: .1 }).observe(vid);

/* video di presentazione: si scarica solo quando lo si avvia */
$$('.film').forEach(x => { const v = $('video', x), b = $('button', x); b.onclick = () => { v.controls = true; v.parentNode.classList.add('on'); v.play().catch(() => { }); v.focus({ preventScroll: true }); }; v.onended = () => { v.controls = false; v.parentNode.classList.remove('on'); v.load(); }; new IntersectionObserver(([e]) => { if (!e.isIntersecting && !v.paused) v.pause(); }).observe(v); $$('[data-open]').forEach(x => x.addEventListener('click', () => v.pause())); });

{ const s = $('#strip'); if (still || innerWidth < 997) s.tabIndex = 0; }
/* pagine della dashboard */
{ const t = $$('.tabs button'), im = $$('.shots img'); const pick = (i, f) => { t.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; im[k].classList.toggle('on', k === i); im[k].setAttribute('aria-hidden', k !== i); }); $('#dp').setAttribute('aria-labelledby', 't' + i); f && t[i].focus(); };
  t.forEach((b, i) => { b.onclick = () => pick(i); b.onkeydown = e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pick((i + d + t.length) % t.length, true); } }; }); pick(0); }

/* iOS o Android: cambia le schermate e il prototipo che si apre */
let os = ''; { const im = $$('#strip img'); im.forEach(i => i.dataset.ios = i.getAttribute('src')); $$('[data-os]').forEach(b => b.onclick = () => { os = b.dataset.os; im.forEach(i => i.src = os === 'android' ? i.dataset.and : i.dataset.ios); $$('[data-os]').forEach(x => x.setAttribute('aria-pressed', x === b)); }); }

/* visore: i prodotti veri, a schermo intero */
const vw = $('#viewer'), vb = $('#vbody'), names = { landing: 'Landing AirQino', dashboard: 'Dashboard AirQino', app: 'Applicazione AirQino' }, label = { landing: 'Landing', dashboard: 'Dashboard', app: 'Applicazione' }, blobs = {}; let back;
const url = p => { const s = document.getElementById('p-' + p); if (!s) return (document.getElementById('p-landing') ? 'https://andreagalanti91.github.io/airqino/' : '') + p + '/index.html'; return blobs[p] ??= URL.createObjectURL(new Blob([JSON.parse(s.textContent)], { type: 'text/html' })); };
const nome = p => $(`[data-p=${p}]`).textContent;
const show = (p, hash = '') => { $$('[data-g]').forEach(g => g.hidden = !$(`[data-p=${p}]`, g)); const f = document.createElement('iframe'); f.title = names[p] || 'Concept AirQino ' + nome(p); f.allow = 'fullscreen'; f.src = url(p) + (p === 'app' && os && !document.getElementById('p-app') ? '?os=' + os : '') + hash;
  /* finché la pagina si apre si vede già di quale progetto si tratta */
  const w = document.createElement('div'), im = new Image(), t = document.createElement('span'); w.className = 'wait'; w.setAttribute('role', 'status'); im.alt = ''; im.src = $(`[data-open=${p}] img`).src; t.textContent = label[p] || 'AirQino ' + nome(p); w.append(im, t); f.onload = () => w.classList.add('off'); vb.replaceChildren(f, w); $$('[data-p]').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === p)); };
/* la pagina si scarica appena il puntatore si avvicina al pulsante */
const pre = {}; $$('[data-open]').forEach(b => ['pointerenter', 'focus', 'touchstart'].forEach(ev => b.addEventListener(ev, () => { const p = b.dataset.open; if (pre[p] || document.getElementById('p-' + p)) return; pre[p] = 1; const l = document.createElement('link'); l.rel = 'prefetch'; l.href = url(p); document.head.append(l); }, { passive: true })));
$$('[data-open]').forEach(b => b.onclick = () => { back = b; lenis?.stop(); root.style.overflow = 'hidden'; vw.showModal(); show(b.dataset.open, b.dataset.hash); });
$$('[data-p]').forEach(b => b.onclick = () => show(b.dataset.p));
$$('[data-w]').forEach(b => b.onclick = () => { vb.classList.toggle('phone', b.dataset.w === 'phone'); $$('[data-w]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
$('#vclose').onclick = () => vw.close(); vw.addEventListener('close', () => { vb.replaceChildren(); root.style.overflow = ''; lenis?.start(); back?.focus({ preventScroll: true }); });

/* mockup ingranditi, con frecce e tasti */
{ const d = $('#lb'), i = $('#lb-i'), t = $('#lb-t'), m = $$('.mk'); let k = 0; const go = n => { k = (n + m.length) % m.length; const s = m[k].firstElementChild; i.src = s.src; i.alt = s.alt; t.textContent = `${s.alt} (${k + 1} di ${m.length})`; };
  m.forEach((b, n) => b.onclick = () => { go(n); lenis?.stop(); root.style.overflow = 'hidden'; d.showModal(); }); $('#lb-p').onclick = () => go(k - 1); $('#lb-n').onclick = () => go(k + 1); $('#lb-x').onclick = () => d.close();
  d.onclick = e => { if (e.target === d || e.target === i) d.close(); }; d.onkeydown = e => { if (e.key === 'ArrowRight') go(k + 1); if (e.key === 'ArrowLeft') go(k - 1); }; d.addEventListener('close', () => { root.style.overflow = ''; lenis?.start(); m[k].focus({ preventScroll: true }); }); }

/* onde Ultraviolet, dal sito di Andrea */
const waves = (() => {
  const cv = $('#waves'), gl = cv.getContext('webgl', { antialias: false, alpha: false }); if (!gl) return null;
  const fs = `precision highp float;uniform vec2 R;uniform float T;vec3 BG=vec3(11.)/255.;vec3 DEEP=vec3(36.,24.,110.)/255.;vec3 UV=vec3(165.,151.,255.)/255.;vec3 HI=vec3(240.,236.,255.)/255.;
float band(float d,float r,float w){float x=(d-r)/w;return exp(-x*x);}
void main(){vec2 q=gl_FragCoord.xy/R;float a=R.x/R.y;vec2 p=vec2(q.x*a,q.y);float mob=step(a,1.);float t=T*.55;
vec2 c=vec2(a*mix(1.12,.75,mob)+.16*sin(t*.35),mix(-.3,-.34,mob)+.1*sin(t*.27+1.));vec2 v=p-c;float ang=atan(v.y,v.x);float d=length(v);
float wob=.07*sin(ang*2.5+t*1.2)+.035*sin(ang*5.-t)+.015*sin(ang*9.+t*1.8);float d1=d+wob;float d2=d+wob*1.6+.02*sin(ang*3.5+t*1.4);float d3=d-wob*.9+.018*sin(ang*4.-t*1.2);
float r1=mix(1.5,1.12,mob)+.08*sin(t*.7);float r2=mix(1.78,1.32,mob)+.09*sin(t*.55+1.7);float r3=mix(1.24,.95,mob)+.08*sin(t*.65+3.1);float k=mix(1.,.55,mob);
float I=band(d1,r1,.06*k)*.95+band(d2,r2,.1*k)*.55+band(d3,r3,.14*k)*.4;I+=band(d1,r1,.34*k)*.24+band(d2,r2,.46*k)*.14;I*=mix(1.,.6,mob);I*=.72+.28*sin(ang*7.-t*1.6)*sin(ang*3.+t*.9)+.12;
float m=smoothstep(.56,.78,q.y)*smoothstep(.98,.8,q.y)*.74*smoothstep(.05,.5,q.x);m=mix(m,smoothstep(.72,.84,q.y)*smoothstep(1.,.9,q.y),mob);I*=m;
vec3 col=mix(BG,DEEP,smoothstep(0.,.35,I));col=mix(col,UV,smoothstep(.25,.75,I));col=mix(col,HI,smoothstep(.82,1.25,I));col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(col,1.);}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  cv.classList.add('on'); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(pr, 'R'), uT = gl.getUniformLocation(pr, 'T');
  /* sono sfumature morbide: un pixel per punto basta, anche sugli schermi retina */
  return t => { const d = Math.min(devicePixelRatio || 1, 1), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); } gl.uniform2f(uR, w, h); gl.uniform1f(uT, 6 + t); gl.drawArrays(gl.TRIANGLES, 0, 3); };
})();

/* la stazione 3D */
/* si prepara a pagina caricata e ferma, prima che serva: niente scatto al primo scorrimento */
let st = null; const idle = window.requestIdleCallback || (f => setTimeout(f, 300)), onLoad = f => document.readyState === 'complete' ? f() : addEventListener('load', f, { once: true });
onLoad(() => idle(async () => {
  const cv = $('#gl'), img = new Image(); img.src = LABEL; await img.decode().catch(() => { });
  let r; try { r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { cv.hidden = true; $('#still').hidden = false; dirty = 2; return; }
  r.toneMapping = THREE.NeutralToneMapping; r.shadowMap.enabled = true;
  const scene = new THREE.Scene(); scene.environment = studioEnv(r); scene.environmentIntensity = .34; const cam = new THREE.PerspectiveCamera(26, 1, .3, 90); cam.position.z = 12;
  const p = createProduct({ labelImg: img }), rig = new THREE.Group(); rig.add(p.holder); scene.add(rig);
  const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(-4, 7, 6.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.normalBias = .03; key.shadow.bias = -.0005; Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 26 }); scene.add(key);
  const uvL = new THREE.DirectionalLight(0x8574ff, 7); uvL.position.set(6, 1.5, -3.5); const uvR = new THREE.DirectionalLight(0x6a55ff, 4); uvR.position.set(-6, -1, -3); const up = new THREE.DirectionalLight(0x7a68ff, 2.2); up.position.set(0, -6, 3); scene.add(uvL, uvR, up);
  const VH = 24 * Math.tan(13 * Math.PI / 180);
  let was = '', tune = () => { };
  const s3 = { size() { const W = cv.clientWidth, H = cv.clientHeight, now = [W, H, devicePixelRatio].join(); if (now === was) return; was = now; const d = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4.5e6 / (W * H))); tune = adapt(f => r.setPixelRatio(d * f)); r.setPixelRatio(d); r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); },
    draw(q, m, dt) { tune(dt); const e = .085 * ss(.16, .36, q) * (1 - ss(.5, .74, q)); explode(p.parts, e); p.parts.core.visible = p.parts.fan.visible = e > .003;
      const s = (m ? .62 : 1) * mix(1.12, .74, ss(.12, .7, q)) * Math.min(1, cam.aspect * (m ? 2.1 : .8)); rig.scale.setScalar(s); rig.position.y = VH * mix(-.5, m ? -.05 : -.235, ss(-.1, .2, q)); rig.position.y = mix(rig.position.y, VH * (m ? -.06 : -.225), ss(.2, .7, q));
      p.holder.rotation.set(.1, -.9 + q * 5.6, 0); r.render(scene, cam); } };
  s3.size(); await steps(r, scene, cam); s3.draw(.45, innerWidth < 997, 0); st = s3; dirty = 2;
}, { timeout: 1500 }));

/* un solo ciclo, tutto legato allo scorrimento */
const stage = $('#stage'), pin = $('.pin'), S = { l: $('.s-land'), d: $('.s-dash'), a: $('.s-app') }, head = $('#top-bar'), frame = $('.grow'), appx = $('#app'), ul = $('#strip ul'), links = $$('.nav a').map(a => [a, document.getElementById(a.hash.slice(1))]);
let dirty = 2, ly = -1, t0 = performance.now();
const put = (e, o, x, y, ry, s) => { e.style.opacity = o; e.style.transform = `translate(-50%,-50%) translate3d(${x},${y},0) rotateY(${ry}deg) scale(${s})`; };
addEventListener('resize', () => { st?.size(); dirty = 2; }); addEventListener('load', () => dirty = 2);
let lt = 0;
function tick(now) {
  requestAnimationFrame(tick); const dt = (now - lt) / 1000; lt = now; lenis?.raf(now); if (document.hidden || vw.open) return; const y = scrollY, H = innerHeight, m = innerWidth < 997;
  if (y < H && waves && (!still || dirty)) waves((now - t0) / 1000 * (still ? 0 : 1));
  if (y === ly && !dirty) return; ly = y; dirty = Math.max(0, dirty - 1);
  head.classList.toggle('g', y > 40); let cur = null; links.forEach(([a, s]) => { if (s.getBoundingClientRect().top < H * .5) cur = a; }); links.forEach(([a]) => a === cur ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  const b = stage.getBoundingClientRect();
  if (b.bottom > 0 && b.top < H) { const q = still ? 1 : -b.top / (b.height - H); pin.style.setProperty('--go', ss(-.25, .3, q)); pin.style.setProperty('--t2', ss(.22, .38, q));
    const o = ss(.26, .34, q), a = ss(.26, .72, q), c = ss(.34, .8, q), W = innerWidth, sw = Math.min(m ? W * .66 : W * .43, m ? 1e9 : H * .72);
    if (m) { put(S.l, o, mix(0, -W * .15, a) + 'px', mix(0, H * .1, a) + 'px', mix(0, 14, a), mix(.3, .92, a)); put(S.d, o, mix(0, W * .17, a) + 'px', mix(0, H * .22, a) + 'px', mix(0, -14, a), mix(.3, .92, a)); put(S.a, ss(.34, .42, q), mix(0, -W * .27, c) + 'px', mix(0, H * .19, c) + 'px', 0, mix(.3, 1, c)); }
    else { const dx = Math.min(W * .262, sw * .68); put(S.l, o, mix(0, -dx, a) + 'px', mix(40, 0, a) + 'px', mix(0, 24, a), mix(.3, .92, a)); put(S.d, o, mix(0, dx, a) + 'px', mix(40, 0, a) + 'px', mix(0, -24, a), mix(.3, .92, a)); put(S.a, ss(.36, .44, q), mix(0, Math.min(W * .17, H * .3), c) + 'px', mix(30, H * .1, c) + 'px', mix(0, -8, c), mix(.3, 1, c)); }
    st?.draw(q, m, dt); }
  if (!still) { const f = frame.parentNode.getBoundingClientRect(), g = frame.offsetTop - frame.parentNode.offsetTop + f.top; frame.style.transform = `scale(${mix(.86, 1, ss(1, .25, 1 - cl(1 - g / H)))})`;
    if (!m) { const r = appx.getBoundingClientRect(), k = cl(-r.top / (r.height - H)); ul.style.transform = `translate3d(${-k * Math.max(0, ul.scrollWidth - innerWidth)}px,0,0)`; } else ul.style.transform = ''; }
}
requestAnimationFrame(tick); window.__ready = true;
