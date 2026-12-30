// Molla interrompibile: parte dalla velocità del dito e si può riprendere a metà corsa.
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export function spring({ from, to, v = 0, k = 300, d = 32, on, done, eps = .4 }) {
  let x = from, last = performance.now(), id = 0, live = true; const calm = still || document.documentElement.classList.contains('calmo');
  if (calm) { on(to); done?.(); return { stop() { }, get x() { return to; } }; }
  const f = now => { if (!live) return; let dt = Math.min(.05, (now - last) / 1000); last = now;
    while (dt > 0) { const h = Math.min(dt, .004); v += (-k * (x - to) - d * v) * h; x += v * h; dt -= h; }
    if (Math.abs(x - to) < eps && Math.abs(v) < eps * 12) { live = false; on(to); done?.(); return; } on(x); id = requestAnimationFrame(f); };
  id = requestAnimationFrame(f); return { stop() { live = false; cancelAnimationFrame(id); }, get x() { return x; } };
}
// Resistenza oltre il bordo
export const rubber = (x, dim) => { const s = Math.sign(x), a = Math.abs(x); return s * (1 - 1 / (a * .55 / dim + 1)) * dim; };
// Velocità degli ultimi 90 ms, in px al secondo
export function tracker() { let p = []; return { add(x) { const t = performance.now(); p.push([t, x]); while (p.length > 2 && t - p[0][0] > 90) p.shift(); }, get v() { if (p.length < 2) return 0; const a = p[0], b = p[p.length - 1]; if (performance.now() - b[0] > 80) return 0; return (b[1] - a[1]) / Math.max(1, b[0] - a[0]) * 1000; } }; }
