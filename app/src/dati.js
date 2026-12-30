import ST from './stazioni.json';
export { ST };
export const LEV = [
  { k: 'buona', n: 'Buona', c: '#2fb3b0', t: '#7fe9ee' }, { k: 'discreta', n: 'Discreta', c: '#2f9e6e', t: '#7ff0b8' }, { k: 'moderata', n: 'Moderata', c: '#e0a62b', t: '#ffcf6b' },
  { k: 'scarsa', n: 'Scarsa', c: '#df5138', t: '#ff8a63' }, { k: 'molto', n: 'Molto scarsa', c: '#96163f', t: '#ff6d9a' }, { k: 'estrema', n: 'Estremamente scarsa', c: '#6d2a86', t: '#d08cf0' },
];
// limiti superiori dell'indice europeo EEA, µg/m³
export const LIM = { pm25: [5, 15, 50, 90, 140], pm10: [15, 45, 120, 195, 270], no2: [10, 25, 60, 100, 150], o3: [60, 100, 120, 160, 180] };
export const POL = [['pm25', 'PM2.5', 'PM2.5', 'Polveri fini'], ['pm10', 'PM10', 'PM10', 'Polveri'], ['no2', 'NO<sub>2</sub>', 'NO₂', 'Biossido di azoto'], ['o3', 'O<sub>3</sub>', 'O₃', 'Ozono']];
export const KEYS = POL.map(p => p[0]);
export const lev = (k, v) => { const i = LIM[k].findIndex(m => v <= m); return i < 0 ? 5 : i; };
export const worst = (s, i = 23) => KEYS.reduce((a, k) => { const l = lev(k, s.h[k][i]); return l > a[0] ? [l, k] : a; }, [-1, '']);
export const hour = i => (18 + i) % 24;
export const num = v => String(v).replace('.', ',');
export const LIV = [
  { k: 'orig', n: 'Bianca', c: ['#e8e9eb', '#e8e9eb', '#e8e9eb', '#e8e9eb'] }, { k: 'tri', n: 'Tricolore', c: ['#c8283c', '#e8e9eb', '#12804a', '#e8e9eb'] },
  { k: 'cotto', n: 'Cotto', c: ['#b4532f', '#c96f45', '#dc9468', '#eaddcb'] }, { k: 'laguna', n: 'Laguna', c: ['#0f5c6e', '#2b8a98', '#7dc0c4', '#dbe8e7'] }, { k: 'bosco', n: 'Bosco', c: ['#2f5a3a', '#5d8a4e', '#a2b86a', '#e3e6d6'] },
];
export const livOf = k => LIV.find(l => l.k === k);
