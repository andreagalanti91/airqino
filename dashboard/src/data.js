// Dati di esempio, generati in modo deterministico. Nessun valore è una misura reale.
export const NOW = new Date(2027, 0, 13, 17); // ultima ora mostrata
export const H = 24 * 760; // ore generate, l'ultima è NOW
export const ST = [
  { id: 'marconi', n: 'Viale Marconi', t: 'Traffico', x: -.06, z: .36, tr: 1.32, pm: 1.12, o: .82, sig: 92, up: 99.4, cal: '12 nov 2026', src: 'Rete elettrica' },
  { id: 'mercato', n: 'Piazza del Mercato', t: 'Centro storico', x: .08, z: -.3, tr: 1.02, pm: 1.04, o: .92, sig: 88, up: 99.1, cal: '12 ott 2026', src: 'Rete elettrica' },
  { id: 'rodari', n: 'Scuola Rodari', t: 'Scuola', x: -.66, z: -.12, tr: .82, pm: .93, o: 1, sig: 81, up: 98.7, cal: '3 set 2026', src: 'Rete elettrica' },
  { id: 'parco', n: 'Parco Nord', t: 'Verde urbano', x: -.26, z: -.76, tr: .48, pm: .76, o: 1.12, sig: 74, up: 97.9, cal: '3 set 2026', src: 'Pannello solare' },
  { id: 'polo', n: 'Polo industriale', t: 'Industria', x: .74, z: .5, tr: 1.12, pm: 1.24, o: .86, sig: 69, up: 96.8, cal: '21 mar 2026', src: 'Rete elettrica' },
  { id: 'ospedale', n: 'Ospedale San Luca', t: 'Sanità', x: .5, z: -.5, tr: .78, pm: .9, o: 1, sig: 95, up: 99.7, cal: '18 nov 2026', src: 'Rete elettrica' },
  { id: 'ferrovia', n: 'Stazione ferroviaria', t: 'Traffico', x: .38, z: .16, tr: 1.2, pm: 1.08, o: .85, sig: 90, up: 99.2, cal: '18 nov 2026', src: 'Rete elettrica' },
  { id: 'colli', n: 'Via dei Colli', t: 'Fondo collinare', x: -.76, z: .66, tr: .36, pm: .66, o: 1.18, sig: 63, up: 97.2, cal: '7 mag 2026', src: 'Pannello solare' },
];
// lim: riferimento giornaliero 2030 (O3: valore obiettivo sulle 8 ore)
export const P = [
  { k: 'pm25', n: 'PM2.5', l: 'Polveri fini', u: 'µg/m³', d: 0, lim: 25, b: [5, 15, 50, 90, 140], s: 'Contatore ottico' },
  { k: 'pm10', n: 'PM10', l: 'Polveri', u: 'µg/m³', d: 0, lim: 45, b: [15, 45, 120, 195, 270], s: 'Contatore ottico' },
  { k: 'no2', n: 'NO₂', l: 'Biossido di azoto', u: 'µg/m³', d: 0, lim: 50, b: [10, 25, 60, 100, 150], s: 'Semiconduttore MOS' },
  { k: 'o3', n: 'O₃', l: 'Ozono', u: 'µg/m³', d: 0, lim: 120, b: [60, 100, 120, 160, 180], s: 'Semiconduttore MOS' },
  { k: 'co', n: 'CO', l: 'Monossido di carbonio', u: 'mg/m³', d: 1, s: 'Semiconduttore MOS' },
  { k: 'voc', n: 'VOC', l: 'Composti organici volatili', u: 'µg/m³', d: 0, s: 'Semiconduttore MOS' },
  { k: 'co2', n: 'CO₂', l: 'Anidride carbonica', u: 'ppm', d: 0, s: 'Infrarosso NDIR' },
  { k: 'temp', n: 'Temperatura', l: 'Temperatura', u: '°C', d: 1 },
  { k: 'rh', n: 'Umidità', l: 'Umidità relativa', u: '%', d: 0 },
];
export const PK = Object.fromEntries(P.map((p, i) => [p.k, i]));
export const LEV = [
  { n: 'Buona', c: '#2fb3b0' }, { n: 'Discreta', c: '#2f9e6e' }, { n: 'Moderata', c: '#e0a62b' },
  { n: 'Scarsa', c: '#df5138' }, { n: 'Molto scarsa', c: '#96163f' }, { n: 'Estremamente scarsa', c: '#6d2a86' },
];
export const dateAt = h => { const d = new Date(NOW); d.setHours(d.getHours() - (H - 1 - h)); return d; };
const T0 = Date.UTC(2027, 0, 13, 17) - (H - 1) * 36e5; // orologio senza ora legale, per ore e giorni regolari
export const clock = h => new Date(T0 + h * 36e5);
export const V = ST.map(() => P.map(() => new Float32Array(H)));
(() => {
  let a = 20261230; const r = () => ((a = (a * 48271) % 2147483647) / 2147483647), g = () => (r() + r() + r() + r() - 2) * 1.2;
  let syn = 0, ta = 0; const loc = ST.map(() => [0, 0, 0]);
  const bump = (h, c, w) => { let d = Math.abs(h - c); d = Math.min(d, 24 - d); return Math.exp(-d * d / (2 * w * w)); };
  // stagioni in ritardo di 14 giorni: spostando la data i valori delle ultime 24 ore restano quelli usati anche nell'app
  for (let i = 0; i < H; i++) {
    const d = clock(i - 336), h = d.getUTCHours(), wd = d.getUTCDay(), doy = (Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5;
    const win = .5 + .5 * Math.cos((doy - 12) / 365 * 2 * Math.PI), y25 = clock(i).getUTCFullYear() < 2026 ? 1.09 : 1;
    syn = syn * .985 + g() * .115; ta = ta * .985 + g() * .42;
    const we = wd === 0 ? .62 : wd === 6 ? .78 : 1, sun = Math.max(0, Math.sin((h - 6) / 13 * Math.PI)) * (h > 6 && h < 19);
    const rush = (bump(h, 8, 1.5) + 1.1 * bump(h, 18.5, 2)) * we, heat = win * (bump(h, 21, 3) + .5 * bump(h, 7, 2));
    const stag = Math.exp(syn * .62), T = 15.5 - 9.5 * win + 3.5 * (1 - win) + (sun - .35) * (4 + 5 * (1 - win)) + ta;
    ST.forEach((s, j) => {
      const L = loc[j]; for (let q = 0; q < 3; q++) L[q] = L[q] * .86 + g() * .1;
      // perturbazione della notte scorsa: ripulisce la rete; alla ferrovia resta un picco di NO₂
      const q = Math.min(1, Math.max(0, (i - (H - 19)) / 11)), fr = 1 - q * q * (3 - 2 * q) * [.52, .5, .79, .62, .4, .52, .46, .5][j], pk = j === 6 ? 1 + 1.75 * Math.exp(-((i - (H - 1)) ** 2) / 14) : 1;
      const v = V[j], put = (k, x) => v[k][i] = (k < 3 || k === 4 || k === 5 ? x * fr * (k === 2 ? pk : 1) : x);
      const pm25 = Math.max(1.5, (5.2 + 7.2 * win + 3.4 * rush * s.tr + 6.5 * heat) * s.pm * stag * Math.exp(L[0]) * y25);
      put(0, pm25); put(1, pm25 * (1.42 + .16 * rush * s.tr + .1 * L[1]) + 3 * s.tr * we);
      const no2 = Math.max(2, (6 + 7 * win + 19 * rush * (.7 + .5 * win)) * s.tr * Math.pow(stag, .55) * Math.exp(L[1]) * y25);
      put(2, no2); put(3, Math.max(3, (30 + 24 * (1 - win) + 62 * sun * (1.1 - win * .8) - no2 * .38) * s.o * Math.exp(.35 * L[2]) * (1 + .12 * (1 - win) * syn)));
      put(4, Math.max(.1, (.22 + .2 * win + .42 * rush * s.tr + .3 * heat) * Math.pow(stag, .5) * Math.exp(L[1] * .6)));
      put(5, Math.max(20, (95 + 70 * rush * s.tr + (j === 4 ? 90 * we * (h > 6 && h < 20) : 0)) * Math.exp(L[2]) * Math.pow(stag, .3)));
      put(6, 418 + 12 * win + 34 * rush * s.tr + 14 * heat + 16 * syn * .6 + 40 * L[2]);
      put(7, T - (j === 7 ? 1.8 : j === 3 ? .9 : 0) + L[0]); put(8, Math.min(98, Math.max(24, 76 - 1.35 * (T - 10) + 8 * syn + 10 * L[2] + 8 * win)));
    });
  }
})();
export const level = (p, x) => { const b = P[p].b; if (!b) return -1; let i = 0; while (i < 5 && Math.round(x) > b[i]) i++; return i; };
export const indexAt = (s, h) => { let m = 0, w = 0; for (let p = 0; p < 4; p++) { const l = level(p, V[s][p][h]), f = V[s][p][h] / P[p].b[2]; if (l > m || (l === m && f > V[s][w][h] / P[w].b[2])) { m = l; w = p; } } return { l: m, p: w }; };
export const mean = (a, f = 0, t = a.length) => { let s = 0; for (let i = f; i < t; i++) s += a[i]; return s / (t - f); };
export const net = (p, f, t) => ST.reduce((s, _, j) => s + mean(V[j][p], f, t), 0) / ST.length;
const M = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'], W = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'];
export const MES = M, two = n => String(n).padStart(2, '0');
export const fmtDay = d => `${d.getUTCDate()} ${M[d.getUTCMonth()]}`, fmtWd = d => `${W[d.getUTCDay()]} ${fmtDay(d)}`;
export const num = (x, d = 0) => x.toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d });
export const PER = [
  { k: '24h', n: '24 ore', h: 24, bin: 1 }, { k: '7g', n: '7 giorni', h: 168, bin: 6 }, { k: '30g', n: '30 giorni', h: 720, bin: 24 }, { k: '12m', n: '12 mesi', h: 8760, bin: 0 },
];
/* Intervalli del periodo: [da, a) in ore, con etichetta */
export function bins(per, end = H) {
  if (per.bin) return Array.from({ length: per.h / per.bin }, (_, i) => { const f = end - per.h + i * per.bin, c = clock(f), e = clock(f + per.bin - 1);
    return { f, t: f + per.bin, n: per.bin === 1 ? `${fmtWd(c)}, ${two(c.getUTCHours())}:00` : per.bin === 6 ? `${fmtWd(c)}, ${two(c.getUTCHours())}–${two((c.getUTCHours() + 6) % 24)}` : `24 ore fino a ${fmtDay(e)}, ${two((e.getUTCHours() + 1) % 24)}:00` }; });
  const w = 24 * 7, n = 52; return Array.from({ length: n }, (_, i) => { const f = end - w * (n - i); return { f, t: f + w, n: `sett. dal ${fmtDay(clock(f))}` }; });
}
// medie giornaliere di calendario: il 2026 intero, oppure fino a `end`
export const DAY0 = Math.round((Date.UTC(2026, 0, 1) - T0) / 36e5), DAY1 = DAY0 + 8760;
export const daily = (s, p, end = DAY1) => { const o = []; for (let f = DAY0; f < end; f += 24) o.push({ f, v: mean(V[s][p], f, Math.min(H, f + 24)) }); return o; };
/* livree e parti del prodotto */
export const LIV = [
  { k: 'orig', n: 'Originale', dome: '#e8e9eb', r: ['#e8e9eb', '#e8e9eb', '#e8e9eb'] }, { k: 'tri', n: 'Tricolore', dome: '#e8e9eb', r: ['#c8283c', '#e8e9eb', '#12804a'] },
  { k: 'cotto', n: 'Cotto', dome: '#eaddcb', r: ['#b4532f', '#c96f45', '#dc9468'] }, { k: 'laguna', n: 'Laguna', dome: '#dbe8e7', r: ['#0f5c6e', '#2b8a98', '#7dc0c4'] }, { k: 'bosco', n: 'Bosco', dome: '#e3e6d6', r: ['#2f5a3a', '#5d8a4e', '#a2b86a'] },
];
export const PART = [['base', 0, 'Base'], ['core', .3, 'Sensori'], ['dome', .9, 'Scocca'], ['fan', 0, 'Ventola'], ['low', .2, 'Lamella'], ['mid', .2, 'Lamella'], ['top', .2, 'Cappello']];
