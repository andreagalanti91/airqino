// Risoluzione adattiva del 3D: se la media dei fotogrammi resta lenta, scende di un gradino alla volta.
// Se scendere non aiuta (il limite non è la scheda grafica, o lo schermo è a 30 Hz) torna alla nitidezza di prima.
export function adapt(apply, slow = .0215) {
  const S = [1, .8, .64, .52]; let sum = 0, n = 0, i = 0, base = 0, ref = 0, off = false;
  return dt => {
    if (off || !(dt > 0) || dt > .2) { sum = n = 0; return; } sum += dt; if (++n < 40) return; const m = sum / n; sum = n = 0;
    if (ref && m < ref * .92) { base = i; ref = 0; }
    if (m <= slow) return;
    if (ref && i - base >= 2 || i === S.length - 1) { if (ref) apply(S[i = base]); off = true; return; }
    ref ||= m; apply(S[++i]);
  };
}
