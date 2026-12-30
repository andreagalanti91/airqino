import Lenis from 'lenis';
import filmUrl from '../assets/film2.mp4?inline';
export const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const mobile = () => innerWidth <= 760;
if (still) document.documentElement.classList.add('still');
// valori dalla tabella pubblicata su airqino.it/device
export const GAS = [
  { n: 'PM2.5', t: 'Polveri fini. Arrivano in profondità nei polmoni e nascono soprattutto da combustione e traffico.', s: 'Contatore ottico', r: '0–1000 µg/m³' },
  { n: 'PM10', t: 'Polveri più grandi: usura di freni e gomme, cantieri, suolo sollevato dal vento.', s: 'Contatore ottico', r: '0–1000 µg/m³' },
  { n: 'NO<sub>2</sub>', t: 'Biossido di azoto. È il segno del traffico: sale vicino alle strade e nelle ore di punta.', s: 'Semiconduttore MOS', r: '0–5000 µg/m³' },
  { n: 'O<sub>3</sub>', t: 'Ozono. Si forma con il sole a partire da altri inquinanti e d’estate raggiunge i valori più alti.', s: 'Semiconduttore MOS', r: '0–1000 µg/m³' },
  { n: 'CO', t: 'Monossido di carbonio. Viene dalle combustioni incomplete di motori e impianti.', s: 'Semiconduttore MOS' },
  { n: 'VOC', t: 'Composti organici volatili: solventi, vernici, carburanti, processi industriali.', s: 'Semiconduttore MOS', r: '0–1000 µg/m³' },
  { n: 'CO<sub>2</sub>', t: 'Anidride carbonica, il principale gas climalterante.', s: 'Infrarosso NDIR', r: '0–2000 ppm' },
];
export const LIVREE = [
  { n: 'Originale', dome: '#e8e9eb', r: ['#e8e9eb', '#e8e9eb', '#e8e9eb'] },
  { n: 'Tricolore', dome: '#e8e9eb', r: ['#c8283c', '#e8e9eb', '#12804a'] },
  { n: 'Cotto', dome: '#eaddcb', r: ['#b4532f', '#c96f45', '#dc9468'] },
  { n: 'Laguna', dome: '#dbe8e7', r: ['#0f5c6e', '#2b8a98', '#7dc0c4'] },
  { n: 'Bosco', dome: '#e3e6d6', r: ['#2f5a3a', '#5d8a4e', '#a2b86a'] },
];
export function setup({ pinned = false } = {}) {
  let lenis; const goTo = y => lenis ? lenis.scrollTo(y, { duration: 1.6, easing: t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2 }) : scrollTo(0, y);
  if (!still) lenis = new Lenis({ lerp: .085, wheelMultiplier: .9 });
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const t = document.getElementById(a.hash.slice(1)); if (!t) return; e.preventDefault(); goTo(t.getBoundingClientRect().top + scrollY - (+t.dataset.off || 0) * innerHeight); t.tabIndex = -1; t.focus({ preventScroll: true }); });
  // comparsa dei contenuti: una volta sola, mai legata al prodotto
  if (!still) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' }); $$('[data-in]').forEach(e => io.observe(e)); }
  // barra: tono della sezione sotto
  const nav = $('#nav'), secs = $$('[data-tone]'); let py = scrollY;
  const onS = () => { const y = scrollY, s = secs.filter(s => s.getBoundingClientRect().top <= 40).pop(); nav.classList.toggle('top', y < innerHeight * .12); nav.classList.toggle('dark', s?.dataset.tone === 'dark'); nav.classList.toggle('solid', !!s?.closest('.flow')); if (Math.abs(y - py) > 6) { nav.classList.toggle('away', !pinned && y > py && !!s?.closest('.flow')); py = y; } };
  addEventListener('scroll', onS, { passive: true }); onS();
  const vid = $('#film video');
  if (vid && !still) new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!vid.src) vid.src = filmUrl; vid.play().catch(() => { }); } else vid.pause(); }, { rootMargin: '30% 0px' }).observe(vid);
  const form = $('#form'), stat = $('#fstat');
  const check = i => { const ok = i.checkValidity(); i.closest('.f').classList.toggle('bad', !ok); i.setAttribute('aria-invalid', !ok); return ok; };
  $$('[required]', form).forEach(i => { i.addEventListener('blur', () => i.value && check(i)); i.addEventListener('input', () => i.closest('.f').classList.contains('bad') && check(i)); });
  form.addEventListener('submit', e => {
    e.preventDefault(); const bad = $$('[required]', form).filter(i => !check(i)); if (bad.length) { bad[0].focus(); return; }
    const d = new FormData(form), body = `Ente o azienda: ${d.get('ente')}\nEmail: ${d.get('email')}\nDove: ${d.get('dove')}\nPunti da coprire: ${d.get('punti')}\n\n${d.get('msg')}`;
    stat.textContent = 'Richiesta pronta. Controllala nella tua email e premi invia.';
    location.href = `mailto:info@tea-group.it?subject=${encodeURIComponent('Richiesta preventivo AirQino')}&body=${encodeURIComponent(body)}`;
  });
  return { lenis, goTo };
}
// Ciclo di disegno: la scena è funzione pura dello scorrimento, più un filo di inerzia per il tocco.
export function loop({ lenis, track, draw, cover }) {
  let spin = 0, sv = 0, drag = null, x = scrollY, tx = 0, ty = 0, px = 0, py = 0, lt = 0, last = -1, dirty = 3, live = false; const S = {};
  if (!still && matchMedia('(pointer:fine)').matches) addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; dirty = 2; }, { passive: true });
  /* Trascinando si gira la stazione; al rilascio torna da sola sul percorso dello scorrimento */
  const free = e => !e.target.closest('a,button,input,textarea,label,form,p,h1,h2,h3,dl,li,article,.flow,footer,#nav') && !cover?.(scrollY);
  addEventListener('pointerdown', e => { if (e.button || !free(e)) return; drag = { id: e.pointerId, x: e.clientX }; if (e.pointerType === 'mouse') { e.preventDefault(); document.documentElement.classList.add('grab'); } });
  addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const d = (e.clientX - drag.x) * .009; drag.x = e.clientX; spin += d; sv = d * 60; dirty = 2; }, { passive: true });
  const end = () => { if (!drag) return; drag = null; document.documentElement.classList.remove('grab'); spin -= Math.round(spin / (2 * Math.PI)) * 2 * Math.PI; }; addEventListener('pointerup', end); addEventListener('pointercancel', end);
  const f = now => {
    requestAnimationFrame(f); lenis?.raf(now); const dt = Math.min(.05, (now - lt) / 1000); lt = now;
    const k = still || window.__snap ? 1 : 1 - Math.exp(-dt * 16); x += (scrollY - x) * k; if (Math.abs(scrollY - x) < .05) x = scrollY;
    const q = 1 - Math.exp(-dt * 4); px += (tx - px) * q; py += (ty - py) * q;
    if (!drag && (spin || sv)) { sv += (-14 * spin - 7.5 * sv) * dt; spin += sv * dt; if (Math.abs(spin) + Math.abs(sv) < .002) spin = sv = 0; }
    const moving = spin || x !== last || Math.abs(tx - px) + Math.abs(ty - py) > .002; if (!moving && !live && dirty <= 0) return; if (cover?.(x)) { last = x; dirty = 3; return; }
    if (moving) dirty = 3; else dirty--; last = x; track.at(x, S); S.ry += spin; const l = draw(S, now / 1000, { px, py, x, dt }); live = !still && !!l;
  };
  requestAnimationFrame(f); return { wake: () => { dirty = 3; } };
}
