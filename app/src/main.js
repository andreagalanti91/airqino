import './style.css';
import labelUrl from '../assets/label.webp'; import cittaUrl from '../assets/citta.webp';
import icona from '../assets/icona.webp'; import sOrig from '../assets/s-orig.webp'; import sTri from '../assets/s-tri.webp'; import sCotto from '../assets/s-cotto.webp'; import sLaguna from '../assets/s-laguna.webp'; import sBosco from '../assets/s-bosco.webp';
import { ST, LEV, LIM, POL, KEYS, lev, worst, hour, num, LIV, livOf } from './dati.js';
import { spring, rubber, tracker, still } from './molla.js';
const SP = { orig: sOrig, tri: sTri, cotto: sCotto, laguna: sLaguna, bosco: sBosco };
const root = document.documentElement, $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)], app = $('#app'), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
const os = () => root.dataset.os, scala = () => app.getBoundingClientRect().width / app.offsetWidth || 1, calm = () => still || root.classList.contains('calmo');
const buzz = n => { if (root.classList.contains('vero')) navigator.vibrate?.(n || 6); };
const I = {
  back: '<path d="M15 4.500 7.500 12l7.500 7.500"/>', backA: '<path d="M20 12H4.500m0 0 6.500-6.500M4.500 12l6.500 6.500"/>', share: '<path d="M12 15V3.500m0 0L8 7.500m4-4 4 4M5.500 11.500V19a1.500 1.500 0 0 0 1.500 1.500h10a1.500 1.500 0 0 0 1.500-1.500v-7.500"/>', shareA: '<circle cx="18" cy="5" r="2.500"/><circle cx="6" cy="12" r="2.500"/><circle cx="18" cy="19" r="2.500"/><path d="m8.200 10.800 7.600-4.500M8.200 13.200l7.600 4.500"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', check: '<path d="m5 12.500 4.700 4.700L19.500 7"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>', send: '<path d="M20.500 3.500 10 14M20.500 3.500 14 20.500 10 14l-6.500-4z"/>', cube: '<path d="M12 3 20 7.500v9L12 21l-8-4.500v-9zM12 12l8-4.500M12 12v9M12 12 4 7.500"/>',
  play: '<path d="M8 5.500v13l10.500-6.500z" fill="currentColor"/>', pause: '<path d="M8.500 6v12M15.500 6v12" stroke-width="3"/>', tool: '<path d="M4 6.500h16V20H4zM4 10.500h16M8.500 3.500v5m7-5v5"/>', bt: '<path d="m7 8 10 8-5 4.500v-17L17 8 7 16"/>', go: '<path d="m9.500 5 7 7-7 7"/>', msg: '<path d="M4 5h16v11H10l-4.500 3.500V16H4z"/>', mail: '<path d="M3.500 6h17v12.500h-17zM4 7l8 6 8-6"/>', link: '<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.700-5.700l-1.500 1.500M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.700l1.500-1.500"/>', list: '<path d="M8.500 6.500H20M8.500 12H20M8.500 17.500H20M4 6.500h.01M4 12h.01M4 17.500h.01" stroke-width="2"/>',
  t0: '<path d="M9 4h6l1.300 3.600H7.700zM8 9h8l1 2.800H7zM6.800 13.200h10.400c1.900 1.700 2.900 4 3 6.800H3.800c.1-2.800 1.100-5.100 3-6.800z"/>', t1: '<path d="M12 21.500s-7-6.300-7-11.700a7 7 0 0 1 14 0c0 5.400-7 11.700-7 11.700zm0-9.200a2.600 2.600 0 1 0 0-5.200 2.600 2.600 0 0 0 0 5.200z"/>', t2: '<path d="M12 3a6 6 0 0 0-6 6v5.300L4.300 17.500h15.400L18 14.300V9a6 6 0 0 0-6-6zM9.700 19a2.400 2.400 0 0 0 4.600 0z"/>', t3: '<path d="M4 6a2 2 0 1 1 4 0 2 2 0 0 1-4 0zm6 0a2 2 0 1 1 4 0 2 2 0 0 1-4 0zm6 0a2 2 0 1 1 4 0 2 2 0 0 1-4 0zM4 12a2 2 0 1 1 4 0 2 2 0 0 1-4 0zm6 0a2 2 0 1 1 4 0 2 2 0 0 1-4 0zm6 0a2 2 0 1 1 4 0 2 2 0 0 1-4 0zM4 18a2 2 0 1 1 4 0 2 2 0 0 1-4 0zm6 0a2 2 0 1 1 4 0 2 2 0 0 1-4 0zm6 0a2 2 0 1 1 4 0 2 2 0 0 1-4 0z"/>',
};
const ic = (n, z = 24) => `<svg class="ic${/^t\d/.test(n) ? ' p' : ''}" width="${z}" height="${z}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const due = (a, b, z) => `<span class="di">${ic(a, z)}</span><span class="da">${ic(b, z)}</span>`; // icona iOS e icona Android
const dot = l => `<i class="dot" style="--c:${l < 0 ? '#8fa0c8' : LEV[l].c}"></i>`;
const pol = k => POL.find(p => p[0] === k);

/* ---------- stato ---------- */
const S = { i: 0, tab: 'stazioni', modo: 'casa', q: 0, ora: 23, parte: { aperta: 'scocca', sensori: 'polveri' }, vista: 'fuori' };
const regole = [{ s: 'marconi', k: 'pm25', v: 25, q: 'Sempre', on: true }, { s: 'polo', k: 'pm25', v: 25, q: 'Sempre', on: true }, { s: 'rodari', k: 'pm25', v: 15, q: 'Di giorno', on: true }];
const registro = [{ s: 'polo', k: 'pm25', v: 42, t: 'Ieri alle 20', l: 2 }, { s: 'marconi', k: 'pm25', v: 41, t: 'Ieri alle 19', l: 2 }];
const by = id => ST.find(s => s.id === id), livello = (s, i = 23) => s.h ? worst(s, i)[0] : -1, umore = l => l < 0 ? 'neutro' : LEV[l].k;

/* ---------- storia: il tasto indietro del telefono chiude l'ultimo strato ---------- */
const pila = [], storia = self === top && !!history.pushState; let salta = 0;
const entra = f => { pila.push(f); if (storia) try { history.pushState({ n: pila.length }, ''); } catch { } };
const indietro = () => { if (!pila.length) return; if (storia && history.state?.n) history.back(); else pila.pop()(); };
const chiudiDa = () => { pila.pop(); if (storia && history.state?.n) { salta++; history.back(); } }; // lo strato si è già chiuso con un gesto
addEventListener('popstate', () => { if (salta) { salta--; return; } pila.pop()?.(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && pila.length) { e.preventDefault(); indietro(); } });

/* ---------- pagine delle stazioni ---------- */
const scalaHTML = '<div class="scala" aria-hidden="true">' + LEV.map(l => `<i style="--c:${l.c}"></i>`).join('') + '<u></u></div>';
function pagina(s) {
  const l = livello(s), testa = `<header class="titolo"><h1>${s.nome}</h1><p>${s.tipo}</p></header>`;
  if (!s.h) return `<section class="pag neutro" data-id="${s.id}" aria-label="${s.nome}">${testa}<div class="scorri"><button class="vuoto" aria-label="Apri ${s.nome} in 3D"></button><div class="carte"><div class="pill"><span class="lv">${dot(-1)}<b>Collegata</b></span><span>Un minuto fa</span></div><div class="dire">I primi dati arrivano entro un’ora.</div><p class="testo">Ti avvisiamo quando la stazione comincia a misurare. Intanto puoi scegliere le soglie.</p><button class="cta" data-a="nuovoavviso">Imposta un avviso ${ic('plus', 22)}</button></div></div></section>`;
  const n = s.h, g = (t, v, u) => `<div class="c"><p>${t}</p><b>${num(v)} <small>${u}</small></b></div>`;
  return `<section class="pag ${umore(l)}" data-id="${s.id}" aria-label="${s.nome}">${testa}<div class="scorri">
  <button class="vuoto" aria-label="Apri ${s.nome} in 3D"></button>
  <div class="carte"><div class="pill"><span class="lv">${dot(l)}<b>${LEV[l].n}</b></span><span class="quando">Aggiornata alle 17:00</span></div>
  <div class="tabs" role="group" aria-label="Inquinante">${POL.map(p => `<button data-k="${p[0]}" aria-pressed="false">${dot(lev(p[0], n[p[0]][23]))}<b>${p[1]}</b></button>`).join('')}</div>
  <div class="big"><div><strong></strong><small>µg/m³</small></div><p class="hint"></p>${scalaHTML}</div>
  <div class="plot"><div class="ph"><h2>Ultime 24 ore</h2><p></p></div><div class="bars" role="slider" tabindex="0" aria-label="Ora del giorno" aria-valuemin="0" aria-valuemax="23">${n.pm25.map(() => '<i></i>').join('')}<em><span></span></em></div><div class="ax" aria-hidden="true"><span>18</span><span>0</span><span>6</span><span>12</span><span>Ora</span></div></div>
  <div class="g">${g('Temperatura', n.temp[23], '°C')}${g('Umidità', n.rh[23], '%')}${g('CO<sub>2</sub>', n.co2[23], 'ppm')}${g('VOC', n.voc[23], 'µg/m³')}</div>
  <button class="cta" data-a="${l > 2 ? 'segnala' : 'condividi'}">${l > 2 ? 'Avvisa l’ufficio traffico' + ic('send', 22) : 'Condividi la situazione' + due('share', 'shareA', 22)}</button>
  <button class="riga" data-a="dentro">${ic('cube')}<b>Guarda dentro la stazione</b>${ic('go', 18)}</button>
  <p class="fine">Dati di esempio. Borgo Arno è un comune inventato.</p></div></div></section>`;
}
const pager = $('#pager'); let track, pages = [], punti;
function costruisci() {
  pager.innerHTML = `<div class="nastro">${ST.map(pagina).join('')}</div><div class="punti" aria-hidden="true">${ST.map(() => '<i></i>').join('')}</div><button class="tondo dx" data-a="condividi" aria-label="Condividi">${due('share', 'shareA')}</button><button class="tondo sx" data-a="dentro" aria-label="Apri in 3D">${ic('cube')}</button><button class="passo prec" aria-label="Stazione precedente">${ic('back', 22)}</button><button class="passo succ" aria-label="Stazione successiva">${ic('go', 22)}</button>`;
  track = $('.nastro', pager); pages = $$('.pag', pager); punti = $$('.punti i', pager);
  pages.forEach((p, j) => { aggiorna(j); const sc = $('.scorri', p); sc.addEventListener('scroll', () => j === S.i && scorre(sc.scrollTop), { passive: true }); trascinaMouse(sc); if (ST[j].h) grafico(p, j); });
  mostra(S.i);
}
function aggiorna(j, ora = 23) {
  const s = ST[j], p = pages[j]; if (!s.h) return; const k = s.k || worst(s)[1], v = s.h[k][ora], l = lev(k, v), tot = livello(s, ora), qui = ora === 23;
  p.className = 'pag ' + umore(tot); $('.lv', p).innerHTML = dot(tot) + `<b>${LEV[tot].n}</b>`; $('.quando', p).textContent = qui ? 'Aggiornata alle 17:00' : `Alle ${hour(ora)}:00`;
  $$('.tabs button', p).forEach(b => { b.setAttribute('aria-pressed', b.dataset.k === k); $('.dot', b).style.setProperty('--c', LEV[lev(b.dataset.k, s.h[b.dataset.k][ora])].c); });
  conta($('strong', p), v); const L = LIM[k]; $('.hint', p).textContent = l === 5 ? `Oltre ${L[4]}` : `Fino a ${L[l]} è ${LEV[l].n.toLowerCase()}`;
  const m = [0, ...L, L[4] * 1.3], f = clamp((v - m[l]) / (m[l + 1] - m[l]), 0, 1), sc = $('.scala', p); $('u', sc).style.left = `calc(${(l + f) / 6 * 100}%)`; $$('i', sc).forEach((e, i) => e.classList.toggle('on', i === l));
  const h = s.h[k], mx = Math.max(...h, k === 'o3' ? 60 : 0) * 1.05, soglia = L.filter(x => x < mx).pop(); $$('.bars i', p).forEach((b, i) => { b.style.transform = `scaleY(${Math.max(.03, h[i] / mx)})`; b.style.setProperty('--c', LEV[lev(k, h[i])].c); b.classList.toggle('ora', i === ora); });
  const em = $('.bars em', p); em.style.opacity = soglia ? 1 : 0; if (soglia) { em.style.bottom = soglia / mx * 100 + '%'; em.firstChild.textContent = soglia; }
  const pk = h.indexOf(Math.max(...h)); $('.ph p', p).textContent = qui ? `Picco di ${num(h[pk])} alle ${hour(pk)}` : `${num(v)} µg/m³ alle ${hour(ora)}`;
  const b = $('.bars', p); b.setAttribute('aria-valuenow', ora); b.setAttribute('aria-valuetext', `${num(v)} microgrammi alle ${hour(ora)}, ${LEV[l].n.toLowerCase()}`);
}
function conta(el, v) { const a = parseFloat(el.dataset.v ?? v); el.dataset.v = v; el._m?.stop(); if (a === v || calm()) { el.textContent = num(v); return; } el._m = spring({ from: a, to: v, k: 260, d: 30, eps: .3, on: x => el.textContent = Math.round(Math.max(0, x)), done: () => el.textContent = num(v) }); }
function grafico(p, j) {
  const b = $('.bars', p); let id = null; const at = e => { const r = b.getBoundingClientRect(), i = clamp(Math.floor((e.clientX - r.left) / r.width * 24), 0, 23); if (i !== S.ora) { S.ora = i; buzz(3); aggiorna(j, i); umori(livello(ST[j], i)); } };
  b.addEventListener('pointerdown', e => { id = e.pointerId; b.setPointerCapture(id); e.stopPropagation(); at(e); }); b.addEventListener('pointermove', e => { if (e.pointerId === id) at(e); });
  const via = () => { if (id === null) return; id = null; torna(j); }; b.addEventListener('pointerup', via); b.addEventListener('pointercancel', via);
  b.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1, Home: -23, End: 23 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); S.ora = clamp(S.ora + d, 0, 23); aggiorna(j, S.ora); umori(livello(ST[j], S.ora)); }); b.addEventListener('blur', () => torna(j));
}
const torna = j => { if (S.ora === 23) return; S.ora = 23; aggiorna(j); umori(livello(ST[j])); };

/* ---------- colori dello sfondo ---------- */
const [uA, uB] = $$('.umori .u'); let uSu = uA, uGiu = uB, uM = null, uL = null; const tema = $('meta[name=theme-color]');
function umori(l) { const k = umore(l); root.dataset.umore = k; if (k === uL) return; uL = k; uM?.stop(); [uSu, uGiu] = [uGiu, uSu]; uSu.className = 'u ' + k; uSu.style.zIndex = 1; uGiu.style.zIndex = 0; uGiu.style.opacity = 1; uM = spring({ from: 0, to: 1, k: 120, d: 24, eps: .01, on: x => uSu.style.opacity = clamp(x, 0, 1) }); gl?.tint(l < 0 ? '#8fb0ff' : LEV[l].t); tema.content = { buona: '#1f8183', discreta: '#267e59', moderata: '#a9761a', scarsa: '#b5422d', neutro: '#2f479f' }[k] || '#131d52'; }
function mescola(a, b, t) { uM?.stop(); uM = null; const ka = umore(a), kb = umore(b); uL = null; uGiu.className = 'u ' + ka; uSu.className = 'u ' + kb; uGiu.style.zIndex = 0; uSu.style.zIndex = 1; uGiu.style.opacity = 1; uSu.style.opacity = t; }

/* ---------- sfogliare le stazioni ---------- */
let px = 0, pm = null; const W = () => app.offsetWidth, H = () => app.offsetHeight;
function metti(x) { px = x; track.style.transform = `translate3d(${-x}px,0,0)`; const w = W(), f = clamp(x / w, 0, ST.length - 1), a = Math.floor(f), b = Math.min(ST.length - 1, a + 1), t = f - a; punti.forEach((p, j) => p.style.setProperty('--o', clamp(1 - Math.abs(f - j), 0, 1)));
  if (S.modo === 'casa' && t > .001) { mescola(livello(ST[a]), livello(ST[b]), t); if (gl) { gl.mixLiv(livOf(ST[a].liv).c, livOf(ST[b].liv).c, clamp((t - .3) / .4, 0, 1)); gl.tint(LEV[Math.max(0, livello(ST[t < .5 ? a : b]))].t); } } if (gl) gl.turn((x / w - S.i) * Math.PI * 2 * -1); }
function vai(i, v = 0) { const w = W(); i = clamp(i, 0, ST.length - 1); pm?.stop(); if (i !== S.i) buzz(); const da = S.i; if (gl) { gl.pose({ ry: -.34 - (i - S.i) * 0 }); }
  S.i = i; mostra(i, true); if (gl) { gl.turn((px / w - i) * Math.PI * 2 * -1); } pm = spring({ from: px, to: i * w, v, k: 230, d: 29, on: metti, done: () => { pm = null; fermo(); } }); if (da !== i) scorre(0, true); }
function fermo() { umori(livello(ST[S.i])); gl?.liv(livOf(ST[S.i].liv).c); }
function mostra(i, muove) { pages.forEach((p, j) => { p.inert = j !== i || S.modo !== 'casa'; if (j !== i && muove) { const sc = $('.scorri', p); if (sc.scrollTop) setTimeout(() => sc.scrollTop = 0, 350); } }); $('.prec', pager).disabled = i === 0; $('.succ', pager).disabled = i === ST.length - 1; if (!muove) { px = i * W(); track.style.transform = `translate3d(${-px}px,0,0)`; punti.forEach((p, j) => p.style.setProperty('--o', j === i ? 1 : 0)); fermo(); gl?.turn(0); scorre($('.scorri', pages[i]).scrollTop, true); } }
{
  let id = null, x0, y0, s0, asse, tr, mosso = false, z = 1;
  pager.addEventListener('pointerdown', e => { if (e.button || S.modo !== 'casa' || !e.isPrimary) return; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; z = scala(); asse = 0; mosso = false; tr = tracker(); if (pm) { pm.stop(); pm = null; asse = 1; } s0 = px; });
  addEventListener('pointermove', e => { if (e.pointerId !== id) return; const dx = (e.clientX - x0) / z, dy = (e.clientY - y0) / z; if (!asse) { if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.1) { asse = 1; x0 = e.clientX; try { pager.setPointerCapture(id); } catch { } } else if (Math.abs(dy) > 8) { asse = 2; } return; } if (asse !== 1) return; mosso = true; const mx = (ST.length - 1) * W(); let x = s0 - (e.clientX - x0) / z; if (x < 0) x = rubber(x, W()); if (x > mx) x = mx + rubber(x - mx, W()); tr.add(x); metti(x); });
  const su = e => { if (e.pointerId !== id) return; id = null; if (asse === 1) { const w = W(), v = tr.v; let i = Math.round((px + v * .18) / w); i = clamp(i, S.i - 1, S.i + 1); vai(i, v); } };
  addEventListener('pointerup', su); addEventListener('pointercancel', su);
  pager.addEventListener('click', e => { if (mosso) { e.stopPropagation(); e.preventDefault(); mosso = false; } }, true);
  let wt = 0, wa = 0; pager.addEventListener('wheel', e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); const t = performance.now(); if (t - wt < 650) return; wa += e.deltaX; if (Math.abs(wa) > 30) { wt = t; vai(S.i + Math.sign(wa)); wa = 0; } }, { passive: false });
  pager.addEventListener('keydown', e => { if (e.target.closest('.bars')) return; const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); vai(S.i + d); setTimeout(() => $('.tabs button', pages[S.i])?.focus({ preventScroll: true }), 60); } });
}
// Trascinare con il mouse per scorrere, come con il dito
function trascinaMouse(el, asseX) {
  let id = null, a0, s0, on, tr, m, z; const P = e => asseX ? e.clientX : e.clientY, K = asseX ? 'scrollLeft' : 'scrollTop';
  el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button || e.target.closest('input,.bars')) return; m?.stop(); id = e.pointerId; a0 = P(e); s0 = el[K]; on = false; z = scala(); tr = tracker(); });
  addEventListener('pointermove', e => { if (e.pointerId !== id) return; const d = (P(e) - a0) / z; if (!on && Math.abs(d) < 6) return; on = true; el[K] = s0 - d; tr.add(s0 - d); }); el.addEventListener('touchstart', () => m?.stop(), { passive: true });
  addEventListener('pointerup', e => { if (e.pointerId !== id) return; id = null; if (!on) return; const v = tr.v, a = el[K]; el.addEventListener('click', q => { q.stopPropagation(); q.preventDefault(); }, { capture: true, once: true }); setTimeout(() => on = false); if (Math.abs(v) > 60) m = spring({ from: a, to: a + v * .32, v, k: 38, d: 12.500, on: x => el[K] = x }); });
}
// Scorrendo, la stazione arretra e la barra si raccoglie
let sPrima = 0; const vStaz = $('#v-stazioni');
function scorre(y, forza) { const h = H() * .3, t = clamp(y / h, 0, 1); vStaz.style.setProperty('--t', t.toFixed(3)); if (S.modo === 'casa') posa(); pager.classList.toggle('sotto', y > 24); raccogli(y, forza); }
function raccogli(y, forza) { const b = $('#barra'); if (forza || y < 40) b.classList.remove('raccolta'); else if (y - sPrima > 5) b.classList.add('raccolta'); else if (sPrima - y > 7) b.classList.remove('raccolta'); if (forza || Math.abs(y - sPrima) > 5) { sPrima = y; lente(); } }

/* ---------- 3D ---------- */
let gl = null; const posaEl = $('#posa');
const base = () => { const w = parseFloat(getComputedStyle(posaEl).width) * .62, y = posaEl.offsetTop; return { w, y: y - H() / 2, x: 0, rx: .2, rz: 0, e: 0, gap: 0, ay: 0, b: 1 }; };
function posaDentro() {
  const pan = $('#dentro .pannello'), top = $('#dentro .cima').offsetTop + 58, bot = pan ? pan.offsetTop - 14 : H() * .62, A = Math.max(120, bot - top), y = (top + bot) / 2 - H() / 2, w = W();
  if (S.vista === 'aperta') return { w: Math.min(A * .44, w * .62), y, x: 0, rx: .3, rz: 0, e: .12, gap: 1, ay: -.3, b: 1 };
  if (S.vista === 'sensori') return { w: Math.min(w * 1.18, A * 1.35), y, x: 0, rx: .88, rz: 0, e: 1, gap: 0, ay: -2.35, b: 0 };
  return { w: Math.min(w * .74, A * .88), y, x: 0, rx: .16, rz: 0, e: 0, gap: 0, ay: 0, b: 1 };
}
function posa(now) { if (!gl) return; const a = base(), t = parseFloat(vStaz.style.getPropertyValue('--t')) || 0; a.y -= t * 90; a.w *= 1 - t * .12; let g = a; if (S.q > 0) { const b = posaDentro(); g = {}; for (const k in a) g[k] = lerp(a[k], b[k], clamp(S.q, 0, 1)); } g.sway = S.q < .5 || S.modo === 'nuova'; gl.pose(g, now); }
async function avvia3D() {
  try { const { createGL } = await import('./gl.js'); const g = await createGL($('#gl'), labelUrl); if (!g) return; gl = g; gl.liv(livOf(ST[S.i].liv).c, true); const l = livello(ST[S.i]); gl.tint(l < 0 ? '#8fb0ff' : LEV[l].t); gl.pose({ ry: -.34 }, true); posa(true); gl.onFrame = etichette; visibile(); requestAnimationFrame(() => requestAnimationFrame(() => { root.classList.add('vivo'); })); window.__gl = gl; } catch (e) { console.warn('3D non disponibile', e); }
}
const visibile = () => { if (!gl) return; S.tab === 'stazioni' && !document.hidden ? gl.start() : gl.stop(); };
document.addEventListener('visibilitychange', visibile);

/* ---------- dentro la stazione, e nuova stazione ---------- */
const PARTI = {
  cappello: ['Cappello', 'Chiude la testa e la ripara da pioggia e sole.'], lamelle: ['Lamelle', 'Tre anelli sovrapposti con una rete fine: passa il campione, resta fuori l’acqua.'], sonda: ['Sonda esterna', 'Un punto di misura fuori dalla scocca.'], scocca: ['Scocca', 'Venti centimetri di diametro, protezione IP55. Si può dipingere.'], scheda: ['Scheda sensori', 'Raccoglie le misure e le invia alla rete.'],
  polveri: ['Polveri', 'Un contatore ottico misura PM2.5 e PM10.', 'pm25', 'µg/m³'], gas: ['Gas', 'Semiconduttori per NO₂, O₃, CO e VOC.', 'no2', 'µg/m³'], co2: ['Anidride carbonica', 'Lettura a infrarossi della CO₂.', 'co2', 'ppm'],
};
// date uguali a quelle della dashboard, una calibrazione ogni sei mesi: [scaduta, data]
const CAL = { marconi: [0, '12 maggio'], ferrovia: [0, '18 maggio'], rodari: [0, '3 marzo'], mercato: [0, '12 aprile'], parco: [0, '3 marzo'], ospedale: [0, '18 maggio'], polo: [1, '21 marzo'], colli: [1, '7 maggio'] };
const NOMI = { pm25: 'PM2.5', no2: 'NO₂', co2: 'CO₂' }, dentro = $('#dentro'); let qm = null;
const chipLiv = sel => `<div class="liv" role="group" aria-label="Colori">${LIV.map(l => `<button data-liv="${l.k}" aria-pressed="${l.k === sel}"><span aria-hidden="true">${l.c.slice(0, 3).map(c => `<i style="background:${c}"></i>`).join('')}</span><b>${l.n}</b></button>`).join('')}</div>`;
const cima = (t, s) => `<div class="cima"><button class="tondo" data-a="indietro" aria-label="Indietro">${due('back', 'backA')}</button><div><h1 tabindex="-1">${t}</h1><p>${s}</p></div><i></i></div>`;
function disegnaDentro() {
  const s = ST[S.i]; if (!$('.pannello', dentro) || dentro.dataset.t !== 'd') {
    dentro.dataset.t = 'd'; dentro.innerHTML = `${cima('Dentro la stazione', s.nome)}<div class="presa" aria-hidden="true"></div><div class="segni"></div><div class="pannello"><div class="seg" role="group" aria-label="Vista">${[['fuori', 'Fuori'], ['aperta', 'Aperta'], ['sensori', 'Sensori']].map(([k, n]) => `<button data-vista="${k}">${n}</button>`).join('')}</div><div class="corpo"></div><div class="riga ferma">${CAL[s.id]?.[0] ? `${dot(2)}<b>Da calibrare</b><span>Ultima il ${CAL[s.id][1]}</span>` : `${dot(1)}<b>Tutto funziona</b><span>Calibrazione entro il ${CAL[s.id]?.[1] || '30 giugno'}</span>`}</div></div>`;
    presa3D($('.presa', dentro));
  }
  const vuoto = !s.h; $$('[data-vista]', dentro).forEach(b => b.setAttribute('aria-pressed', b.dataset.vista === S.vista)); const seg = $('.seg', dentro); seg.style.setProperty('--n', ['fuori', 'aperta', 'sensori'].indexOf(S.vista));
  const p = S.parte[S.vista], P = PARTI[p], corpo = $('.corpo', dentro);
  corpo.innerHTML = S.vista === 'fuori' ? `<h2>I colori della stazione</h2>${chipLiv(s.liv)}` : `<div class="scheda"><div><h2>${P[0]}</h2><p>${P[1]}</p></div>${P[2] && !vuoto ? `<div class="val"><strong>${num(s.h[P[2]][23])}</strong><small>${NOMI[P[2]]}, ${P[3]}</small></div>` : ''}</div>`;
  const segni = S.vista === 'aperta' ? ['cappello', 'lamelle', 'sonda', 'scocca', 'scheda'] : S.vista === 'sensori' ? ['polveri', 'gas', 'co2'] : []; const B = $('.segni', dentro); if (B.dataset.v !== S.vista) { B.dataset.v = S.vista; B.innerHTML = segni.map(k => `<button data-parte="${k}" aria-label="${PARTI[k][0]}"><i></i></button>`).join(''); B.classList.remove('su'); setTimeout(() => B.classList.add('su'), calm() ? 0 : 420); }
  $$('button', B).forEach(b => b.setAttribute('aria-pressed', b.dataset.parte === p));
}
function etichette() { if (S.modo !== 'dentro') return; for (const b of $$('.segni button', dentro)) { const a = gl.at(b.dataset.parte); if (a) b.style.transform = `translate3d(${a[0]}px,${a[1]}px,0)`; } }
function presa3D(el) { let id = null, x, y, tr, m; el.addEventListener('pointerdown', e => { if (e.button) return; id = e.pointerId; x = e.clientX; y = e.clientY; m?.stop(); tr = tracker(); el.setPointerCapture(id); el.classList.add('presa-on'); }); el.addEventListener('pointermove', e => { if (e.pointerId !== id || !gl) return; gl.addTurn((e.clientX - x) * .011 / scala(), (e.clientY - y) * .006 / scala()); x = e.clientX; y = e.clientY; tr.add(x); }); const su = e => { if (e.pointerId !== id) return; id = null; el.classList.remove('presa-on'); if (!gl) return; let v = tr.v * .011, u = performance.now(), on = true; m = { stop() { on = false; } }; if (calm()) return; const f = n => { if (!on || Math.abs(v) < .02) return; const dt = Math.min(.05, (n - u) / 1000); u = n; gl.addTurn(v * dt, 0); v *= Math.exp(-dt * 2.6); requestAnimationFrame(f); }; requestAnimationFrame(f); }; el.addEventListener('pointerup', su); el.addEventListener('pointercancel', su); }
function setQ(q) { S.q = q; vStaz.style.setProperty('--q', clamp(q, 0, 1).toFixed(3)); app.style.setProperty('--q', clamp(q, 0, 1).toFixed(3)); posa(); }
function apri(modo) {
  if (S.modo !== 'casa') return; torna(S.i); S.modo = modo; app.dataset.modo = modo; S.vista = 'fuori'; pages.forEach(p => p.inert = true); pager.inert = true; $('#barra').inert = true; dentro.inert = false; modo === 'dentro' ? disegnaDentro() : disegnaNuova(1);
  umoriQ(-1); qm?.stop(); qm = spring({ from: S.q, to: 1, k: 170, d: 26, eps: .004, on: setQ }); entra(() => chiudi()); setTimeout(() => $('h1', dentro)?.focus({ preventScroll: true }), 60);
}
const umoriQ = l => umori(l);
function chiudi(v = 0) { if (S.modo === 'casa') return; const era = S.modo; S.modo = 'casa'; app.dataset.modo = 'casa'; dentro.inert = true; pager.inert = false; $('#barra').inert = false; mostra(S.i, true); clearTimeout(cerca); gl?.level(); gl?.pose({ ry: -.34 }); fermo(); qm?.stop(); qm = spring({ from: S.q, to: 0, v, k: 190, d: 27, eps: .004, on: setQ, done: () => { if (S.modo === 'casa') { dentro.innerHTML = ''; delete dentro.dataset.t; } } }); if (era === 'dentro') $('[data-a=dentro]', pager)?.focus({ preventScroll: true }); }
let cerca = 0, N = {};
function disegnaNuova(passo) {
  dentro.dataset.t = 'n'; const s1 = `<div class="corpo n"><div class="dire" aria-live="polite">Cerco la stazione qui vicino.</div><p class="testo">Accendila e tieni il telefono a meno di dieci metri.</p></div>`;
  if (passo === 1) { N = { liv: 'orig', nome: 'Via delle Mura' }; gl?.liv(livOf('orig').c); }
  dentro.innerHTML = `${cima('Nuova stazione', `Passo ${passo} di 3`)}${passo === 1 ? '<div class="onde" aria-hidden="true"><i></i><i></i><i></i></div>' : ''}<div class="pannello">${passo === 1 ? s1 : passo === 2 ? `<div class="corpo n"><div class="dire">Che colori ha?</div>${chipLiv(N.liv)}</div><button class="cta" data-a="passo3">Avanti ${ic('go', 20)}</button>` : `<div class="corpo n"><div class="dire">Dove si trova?</div><label class="campo"><span>Nome della stazione</span><input id="nome" value="${N.nome}" maxlength="28" autocomplete="off" enterkeyhint="done"></label></div><button class="cta" data-a="collega">Collega la stazione ${ic('bt', 22)}</button>`}</div>`;
  if (passo === 1) cerca = setTimeout(() => { if (S.modo !== 'nuova') return; buzz(12); $('.onde', dentro).classList.add('ok'); $('.corpo', dentro).innerHTML = `<div class="dire">Trovata.</div><div class="riga ferma">${ic('bt')}<b>AirQino Outdoor</b><span>Segnale forte</span></div>`; $('.pannello', dentro).insertAdjacentHTML('beforeend', `<button class="cta" data-a="passo2">È questa ${ic('check', 22)}</button>`); posa(); }, 2400);
  posa();
}
function collega() { const nome = ($('#nome', dentro).value.trim() || 'Nuova stazione').replace(/[<>&"]/g, ''); ST.push({ id: 'nuova' + ST.length, nome, tipo: 'In attesa dei primi dati', liv: N.liv, seg: 90, ali: 'Rete elettrica', x: .53, y: .5 }); S.i = ST.length - 1; costruisci(); mappaFatta = false; $('#v-mappa').innerHTML = ''; indietro(); nota('Stazione collegata'); }

/* ---------- mappa ---------- */
const vMappa = $('#v-mappa'); let mappaFatta = false, mx = 0, my = 0, mm = null, mOra = 23, mGioca = 0, scelto = 'ferrovia', fy = 0, fm = null; const MW = 1000, MH = 1111;
const livOra = (s, i) => s.h ? livello(s, i) : -1;
function mappa() {
  if (mappaFatta) return; mappaFatta = true;
  vMappa.innerHTML = `<div class="tavolo"><div class="suolo" style="width:${MW}px;height:${MH}px"><img src="${cittaUrl}" width="${MW}" height="${MH}" alt="" draggable="false">${ST.map(s => `<i class="alone" data-id="${s.id}" style="left:${s.x * 100}%;top:${s.y * 100}%"></i>`).join('')}${[...ST].sort((a, b) => a.y - b.y).map(s => `<button class="pin" data-pin="${s.id}" style="left:${s.x * 100}%;top:${s.y * 100}%"><img src="${SP[s.liv]}" width="72" height="72" alt="" draggable="false"><span></span></button>`).join('')}</div></div>
  <div class="velo" aria-hidden="true"></div><header class="titolo"><h1>Borgo Arno</h1><p></p></header><button class="tondo dx" data-a="nuova" aria-label="Aggiungi una stazione">${ic('plus')}</button>
  <div class="tempo"><button data-a="gioca" aria-label="Riproduci le ultime 24 ore">${ic('play', 20)}</button><input type="range" min="0" max="23" value="23" aria-label="Ora"><output></output></div>
  <div class="foglio"><button class="maniglia" aria-label="Apri o chiudi l’elenco" aria-expanded="false"></button><div class="lista"></div></div>`;
  tavolo(); foglio(); const r = $('input[type=range]', vMappa); r.addEventListener('input', () => { ferma(); oraMappa(+r.value); }); oraMappa(23); centro(true);
}
function oraMappa(i) {
  mOra = i; const r = $('input[type=range]', vMappa); r.value = i; r.style.setProperty('--p', i / 23); r.setAttribute('aria-valuetext', `Ore ${hour(i)}`); $('output', vMappa).textContent = i === 23 ? 'Ora' : `${hour(i)}:00`; const att = ST.filter(s => livOra(s, i) > 2).length;
  $('.titolo p', vMappa).textContent = i === 23 ? `${ST.length} stazioni, dati di esempio` : `${i < 6 ? 'Ieri' : 'Oggi'} alle ${hour(i)}`;
  ST.forEach(s => { const l = livOra(s, i); $(`.alone[data-id="${s.id}"]`, vMappa).style.setProperty('--c', l < 0 ? '#5470d0' : LEV[l].c); const b = $(`[data-pin="${s.id}"]`, vMappa), k = s.h ? worst(s, i)[1] : null; b.classList.toggle('su', s.id === scelto); b.setAttribute('aria-label', `${s.nome}, ${l < 0 ? 'in attesa dei dati' : LEV[l].n.toLowerCase()}`); $('span', b).innerHTML = s.h ? `<b>${s.nome}</b> ${num(s.h[k][i])} ${pol(k)[1]}` : `<b>${s.nome}</b>`; });
  const el = $('.lista', vMappa), prima = new Map($$('[data-riga]', el).map(e => [e.dataset.riga, e.offsetTop])); el.innerHTML = [...ST].map((s, j) => [s, livOra(s, i), j]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(([s, l]) => `<button data-riga="${s.id}">${dot(l)}<b>${s.nome}</b><span>${l < 0 ? 'In attesa' : LEV[l].n}</span>${ic('go', 16)}</button>`).join('');
  if (prima.size && !calm()) $$('[data-riga]', el).forEach(e => { const d = prima.get(e.dataset.riga) - e.offsetTop; if (d) e.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' }); });
}
const ferma = () => { clearInterval(mGioca); mGioca = 0; const b = $('[data-a=gioca]', vMappa); if (b) { b.innerHTML = ic('play', 20); b.setAttribute('aria-label', 'Riproduci le ultime 24 ore'); } };
function gioca() { if (mGioca) return ferma(); $('[data-a=gioca]', vMappa).innerHTML = ic('pause', 20); $('[data-a=gioca]', vMappa).setAttribute('aria-label', 'Metti in pausa'); if (mOra === 23) oraMappa(0); mGioca = setInterval(() => { oraMappa(mOra + 1); if (mOra === 23) ferma(); }, 380); }
const suolo = () => $('.suolo', vMappa); const limiti = () => [W() - MW, 0, H() - MH, 0];
function mettiM(x, y) { mx = x; my = y; suolo().style.transform = `translate3d(${x}px,${y}px,0)`; }
function centro(sub, id) { const [a, b, c, d] = limiti(), s = id && by(id), u = s ? [s.x, s.y] : [.505, .505], tx = clamp(W() / 2 - u[0] * MW, a, b), ty = clamp(H() * (s ? .36 : .33) - u[1] * MH, c, d); mm?.stop(); if (sub) return mettiM(tx, ty); const x0 = mx, y0 = my; mm = spring({ from: 0, to: 1, k: 150, d: 24, eps: .003, on: t => mettiM(lerp(x0, tx, t), lerp(y0, ty, t)) }); }
function tavolo() {
  const el = $('.tavolo', vMappa); let id = null, x0, y0, a, b, tx, ty, mosso, z;
  el.addEventListener('pointerdown', e => { if (e.button || !e.isPrimary) return; mm?.stop(); id = e.pointerId; z = scala(); x0 = e.clientX; y0 = e.clientY; a = mx; b = my; tx = tracker(); ty = tracker(); mosso = false; });
  addEventListener('pointermove', e => { if (e.pointerId !== id) return; const dx = (e.clientX - x0) / z, dy = (e.clientY - y0) / z; if (!mosso && Math.hypot(dx, dy) < 6) return; if (!mosso) { mosso = true; try { el.setPointerCapture(id); } catch { } } const [l, r, t, q] = limiti(), f = (v, lo, hi) => v < lo ? lo + rubber(v - lo, 200) : v > hi ? hi + rubber(v - hi, 200) : v; const X = f(a + dx, l, r), Y = f(b + dy, t, q); tx.add(X); ty.add(Y); mettiM(X, Y); });
  const su = e => { if (e.pointerId !== id) return; id = null; if (!mosso) return; const [l, r, t, q] = limiti(), vx = tx.v, vy = ty.v, X = clamp(mx + vx * .28, l, r), Y = clamp(my + vy * .28, t, q), x = mx, y = my; let A = x, B = y; mm = { stop() { m1.stop(); m2.stop(); } }; const o = { k: 60, d: 15.500 }; const m1 = spring({ from: x, to: X, v: vx, ...o, on: v => { A = v; mettiM(A, B); } }), m2 = spring({ from: y, to: Y, v: vy, ...o, on: v => { B = v; mettiM(A, B); } }); };
  addEventListener('pointerup', su); addEventListener('pointercancel', su); el.addEventListener('click', e => { if (mosso) { e.stopPropagation(); mosso = false; } }, true);
  el.addEventListener('wheel', e => { e.preventDefault(); mm?.stop(); const [l, r, t, q] = limiti(); mettiM(clamp(mx - e.deltaX, l, r), clamp(my - e.deltaY, t, q)); }, { passive: false });
}
// Foglio con due altezze
const alto = () => { const f = $('.foglio', vMappa); return Math.max(0, f.offsetHeight - parseFloat(getComputedStyle(f).getPropertyValue('--picco'))); };
function mettiF(y) { fy = y; $('.foglio', vMappa).style.transform = `translate3d(0,${y}px,0)`; }
function foglioA(ap, v = 0) { const f = $('.foglio', vMappa); fm?.stop(); f.classList.toggle('aperto', ap); $('.maniglia', f).setAttribute('aria-expanded', ap); if (!ap) $('.lista', f).scrollTop = 0; fm = spring({ from: fy, to: ap ? 0 : alto(), v, k: 300, d: 32, on: mettiF }); }
function foglio() {
  const f = $('.foglio', vMappa), li = $('.lista', f); let id = null, y0, a, tr, mosso, z; mettiF(alto());
  f.addEventListener('pointerdown', e => { if (e.button) return; id = e.pointerId; y0 = e.clientY; a = fy; z = scala(); tr = tracker(); mosso = false; });
  addEventListener('pointermove', e => { if (e.pointerId !== id) return; const d = (e.clientY - y0) / z; if (!mosso) { if (Math.abs(d) < 7) return; if (f.classList.contains('aperto') && !e.target.closest('.maniglia') && (d < 0 || li.scrollTop > 0)) { id = null; return; } mosso = true; y0 = e.clientY; fm?.stop(); f.setPointerCapture(id); return; } let y = a + d; if (y < 0) y = rubber(y, 160); tr.add(y); mettiF(Math.min(y, alto() + 30)); });
  const su = e => { if (e.pointerId !== id) return; id = null; if (mosso) foglioA(fy + tr.v * .2 < alto() / 2, tr.v); }; addEventListener('pointerup', su); addEventListener('pointercancel', su);
  f.addEventListener('click', e => { if (mosso) { e.stopPropagation(); mosso = false; return; } if (e.target.closest('.maniglia')) foglioA(!f.classList.contains('aperto')); }, true);
}
function apriStazione(id) { ferma(); S.i = ST.findIndex(s => s.id === id); pages.forEach(p => $('.scorri', p).scrollTop = 0); tab('stazioni'); mostra(S.i); if (gl && !calm()) { gl.turn(-2.4); spring({ from: -2.4, to: 0, k: 60, d: 14, eps: .01, on: x => gl.turn(x) }); } }

/* ---------- avvisi ---------- */
const vAvvisi = $('#v-avvisi');
const interr = (on, a, t) => `<button class="sw" role="switch" aria-checked="${on}" ${a} aria-label="${t}"><i>${ic('check', 16)}</i></button>`;
function avvisi(nuova) {
  vAvvisi.innerHTML = `<div class="scorri lungo"><header class="grande"><h1>Avvisi</h1></header><div class="gruppo">${regole.map((r, j) => { const s = by(r.s); return `<div class="regola${j === 0 && nuova ? ' nuova' : ''}"><img src="${SP[s.liv]}" width="52" height="52" alt=""><div><b>${s.nome}</b><p>${pol(r.k)[1]} sopra ${r.v} µg/m³, ${r.q.toLowerCase()}</p></div>${interr(r.on, `data-regola="${j}"`, `Avviso per ${s.nome}`)}</div>`; }).join('')}</div>
  <h2>Ultimi arrivati</h2><div class="gruppo">${registro.map(r => `<button class="evento" data-riga="${r.s}">${dot(r.l)}<div><b>${by(r.s).nome}</b><p>${pol(r.k)[1]} a ${r.v} µg/m³</p></div><span>${r.t}</span></button>`).join('')}</div><p class="fine">Dati di esempio</p></div><button class="tondo dx" data-a="nuovoavviso" aria-label="Nuovo avviso">${ic('plus')}</button><button class="fab" data-a="nuovoavviso">${ic('plus')}<span>Nuovo avviso</span></button>`;
  const sc = $('.scorri', vAvvisi); trascinaMouse(sc); sc.addEventListener('scroll', () => { raccogli(sc.scrollTop); vAvvisi.classList.toggle('sotto', sc.scrollTop > 30); }, { passive: true });
}
let A = null; const PASSO = { pm25: 1, pm10: 5, no2: 5, o3: 5 };
function nuovoAvviso() {
  const s0 = S.tab === 'stazioni' && ST[S.i].h ? ST[S.i].id : 'ferrovia'; A = { s: s0, k: worst(by(s0))[1], q: 'Sempre' }; { const l = lev(A.k, by(s0).h[A.k][23]); A.v = LIM[A.k][l > 2 ? l - 1 : Math.max(1, l)]; }
  foglioSu({ titolo: 'Nuovo avviso', classe: 'avv', corpo: `<div class="scelte" role="group" aria-label="Stazione">${ST.filter(s => s.h).map(s => `<button data-st="${s.id}"><img src="${SP[s.liv]}" width="60" height="60" alt=""><b>${s.nome}</b></button>`).join('')}</div><div class="tabs">${POL.map(p => `<button data-ak="${p[0]}">${`<b>${p[1]}</b>`}</button>`).join('')}</div><p class="testo c">Avvisami quando supera</p><div class="step"><button data-d="-1" aria-label="Diminuisci">${ic('minus', 26)}</button><p aria-live="polite"><strong></strong><small>µg/m³</small></p><button data-d="1" aria-label="Aumenta">${ic('plus', 26)}</button></div><p class="testo c ades"></p><div class="seg" role="group" aria-label="Quando">${['Sempre', 'Di giorno', 'Orario scuola'].map(q => `<button data-q="${q}">${q}</button>`).join('')}</div>`, azione: ['Salva l’avviso', 'check', salvaAvviso] });
  const f = $('.foglio-su'); let rip = 0; const p1 = d => { A.v = clamp(A.v + d * PASSO[A.k], PASSO[A.k], LIM[A.k][4]); buzz(3); datiAvviso(); };
  $$('[data-d]', f).forEach(b => { let t0; const via = () => { clearTimeout(t0); clearInterval(rip); }; b.addEventListener('pointerdown', () => { t0 = setTimeout(() => rip = setInterval(() => p1(+b.dataset.d), 70), 380); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => b.addEventListener(n, via)); b.addEventListener('click', () => p1(+b.dataset.d)); });
  trascinaMouse($('.scelte', f), true); f.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.st) { A.s = d.st; } else if (d.ak) { A.k = d.ak; A.v = LIM[A.k][1]; } else if (d.q) A.q = d.q; else return; datiAvviso(); }); datiAvviso(); { const c = $('.scelte', f), b = $(`[data-st="${A.s}"]`, f); c.scrollLeft = b.offsetLeft - (c.clientWidth - b.offsetWidth) / 2; }
}
function datiAvviso() { const f = $('.foglio-su'), s = by(A.s), v = s.h[A.k][23]; $$('[data-st]', f).forEach(b => b.setAttribute('aria-pressed', b.dataset.st === A.s)); $$('[data-ak]', f).forEach(b => b.setAttribute('aria-pressed', b.dataset.ak === A.k)); $$('[data-q]', f).forEach((b, i) => { const on = b.dataset.q === A.q; b.setAttribute('aria-pressed', on); if (on) b.parentNode.style.setProperty('--n', i); }); conta($('strong', f), A.v); $('.ades', f).innerHTML = `Adesso è a <b>${num(v)}</b>, ${v > A.v ? 'l’avviso partirebbe subito' : 'sotto la soglia'}`; }
function salvaAvviso() { const r = { ...A, on: true }; { const j = regole.findIndex(x => x.s === r.s && x.k === r.k); if (j >= 0) regole.splice(j, 1); } regole.unshift(r); indietro(); tab('avvisi'); avvisi(true); const s = by(r.s), v = s.h[r.k][23]; if (v > r.v) setTimeout(() => arriva(s, r.k, v), 1500); else nota('Avviso salvato'); }
function arriva(s, k, v) { const l = lev(k, v), n = $('#avviso-sistema'); { const j = registro.findIndex(x => x.s === s.id && x.k === k && x.t === 'Adesso'); if (j >= 0) registro.splice(j, 1); } registro.unshift({ s: s.id, k, v, t: 'Adesso', l }); if (S.tab === 'avvisi') avvisi(); buzz([10, 60, 10]); n.innerHTML = `<button data-riga="${s.id}"><img src="${icona}" width="42" height="42" alt=""><div><b>${s.nome}</b><p>${pol(k)[1]} a ${num(v)} µg/m³, livello ${LEV[l].n.toLowerCase()}</p></div><span>Ora</span></button>`; n.classList.add('su'); clearTimeout(n._t); n._t = setTimeout(() => n.classList.remove('su'), 5200); }

/* ---------- altro ---------- */
const vAltro = $('#v-altro');
function altro() {
  const v = (c, t, p) => `<div class="opz"><div><b>${t}</b><p>${p}</p></div>${interr(root.classList.contains(c), `data-classe="${c}"`, t)}</div>`;
  vAltro.innerHTML = `<div class="scorri lungo"><header class="grande"><h1>Altro</h1></header><div class="gruppo"><button class="opz" data-a="nuova"><div><b>Aggiungi una stazione</b><p>Si collega via Bluetooth</p></div>${ic('go', 18)}</button><button class="opz" data-a="calibra"><div><b>Calibrazione</b><p>Da fare a Polo industriale e Via dei Colli</p></div>${ic('go', 18)}</button></div>
  <h2>Leggere meglio</h2><div class="gruppo">${v('grande', 'Testo più grande', 'Ingrandisce dati e descrizioni')}${v('opaco', 'Riduci trasparenza', 'Barre e pulsanti a fondo pieno')}${v('calmo', 'Riduci movimento', 'Niente rotazioni e molle')}</div>
  <h2>Prototipo</h2><div class="gruppo"><div class="opz col"><b>Aspetto del sistema</b><div class="seg sist" role="group" aria-label="Sistema"><button data-os="ios">iOS</button><button data-os="android">Android</button></div></div><div class="opz col"><p>Dati di esempio, Borgo Arno è un comune inventato. L’interno della stazione è illustrativo. I livelli sono quelli dell’indice europeo di qualità dell’aria.</p></div></div></div>`;
  const sc = $('.scorri', vAltro); trascinaMouse(sc); sc.addEventListener('scroll', () => { raccogli(sc.scrollTop); vAltro.classList.toggle('sotto', sc.scrollTop > 30); }, { passive: true }); sistema();
}

/* ---------- barra in basso ---------- */
const barra = $('#barra'), TAB = [['stazioni', 'Stazioni'], ['mappa', 'Mappa'], ['avvisi', 'Avvisi'], ['altro', 'Altro']]; let lm = null, lx = null;
barra.innerHTML = '<i class="lente"></i>' + TAB.map(([k, n], i) => `<button data-tab="${k}"><span>${ic('t' + i, 25)}</span><b>${n}</b></button>`).join('');
const lenteEl = $('.lente', barra), tb = $$('button', barra);
function lente(sub) { const j = TAB.findIndex(t => t[0] === S.tab), w = (barra.clientWidth - 8) / 4; if (os() === 'android') return; const to = j * 1; lm?.stop(); if (sub || lx === null) { lx = to; lenteEl.style.setProperty('--x', to); return; } lm = spring({ from: lx, to, k: 420, d: 31, eps: .003, on: x => { lx = x; lenteEl.style.setProperty('--x', x); } }); }
{ // la lente si può trascinare da una voce all'altra
  let id = null, x0, on = false, z; const pos = e => { const r = barra.getBoundingClientRect(); return clamp((e.clientX - r.left - 4 * z) / (r.width - 8 * z) * 4 - .5, -.12, 3.12); };
  barra.addEventListener('pointerdown', e => { if (e.button || os() === 'android') return; id = e.pointerId; x0 = e.clientX; on = false; z = scala(); });
  addEventListener('pointermove', e => { if (e.pointerId !== id) return; if (!on && Math.abs(e.clientX - x0) < 6) return; if (!on) { on = true; lm?.stop(); barra.setPointerCapture(id); lenteEl.classList.add('viva'); } lx = pos(e); lenteEl.style.setProperty('--x', lx); });
  const su = e => { if (e.pointerId !== id) return; id = null; lenteEl.classList.remove('viva'); if (on) { tab(TAB[clamp(Math.round(lx), 0, 3)][0]); lente(); barra.addEventListener('click', q => q.stopPropagation(), { capture: true, once: true }); setTimeout(() => on = false); } }; addEventListener('pointerup', su); addEventListener('pointercancel', su);
}
function tab(k) {
  barra.classList.remove('raccolta'); sPrima = 0; if (k === S.tab) { const sc = k === 'stazioni' ? $('.scorri', pages[S.i]) : $(`#v-${k} .scorri`); sc?.scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' }); if (k === 'mappa') { foglioA(false); centro(); } segna(); return; }
  ferma(); S.tab = k; app.dataset.tab = k; if (k === 'mappa') mappa(); else if (k === 'avvisi') avvisi(); else if (k === 'altro') altro();
  TAB.forEach(([t]) => { const v = $('#v-' + t), su = t === k; v.classList.toggle('su', su); v.inert = !su; }); segna(); lente(); visibile(); if (k === 'stazioni') { root.dataset.umore = umore(livello(ST[S.i])); scorre($('.scorri', pages[S.i]).scrollTop, true); } else root.dataset.umore = 'neutro'; if (k === 'mappa') { mettiF(alto()); }
}
const segna = () => tb.forEach(b => b.dataset.tab === S.tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));

/* ---------- fogli e messaggi ---------- */
const strati = $('#strati');
function foglioSu({ titolo, corpo, azione, classe = '' }) {
  const prima = document.activeElement; strati.innerHTML = `<div class="fondo"></div><div class="foglio-su ${classe}" role="dialog" aria-modal="true" aria-label="${titolo}"><div class="testa"><i class="man"></i><button class="tondo" data-a="indietro" aria-label="Chiudi">${ic('x', 22)}</button><h2 tabindex="-1">${titolo}</h2><span></span></div><div class="in">${corpo}</div>${azione ? `<button class="cta" id="fai">${azione[0]} ${ic(azione[1], 22)}</button>` : ''}</div>`;
  const f = $('.foglio-su'), z0 = $('.fondo'), h = f.offsetHeight + 30; let y = h, m; const metti = v => { y = v; f.style.transform = `translate3d(0,${v}px,0)`; z0.style.opacity = clamp(1 - v / h, 0, 1); }; metti(h); const altri = $$('.vista,#barra', app).filter(e => !e.inert); altri.forEach(e => e.inert = true);
  m = spring({ from: h, to: 0, k: 280, d: 30, on: metti }); setTimeout(() => $('h2', f)?.focus({ preventScroll: true }), 30);
  const via = (v = 0) => { m.stop(); altri.forEach(e => e.inert = false); f.style.pointerEvents = 'none'; m = spring({ from: y, to: h, v, k: 300, d: 34, on: metti, done: () => { if ($('.foglio-su') === f) strati.innerHTML = ''; } }); prima?.focus?.({ preventScroll: true }); }; entra(() => via());
  z0.addEventListener('click', indietro); $('#fai', f)?.addEventListener('click', azione?.[2]);
  let id = null, y0, a, tr, z; const te = $('.testa', f); te.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; id = e.pointerId; te.setPointerCapture(id); y0 = e.clientY; a = y; z = scala(); tr = tracker(); m.stop(); }); te.addEventListener('pointermove', e => { if (e.pointerId !== id) return; let v = a + (e.clientY - y0) / z; if (v < 0) v = rubber(v, 90); tr.add(v); metti(v); });
  const su = e => { if (e.pointerId !== id) return; id = null; const v = tr.v; if (y + v * .2 > h * .4) { chiudiDa(); via(v); } else m = spring({ from: y, to: 0, v, k: 300, d: 32, on: metti }); }; te.addEventListener('pointerup', su); te.addEventListener('pointercancel', su);
}
function condividi() { const s = ST[S.i], l = livello(s); foglioSu({ titolo: 'Condividi', classe: 'cond', corpo: `<div class="ante ${umore(l)}"><img src="${SP[s.liv]}" width="84" height="84" alt=""><div><b>${s.nome}</b><p>${l < 0 ? 'In attesa dei primi dati' : `${LEV[l].n} alle 17:00, PM2.5 a ${s.h.pm25[23]} µg/m³`}</p></div></div><div class="canali">${[['msg', 'Messaggi'], ['mail', 'Email'], ['link', 'Copia link']].map(([i, n]) => `<button data-canale="${n}"><span>${ic(i, 26)}</span>${n}</button>`).join('')}</div>` }); }
function segnala() { const s = ST[S.i], [, k] = worst(s), h = s.h[k]; foglioSu({ titolo: 'Avvisa l’ufficio', classe: 'segn', corpo: `<div class="lettera"><p>A <b>Ufficio traffico, Borgo Arno</b></p><p>In ${s.nome} ${pol(k)[1]} è a <b>${h[23]} µg/m³</b>, livello ${LEV[lev(k, h[23])].n.toLowerCase()}. Alle 13 era a ${h[19]}.</p><div class="mini">${h.slice(12).map(v => `<i style="height:${v / Math.max(...h) * 100}%;background:${LEV[lev(k, v)].c}"></i>`).join('')}</div></div>`, azione: ['Invia la segnalazione', 'send', () => { indietro(); nota('Segnalazione inviata'); }] }); }
function nota(t) { const n = $('#nota'); n.innerHTML = `${ic('check', 20)}<b>${t}</b>`; n.classList.add('su'); clearTimeout(n._t); n._t = setTimeout(() => n.classList.remove('su'), 2600); }

/* ---------- gesto indietro dal bordo ---------- */
{ let id = null, x0, lato, on, z, tr, y; const fr = $('#indietro');
  app.addEventListener('pointerdown', e => { if (S.modo === 'casa' || strati.firstChild || e.button) return; const r = app.getBoundingClientRect(); z = scala(); const x = (e.clientX - r.left) / z; lato = x < 26 ? 1 : os() === 'android' && x > W() - 26 ? -1 : 0; if (!lato) return; id = e.pointerId; x0 = e.clientX; y = (e.clientY - r.top) / z; on = false; tr = tracker(); e.stopPropagation(); app.setPointerCapture(id); }, true);
  app.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const d = Math.max(0, (e.clientX - x0) * lato / z); if (!on && d < 8) return; on = true; qm?.stop(); const t = clamp(d / (W() * .9), 0, 1), q = 1 - (os() === 'android' ? t * .35 : t); tr.add(q); setQ(q); if (os() === 'android') { fr.style.cssText = `${lato > 0 ? 'left' : 'right'}:0;top:${y - 24}px;opacity:${clamp(d / 40, 0, 1)};transform:translateX(${lato * Math.min(18, d * .3)}px) scaleX(${lato})`; fr.innerHTML = ic('back', 22); } });
  const su = e => { if (e.pointerId !== id) return; id = null; fr.style.opacity = 0; if (!on) return; const v = tr.v, passa = os() === 'android' ? S.q < .86 : S.q + v * .15 < .6; if (passa) { chiudiDa(); chiudi(v); } else qm = spring({ from: S.q, to: 1, v, k: 200, d: 27, eps: .004, on: setQ }); }; app.addEventListener('pointerup', su); app.addEventListener('pointercancel', su);
}

/* ---------- tocchi ---------- */
const azioni = { indietro, dentro: () => apri('dentro'), condividi, segnala, nuovoavviso: nuovoAvviso, gioca, nuova: () => { if (S.tab !== 'stazioni') tab('stazioni'); requestAnimationFrame(() => apri('nuova')); }, passo2: () => disegnaNuova(2), passo3: () => disegnaNuova(3), collega, calibra: () => { indietroTutto(); S.i = ST.findIndex(s => s.id === 'polo'); tab('stazioni'); mostra(S.i); apri('dentro'); } };
const indietroTutto = () => { while (pila.length) { pila.pop()(); if (storia && history.state?.n) { salta++; history.back(); } } };
app.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.a) return azioni[d.a]?.(); if (d.tab) { buzz(); return tab(d.tab); } if (b.classList.contains('vuoto')) return apri('dentro'); if (b.classList.contains('prec')) return vai(S.i - 1); if (b.classList.contains('succ')) return vai(S.i + 1);
  if (d.k) { ST[S.i].k = d.k; buzz(); aggiorna(S.i); return; }
  if (d.vista) { S.vista = d.vista; buzz(); gl?.level(); if (d.vista !== 'fuori') gl?.pose({ ry: d.vista === 'sensori' ? .1 : -.2 }); disegnaDentro(); posa(); return; } if (d.parte) { S.parte[S.vista] = d.parte; buzz(); disegnaDentro(); return; }
  if (d.liv) { buzz(); gl?.liv(livOf(d.liv).c); $$('[data-liv]', dentro).forEach(x => x.setAttribute('aria-pressed', x === b)); if (S.modo === 'nuova') N.liv = d.liv; else { ST[S.i].liv = d.liv; const m = $(`[data-pin="${ST[S.i].id}"] img`); if (m) m.src = SP[d.liv]; } return; }
  if (d.pin) { if (scelto === d.pin) return apriStazione(d.pin); scelto = d.pin; buzz(); oraMappa(mOra); foglioA(false); return centro(false, d.pin); } if (d.riga) { $('#avviso-sistema').classList.remove('su'); if (strati.firstChild || S.modo !== 'casa') indietroTutto(); return apriStazione(d.riga); }
  if (d.regola) { const r = regole[d.regola]; r.on = !r.on; b.setAttribute('aria-checked', r.on); buzz(); return; } if (d.classe) { const on = root.classList.toggle(d.classe); b.setAttribute('aria-checked', on); lente(true); return; } if (d.canale) { indietro(); nota(d.canale === 'Copia link' ? 'Link copiato' : `Pronto in ${d.canale}`); }
});
// Onda di Material al tocco
app.addEventListener('pointerdown', e => { if (os() !== 'android' || calm()) return; const b = e.target.closest('.cta,.riga,.tabs button,.evento,button.opz,.lista button,.tondo,.fab,.seg button,.step button,.canali button,.liv button'); if (!b) return; const r = b.getBoundingClientRect(), z = scala(), o = document.createElement('i'), d = Math.hypot(r.width, r.height) / z * 2; o.className = 'onda'; o.style.cssText = `width:${d}px;height:${d}px;left:${(e.clientX - r.left) / z - d / 2}px;top:${(e.clientY - r.top) / z - d / 2}px`; const c = document.createElement('i'); c.className = 'taglio'; c.append(o); b.append(c); setTimeout(() => c.remove(), 620); });

/* ---------- cornice sul computer ---------- */
function sistema(o) { if (o) root.dataset.os = o; $$('[data-os]').forEach(b => b !== root && b.setAttribute('aria-pressed', b.dataset.os === os())); $$('.seg.sist,#sistema').forEach(s => s.style.setProperty('--n', os() === 'ios' ? 0 : 1)); }
document.addEventListener('click', e => { const b = e.target.closest('button[data-os]'); if (b) { sistema(b.dataset.os); misura(); lx = null; lente(true); } });
const MOM = [['Sfoglia le stazioni', () => { S.i = 0; tab('stazioni'); mostra(0); }], ['Una stazione critica', () => { tab('stazioni'); vai(1); }], ['Dentro la stazione, in 3D', () => { tab('stazioni'); apri('dentro'); setTimeout(() => $('[data-vista=aperta]', dentro)?.click(), 700); }], ['La giornata sulla mappa', () => { tab('mappa'); setTimeout(() => { if (!mGioca) gioca(); }, 500); }], ['Un avviso che arriva', () => { tab('avvisi'); setTimeout(nuovoAvviso, 250); }], ['Una stazione nuova', azioni.nuova]];
$('#momenti').innerHTML = MOM.map(([n], i) => `<li><button data-m="${i}">${n}</button></li>`).join(''); $('#momenti').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; indietroTutto(); setTimeout(MOM[b.dataset.m][1], calm() ? 0 : 120); });
function misura() {
  if (!root.classList.contains('vero')) { const w = os() === 'ios' ? 402 : 412, h = os() === 'ios' ? 874 : 892, solo = root.classList.contains('solo'), z = Math.min(1.15, (innerHeight - (solo ? 28 : 48)) / (h + 24), (innerWidth - 24) / (w + 24)); root.style.setProperty('--w', w + 'px'); root.style.setProperty('--h', h + 'px'); root.style.setProperty('--z', z.toFixed(4)); }
  if (track) { mostra(S.i, false); if (S.modo !== 'casa') mostra(S.i, true); } if (mappaFatta && S.tab === 'mappa') { mettiF($('.foglio', vMappa).classList.contains('aperto') ? 0 : alto()); const [a, b, c, d] = limiti(); mettiM(clamp(mx, a, b), clamp(my, c, d)); } if (gl) { gl.size(); posa(true); } lente(true);
}
let rt; addEventListener('resize', () => { cancelAnimationFrame(rt); rt = requestAnimationFrame(misura); });

/* ---------- avvio ---------- */
costruisci(); segna(); sistema(); misura(); root.classList.add('pronto');
const dopo = f => 'requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 500 }) : setTimeout(f, 120); requestAnimationFrame(() => dopo(avvia3D));
window.__app = { S, tab, apri, indietro, vai, nuovoAvviso, mostra, ST, posa: () => posa(true) };
