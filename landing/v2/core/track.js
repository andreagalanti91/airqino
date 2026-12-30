// Un unico percorso continuo: ogni valore è una curva cubica monotona (C1) sulla corsa dell'intera pagina.
// Nessun tratto fermo tra le sezioni, nessuna oscillazione oltre i punti chiave.
export function createTrack(keys, defaults) {
  const names = Object.keys(defaults); let X = [], C = {};
  const last = { ...defaults };
  const raw = keys.map(([sel, at, v, m]) => { Object.assign(last, v); return { el: document.querySelector(sel), at, v: { ...last }, m: m || null }; });
  function measure(mobile, vh = innerHeight) {
    const ml = {}; X = [];
    raw.forEach((k, i) => { const r = k.el.getBoundingClientRect(); let x = r.top + scrollY + k.at * r.height - vh / 2; x = Math.max(0, x); if (i && x <= X[i - 1]) x = X[i - 1] + 1; X.push(x); });
    const max = document.documentElement.scrollHeight - vh; if (X.at(-1) > max) { const f = max / X.at(-1); if (f > .97) X[X.length - 1] = Math.max(max, X.at(-2) + 1); }
    const n = X.length;
    for (const k of names) {
      const y = raw.map(r => { if (mobile && r.m && k in r.m) ml[k] = r.m[k]; return mobile && k in ml ? ml[k] : r.v[k]; });
      if (k === 'ry' && mobile) { const e = n - 3, a0 = y[0], g = (y[e] - a0) / (X[e] - X[0]); for (let i = 1; i < e; i++) y[i] = y[i] * .35 + (a0 + g * (X[i] - X[0])) * .65; }
      const h = [], d = [], s = Array(n).fill(0);
      for (let i = 0; i < n - 1; i++) { h[i] = X[i + 1] - X[i]; d[i] = (y[i + 1] - y[i]) / h[i]; }
      for (let i = 1; i < n - 1; i++) if (d[i - 1] * d[i] > 0) { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; s[i] = (a + b) / (a / d[i - 1] + b / d[i]); }
      s[0] = d[0]; s[n - 1] = d[n - 2] || 0; C[k] = { y, s, d, h };
    }
  }
  function at(x, out = {}) {
    let i = 0; const n = X.length; x = Math.min(Math.max(x, X[0]), X[n - 1]); while (i < n - 2 && x > X[i + 1]) i++;
    const h = X[i + 1] - X[i], t = (x - X[i]) / h, t2 = t * t, t3 = t2 * t, a = 2 * t3 - 3 * t2 + 1, b = t3 - 2 * t2 + t, c = -2 * t3 + 3 * t2, e = t3 - t2;
    for (const k of names) { const { y, s } = C[k]; out[k] = a * y[i] + b * h * s[i] + c * y[i + 1] + e * h * s[i + 1]; }
    return out;
  }
  return { measure, at, names, get X() { return X; } };
}
export const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); };
// espande { bg:'#abc' } in bgR,bgG,bgB
export const col = (p, h) => { const [r, g, b] = rgb(h); return { [p + 'R']: r, [p + 'G']: g, [p + 'B']: b }; };
export const css = (o, p) => { const f = v => { v = Math.max(0, Math.min(1, v)); return Math.round(255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055)); }; return `rgb(${f(o[p + 'R'])} ${f(o[p + 'G'])} ${f(o[p + 'B'])})`; };
