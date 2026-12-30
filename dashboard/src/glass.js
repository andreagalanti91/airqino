// Movimento e ottica in stile Liquid Glass. Linee guida: developer.apple.com/design/human-interface-guidelines (Materials, Tab bars)
const still = matchMedia('(prefers-reduced-motion:reduce)'), phone = matchMedia('(max-width:760px),(max-height:500px) and (pointer:coarse)');

/* Capsula che scorre sotto la voce scelta: una molla, attiva solo mentre si muove */
export function capsule(box, sel) {
  const el = document.createElement('i'); el.className = 'cap'; el.ariaHidden = 'true'; box.prepend(el);
  const p = { x: 0, w: 0, vx: 0, vw: 0 }, t = { x: 0, w: 0 }; let raf = 0, last = 0, set = false;
  const paint = () => { const s = Math.min(.2, Math.abs(p.vx) / 7000); el.style.width = p.w + 'px'; el.style.transform = `translateX(${p.x}px) scale(${1 + s},${1 - s * .55})`; };
  const step = now => {
    let dt = Math.min(.034, (now - last) / 1000 || .016); last = now;
    for (; dt > 0; dt -= .004) { const h = Math.min(dt, .004); p.vx += ((t.x - p.x) * 420 - p.vx * 31) * h; p.x += p.vx * h; p.vw += ((t.w - p.w) * 420 - p.vw * 36) * h; p.w += p.vw * h; }
    if (Math.abs(t.x - p.x) + Math.abs(t.w - p.w) < .2 && Math.abs(p.vx) + Math.abs(p.vw) < 6) { snap(); raf = 0; return; }
    paint(); raf = requestAnimationFrame(step);
  };
  const snap = () => { p.x = t.x; p.w = t.w; p.vx = p.vw = 0; paint(); };
  const to = (x, w) => { t.x = x; t.w = w; if (!set || still.matches) { set = true; snap(); } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
  const at = a => to(a.offsetLeft, a.offsetWidth);
  const place = now => { const a = [...box.querySelectorAll(sel)].find(e => e.offsetWidth); if (!a) { set = false; el.style.opacity = 0; return; } el.style.opacity = 1; if (now) { cancelAnimationFrame(raf); raf = 0; set = false; } at(a); };
  new ResizeObserver(() => { if (!raf) place(true); else place(); }).observe(box);
  return { place, to, at, el };
}

/* Barra delle pagine: si può toccare o trascinare la capsula da una voce all'altra */
export function tabBar(nav) {
  const c = capsule(nav, 'a[aria-current]'), all = [...nav.querySelectorAll('a')]; let links = all;
  const vis = () => links = all.filter(a => a.offsetWidth); let d = null, block = false;
  const near = x => { const r = nav.getBoundingClientRect(); return links.reduce((a, b) => Math.abs(b.offsetLeft + b.offsetWidth / 2 - (x - r.left)) < Math.abs(a.offsetLeft + a.offsetWidth / 2 - (x - r.left)) ? b : a); };
  const mark = a => links.forEach(l => l.classList.toggle('near', l === a));
  all.forEach(l => l.draggable = false);
  nav.addEventListener('pointerdown', e => { if (e.button || !phone.matches) return; vis(); const a = near(e.clientX); d = { id: e.pointerId, x: e.clientX, a, mv: false }; block = false; nav.classList.add('press'); mark(a); c.at(a); });
  nav.addEventListener('pointermove', e => {
    if (!d || e.pointerId !== d.id) return; if (!d.mv && Math.abs(e.clientX - d.x) < 7) return; if (!d.mv) { d.mv = true; nav.setPointerCapture(e.pointerId); }
    const r = nav.getBoundingClientRect(), w = d.a.offsetWidth, a = near(e.clientX); if (a !== d.a) { d.a = a; mark(a); } c.to(Math.max(links[0].offsetLeft, Math.min(links.at(-1).offsetLeft, e.clientX - r.left - w / 2)), w);
  });
  const end = ok => e => { if (!d || e.pointerId !== d.id) return; const { a, mv } = d; d = null; nav.classList.remove('press'); mark(null); if (ok && mv) { block = true; setTimeout(() => block = false, 60); if (a.hasAttribute('aria-current')) c.place(); else location.hash = a.hash; } else setTimeout(() => c.place(), ok ? 80 : 0); };
  nav.addEventListener('pointerup', end(true)); nav.addEventListener('pointercancel', end(false)); nav.addEventListener('click', e => { if (block) { e.preventDefault(); block = false; } }, true);

  /* Scorrendo in giù la barra si raccoglie, tornando su si riapre */
  let y0 = scrollY; addEventListener('scroll', () => { const y = Math.max(0, scrollY), dy = y - y0; if (y < 60 || dy < -8) { nav.classList.remove('min'); y0 = y; } else if (dy > 28) { if (!d) nav.classList.add('min'); y0 = y; } else if (dy < 0) y0 = Math.min(y0, y + 8); }, { passive: true });

  /* Sopra il fondo scuro del prodotto il vetro diventa scuro, così le voci restano leggibili */
  let io; const on = new Set(), watch = () => { io?.disconnect(); on.clear(); nav.classList.remove('dk'); if (!phone.matches) return; io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? on.add(e.target) : on.delete(e.target)); nav.classList.toggle('dk', on.size > 0); }, { rootMargin: `-${Math.max(0, innerHeight - 62)}px 0px -30px 0px` }); document.querySelectorAll('.hero .dz').forEach(e => io.observe(e)); };
  document.querySelectorAll('.hero').forEach(h => { const z = document.createElement('i'); z.className = 'dz'; h.append(z); });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(watch, 150); }); watch();
  lens(nav);
  return { place: () => { nav.classList.remove('min'); y0 = 0; c.place(); } };
}

/* Rifrazione sul bordo: solo Chromium sa piegare lo sfondo con un filtro SVG, altrove resta il vetro sfocato */
function lens(nav) {
  if (!window.chrome || (navigator.hardwareConcurrency || 8) < 4) return;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('width', 0); svg.setAttribute('height', 0); svg.style.position = 'absolute'; svg.ariaHidden = 'true';
  svg.innerHTML = '<filter id="lens" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" x="0" y="0" color-interpolation-filters="sRGB"><feImage preserveAspectRatio="none" x="0" y="0" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" xChannelSelector="R" yChannelSelector="G"/></filter>'; document.body.append(svg);
  const f = svg.firstChild, im = f.children[0], dm = f.children[1], cv = document.createElement('canvas'), g = cv.getContext('2d'); let t, key = '';
  const draw = () => {
    const w = nav.offsetWidth, h = nav.offsetHeight; if (!phone.matches || !w) { nav.classList.remove('lens'); return; } if (key === w + 'x' + h) return; key = w + 'x' + h; cv.width = w; cv.height = h;
    const o = g.createImageData(w, h), r = h / 2, B = r * .8, M = 26;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const cx = Math.max(r, Math.min(w - r, x + .5)), dx = x + .5 - cx, dy = y + .5 - r, l = Math.hypot(dx, dy) || 1, k = Math.max(0, 1 - (r - l) / B), m = Math.min(1, k * k), i = (y * w + x) * 4; o.data[i] = 127.5 - dx / l * m * 127; o.data[i + 1] = 127.5 - dy / l * m * 127; o.data[i + 2] = 128; o.data[i + 3] = 255; }
    g.putImageData(o, 0, 0); for (const e of [f, im]) { e.setAttribute('width', w); e.setAttribute('height', h); } im.setAttribute('href', cv.toDataURL()); dm.setAttribute('scale', M * 2); nav.classList.add('lens');
  };
  new ResizeObserver(() => { clearTimeout(t); t = setTimeout(draw, 160); }).observe(nav);
}
