// Tre idee per dopo: report automatici, assistente sui dati, assistenza e calibrazione.
// Prototipo: nessun modello di AI e nessun invio. I testi si compongono qui, dai dati di esempio.
import { ST, P, V, H, MES, LEV, num, mean, daily, clock, two, fmtDay, fmtWd, indexAt } from './data.js';
import { esc, still } from './charts.js';
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)], ico = n => `<svg><use href="#i-${n}"/></svg>`;
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'], GG = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
const note = t => `<p class="idea"><span class="ib">${ico('spark')}Idea</span>${t}</p>`;
const plur = (n, a, b) => `${n} ${n === 1 ? a : b}`;

/* il testo appare parola per parola, come una risposta in arrivo */
let typing = 0;
function type(el, text, done) {
  clearInterval(typing); el.setAttribute('aria-busy', 'true'); const end = () => { clearInterval(typing); el.textContent = text; el.removeAttribute('aria-busy'); done?.(); };
  if (still) return end(); const w = text.split(/(?<=\s)/); let i = 0; el.textContent = ''; const n = Math.max(1, Math.ceil(w.length / 55)); typing = setInterval(() => { if (!el.isConnected) return clearInterval(typing); el.textContent = w.slice(0, i += n).join(''); if (i >= w.length) end(); }, 24);
}
/* linea con soglia, usata nel report e nelle risposte */
function line(sets, { h = 128, lim, labs, u = '', mark }) {
  const W = Math.max(300, Math.min(640, innerWidth - 90)), L = 34, B = h - 22, mx = Math.max(lim || 0, ...sets.flatMap(s => s.v)) * 1.12, n = sets[0].v.length, x = i => L + i / (n - 1) * (W - L - 8), y = v => B - v / mx * (B - 8), st = mx > 60 ? 25 : mx > 25 ? 10 : 5; let g = '';
  for (let t = 0; t <= mx; t += st) g += `<path d="M${L} ${y(t)}H${W}" stroke="#e3e6ec"/><text x="${L - 8}" y="${y(t) + 4}" text-anchor="end">${t}</text>`;
  if (lim) g += `<path d="M${L} ${y(lim)}H${W}" stroke="#b4532f" stroke-width="1.5" stroke-dasharray="5 5"/>`;
  sets.forEach(s => g += `<path d="M${s.v.map((v, i) => `${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('L')}" fill="none" stroke="${s.c}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`);
  if (lim) sets[0].v.forEach((v, i) => { if (v > lim && n < 40) g += `<circle cx="${x(i)}" cy="${y(v)}" r="4.5" fill="#b4532f" stroke="#fff" stroke-width="2"/>`; });
  if (mark != null) g += `<circle cx="${x(mark)}" cy="${y(sets[0].v[mark])}" r="6" fill="${sets[0].c}" stroke="#fff" stroke-width="3"/>`;
  labs.forEach(([i, t]) => g += `<text x="${x(i)}" y="${h - 4}" text-anchor="${i === 0 ? 'start' : i >= n - 1 ? 'end' : 'middle'}">${t}</text>`);
  sets[0].v.forEach((v, i) => g += `<rect x="${x(i) - (W - L) / n / 2}" y="0" width="${(W - L) / n}" height="${B}" fill="transparent" data-tip="<b>${num(v)} ${u}</b> ${sets[0].t(i)}"/>`);
  return `<svg class="ln" viewBox="0 0 ${W} ${h}" role="img" aria-label="Andamento in ${u}">${g}</svg>`;
}

/* ---------- report automatici ---------- */
const R = { m: 11, tone: 'tecnico', ck: [false, false, false], signed: false, key: '' };
const TONE = [['tecnico', 'Tecnico'], ['cittadini', 'Per i cittadini'], ['breve', 'Breve']], CK = ['I valori corrispondono ai dati', 'I superamenti sono verificati', 'Il testo è stato riletto'];
function month(s, m) {
  const D = [0, 1, 2].map(p => daily(s, p).filter(d => clock(d.f).getUTCMonth() === m)), over = D.map((a, p) => a.filter(d => d.v > P[p].lim)), avg = D.map(a => mean(a.map(d => d.v))), pr = m ? [0, 1, 2].map(p => mean(daily(s, p).filter(d => clock(d.f).getUTCMonth() === m - 1).map(d => d.v))) : avg, top = D[0].reduce((a, b) => b.v > a.v ? b : a), end = D[0].at(-1).f + 24;
  return { D, over, avg, pr, top, year: daily(s, 0).filter(d => d.v > 25 && d.f < end).length };
}
function draft(s, m, tone) {
  const a = month(s, m), q = ST[s], dl = (a.avg[0] / a.pr[0] - 1) * 100, dir = Math.abs(dl) < 3 ? 'in linea con' : dl > 0 ? 'più alta di' : 'più bassa di', n = a.over[0].length, big = `${GG[clock(a.top.f).getUTCDay()]} ${clock(a.top.f).getUTCDate()} ${MESI[m]}`;
  const yr = m === 11 ? 'In tutto il 2026' : 'Da inizio anno', vs = Math.abs(dl) < 3 ? `in linea con ${MESI[m - 1]}` : `del ${num(Math.abs(dl))}% ${dir} ${MESI[m - 1]}`;
  if (tone === 'breve') return `A ${q.n}, a ${MESI[m]}, la media del PM2.5 è stata ${num(a.avg[0], 1)} µg/m³, ${vs}. ${n ? `${plur(n, 'giorno', 'giorni')} sopra 25 µg/m³.` : 'Nessun giorno sopra 25 µg/m³.'} ${yr} i giorni sono ${a.year}, il massimo dal 2030 sarà 18.`;
  if (tone === 'cittadini') return `A ${MESI[m]} l’aria di ${q.n} è stata ${a.avg[0] <= 10 ? 'buona nella maggior parte dei giorni' : a.avg[0] <= 18 ? 'discreta nella maggior parte dei giorni' : 'spesso carica di polveri sottili'}. ${n ? `In ${plur(n, 'giorno', 'giorni')} le polveri hanno superato il valore di riferimento.` : 'Le polveri non hanno mai superato il valore di riferimento.'} La giornata più difficile è stata ${big}. Nelle giornate con aria peggiore, chi ha problemi respiratori può scegliere le ore centrali per uscire.`;
  return `Nel mese di ${MESI[m]} 2026 la stazione di ${q.n} ha registrato una media di PM2.5 pari a ${num(a.avg[0], 1)} µg/m³, ${vs}. Il PM10 si è attestato a ${num(a.avg[1], 1)} µg/m³ e il biossido di azoto a ${num(a.avg[2], 1)} µg/m³. ${n ? `Il riferimento giornaliero di 25 µg/m³ per il PM2.5 è stato superato in ${plur(n, 'giorno', 'giorni')}` : 'Il riferimento giornaliero di 25 µg/m³ per il PM2.5 non è stato superato'}; il valore più alto, ${num(a.top.v, 1)} µg/m³, è di ${big}. ${yr} i giorni di superamento sono ${a.year}, rispetto ai 18 ammessi dal 2030.`;
}
function flow() {
  const all = R.ck.every(Boolean), st = R.signed ? 4 : all ? 3 : 2;
  $('#rp-flow').innerHTML = `<div class="ct"><div><h2>Dalla bozza alla firma</h2><p>L’AI scrive, un tecnico decide.</p></div></div><ol class="stp">${['Dati del mese raccolti', 'Bozza scritta dall’AI', 'Controllo del tecnico', 'Firma e invio al cliente'].map((t, i) => `<li class="${i < st ? 'ok' : i === st ? 'on' : ''}"><i>${i < st ? ico('ok') : i + 1}</i>${t}</li>`).join('')}</ol><fieldset ${R.signed ? 'disabled' : ''}><legend>Controlli prima della firma</legend>${CK.map((t, i) => `<label class="ck"><input type="checkbox" data-ck="${i}" ${R.ck[i] ? 'checked' : ''}><span></span>${t}</label>`).join('')}</fieldset><button class="btn dk" id="rp-sign" ${all && !R.signed ? '' : 'disabled'}>${R.signed ? 'Firmato' : 'Firma e invia'}</button><p class="note" role="status">${R.signed ? 'Simulazione: nessun documento è stato inviato. Cambia mese o stazione per una nuova bozza.' : all ? 'Tutto controllato, il report si può firmare.' : 'La firma si attiva dopo i tre controlli.'}</p>`;
}
export function report({ s }) {
  const v = $('#v-report'), m = R.m, a = month(s, m), q = ST[s], key = s + '-' + m + '-' + R.tone, n = a.D[0].length, L = [0, 7, 14, 21, n - 1].map(i => [i, i + 1]);
  if (!v.firstChild) {
    v.innerHTML = note('Ogni mese il sistema prepara la bozza del report e un tecnico la controlla e la firma. Qui testi e invio sono simulati.') + '<div class="grid"><div class="card w8" id="rp-doc"></div><div class="card w4" id="rp-flow"></div></div>';
    v.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.tone) { R.tone = b.dataset.tone; reset(); report(cur); } else if (b.id === 'rp-sign') { R.signed = true; flow(); $('#rp-doc .stamp').hidden = false; $('#rp-doc .txt').contentEditable = 'false'; $('#rp-flow .note').focus?.(); } });
    v.addEventListener('change', e => { if (e.target.dataset.ck) { const i = +e.target.dataset.ck; R.ck[i] = e.target.checked; flow(); $(`[data-ck="${i}"]`).focus(); } else if (e.target.id === 'rp-m') { R.m = +e.target.value; reset(); report(cur); } });
    v.addEventListener('input', e => { if (e.target.className === 'txt' && R.ck[2]) { R.ck[2] = false; flow(); } });
  }
  if (R.key && !R.key.startsWith(s + '-' + m)) reset(); cur = { s };
  $('#rp-doc').innerHTML = `<div class="rph"><label class="sel"><span class="vh">Mese</span><select id="rp-m">${[11, 10, 9, 8, 7, 6].map(i => `<option value="${i}" ${i === m ? 'selected' : ''}>${MESI[i][0].toUpperCase() + MESI[i].slice(1)} 2026</option>`).join('')}</select></label><div class="tabs" role="group" aria-label="Tono del testo">${TONE.map(([k, t]) => `<button data-tone="${k}" aria-pressed="${k === R.tone}">${t}</button>`).join('')}</div></div>
<article class="doc"><header><div><h2>Report di ${MESI[m]} 2026</h2><p>${q.n}, Comune di Borgo Arno</p></div><span class="stamp" ${R.signed ? '' : 'hidden'}>${ico('ok')}Firmato, esempio</span></header>
<dl class="kp"><div><dt>Media PM2.5</dt><dd>${num(a.avg[0], 1)}<small>µg/m³</small></dd></div><div><dt>Giorni sopra 25</dt><dd>${a.over[0].length}</dd></div><div><dt>${m === 11 ? 'In tutto il 2026' : 'Da inizio anno'}</dt><dd>${a.year}<small>su 18</small></dd></div><div><dt>Dati validi</dt><dd>${num(q.up, 1)}<small>%</small></dd></div></dl>
<h3>PM2.5, media di ogni giorno</h3>${line([{ v: a.D[0].map(d => d.v), c: '#2447c8', t: i => fmtDay(clock(a.D[0][i].f)) }], { lim: 25, labs: L, u: 'µg/m³' })}
<h3>Commento<span class="ib">${ico('spark')}Bozza AI</span></h3><p class="txt" ${R.signed ? '' : 'contenteditable="true"'} spellcheck="false" role="textbox" aria-multiline="true" aria-label="Commento, modificabile"></p></article>`;
  const t = $('#rp-doc .txt'), text = draft(s, m, R.tone); if (R.key !== key) { R.key = key; type(t, text); } else t.textContent = text; flow();
}
let cur = { s: 0 }; const reset = () => { R.ck = [false, false, false]; R.signed = false; };

/* ---------- assistente sui dati ---------- */
const dayAt = b => { const f = H - 18 - 24 * b; return [f, f + 24]; }; // ieri = 1: da mezzanotte a mezzanotte
function why(s, p) {
  const [f, t] = dayAt(1), a = V[s][p], y = mean(a, f, t), b = mean(a, f - 24, t - 24), up = ST.filter((_, j) => mean(V[j][p], f, t) > mean(V[j][p], f - 24, t - 24)).length, T = mean(V[s][7], f, t) - mean(V[s][7], f - 24, t - 24); let k = f; for (let i = f; i < t; i++) if (a[i] > a[k]) k = i;
  const rise = y > b, un = P[p].u, wide = up >= 6;
  return { q: `Perché ieri il ${P[p].n} è ${rise ? 'salito' : 'sceso'}?`, t: `Ieri a ${ST[s].n} la media del ${P[p].n} è passata da ${num(b)} a ${num(y)} ${un}, con un picco di ${num(a[k])} alle ${two(clock(k).getUTCHours())}:00. ${rise ? (wide ? `È salito in ${up} stazioni su 8, quindi la causa è probabilmente comune a tutta la città e non una fonte vicina alla stazione.` : `È salito solo in ${up} stazioni su 8, quindi conviene cercare una fonte vicina.`) : `È sceso in ${8 - up} stazioni su 8.`}${rise && T < -.4 ? ` La temperatura è scesa di ${num(-T, 1)} °C: più riscaldamento acceso e meno ricambio d’aria sono una spiegazione plausibile.` : ''}`, h: rise ? 'Ipotesi da verificare: qui mancano vento e traffico.' : '', src: [`${P[p].n}, ${ST[s].n}, ${clock(f - 24).getUTCDate()} e ${clock(f).getUTCDate()} ${MESI[clock(f).getUTCMonth()]}`, `${P[p].n}, tutte le stazioni`, `Temperatura, ${ST[s].n}`], g: line([{ v: Array.from(a.subarray(f - 24, t)), c: '#2447c8', t: i => `${fmtWd(clock(f - 24 + i))}, ${two(clock(f - 24 + i).getUTCHours())}:00` }], { labs: [[0, fmtWd(clock(f - 24))], [24, fmtWd(clock(f))], [47, '23:00']], u: un, mark: k - f + 24 }) };
}
function where() {
  const c = ST.map((q, j) => [j, daily(j, 0).filter(d => d.v > 25).length]).sort((a, b) => b[1] - a[1]), [j, n] = c[0], [j2, n2] = c[1];
  return { q: 'Quale stazione richiede più attenzione?', t: `${ST[j].n}. Nel 2026 ha avuto ${n} giorni con PM2.5 sopra 25 µg/m³, contro i 18 ammessi dal 2030. ${ST[j2].n} è a ${n2}, ${n2 > 18 ? 'anch’essa oltre' : n2 > 14 ? 'vicino alla' : 'sotto la'} soglia. In più, l’ultima verifica di ${ST[j].n} è del ${ST[j].cal}: prima di trarre conclusioni conviene controllare i sensori.`, src: ['PM2.5, medie giornaliere 2026', 'Registro verifiche'], g: `<div class="hb">${c.slice(0, 5).map(([i, v]) => `<div><span>${ST[i].n}</span><b><i style="width:${v / n * 100}%;--c:${v > 18 ? '#b4532f' : '#2447c8'}"></i></b><em>${v}</em></div>`).join('')}</div>` };
}
function year(s) {
  const Y = daily(s, 0), len = Y.length * 24, f = Y[0].f, now = mean(V[s][0], f, f + 8760), old = mean(V[s][0], f - 8760, f), d = (now / old - 1) * 100;
  const mm = (o) => Array.from({ length: 12 }, (_, m) => { const a = Y.filter(x => clock(x.f).getUTCMonth() === m); return mean(V[s][0], a[0].f - o, Math.min(H, a.at(-1).f + 24) - o); });
  return { q: 'Come va rispetto al 2025?', t: `A ${ST[s].n} la media di PM2.5 del 2026 è ${num(now, 1)} µg/m³, contro ${num(old, 1)} del 2025: ${d < 0 ? 'è scesa' : 'è salita'} del ${num(Math.abs(d))}%. ${now > 10 ? 'Resta sopra il limite annuale di 10 µg/m³ previsto dal 2030.' : 'È sotto il limite annuale di 10 µg/m³ previsto dal 2030.'}`, src: [`PM2.5, ${ST[s].n}, 2025 e 2026`], g: line([{ v: mm(0), c: '#2447c8', t: i => `${MES[i]} 2026` }, { v: mm(8760), c: '#a3abc0' }], { labs: [0, 3, 6, 9, 11].map(i => [i, MES[i]]), u: 'µg/m³' }) + '<div class="lgd"><span><i class="dot" style="--c:#2447c8"></i>2026</span><span><i class="dot" style="--c:#a3abc0"></i>2025</span></div>' };
}
function people(s) {
  const x = indexAt(s, H - 1);
  return { q: 'Scrivi un avviso per i cittadini', t: `“Oggi a ${ST[s].n} la qualità dell’aria è ${LEV[x.l].n.toLowerCase()}. ${x.l < 2 ? 'Si può stare all’aperto senza particolari attenzioni.' : 'Chi ha problemi respiratori o cardiaci eviti sforzi lunghi all’aperto.'} Ultimo aggiornamento alle 17:00.”`, h: 'Bozza: va riletta prima di pubblicarla.', src: [`Indice europeo, ${ST[s].n}, ore 17:00`], g: '' };
}
const A = { log: [], s: -1 }; let fallback = () => '', busy = false;
const asks = s => [why(s, 1), where(), year(s), people(s)];
const bubble = a => `<div class="me">${esc(a.q)}</div><div class="ai"><span class="ib">${ico('spark')}Assistente</span><p class="at"></p><div class="ex">${a.g || ''}${a.h ? `<p class="hy">${a.h}</p>` : ''}<div class="src"><b>Dati usati</b>${a.src.map(x => `<span>${x}</span>`).join('')}</div></div></div>`;
const down = (l, d) => { const o = { behavior: still ? 'auto' : 'smooth' }; if (getComputedStyle(l).overflowY === 'visible') d.scrollIntoView({ ...o, block: 'start' }); else l.scrollTo({ ...o, top: d.offsetTop - 12 }); };
function push(a, instant) {
  const l = $('#as-log'), d = document.createElement('div'); d.className = 'qa'; d.innerHTML = bubble(a); l.append(d); const t = $('.at', d), x = $('.ex', d), fin = () => { x.classList.add('on'); busy = false; if (!instant) down(l, d); };
  if (instant) { t.textContent = a.t; fin(); } else { busy = true; type(t, a.t, fin); down(l, d); }
}
export function ask(q, s) {
  if (busy) { clearInterval(typing); busy = false; $$('#as-log .ex').forEach(e => e.classList.add('on')); } const t = q.toLowerCase(), o = asks(s), p = /pm\s?2[.,]5/.test(t) ? 0 : /no2|no₂|biossido|azoto/.test(t) ? 2 : 1;
  const a = o.find(x => x.q === q) || (/perch|come mai/.test(t) ? why(s, p) : /attenzion|priorit|critic/.test(t) ? where() : /2025|anno scorso|rispetto/.test(t) ? year(s) : /avviso|cittadin|scriv|messaggio/.test(t) ? people(s) : { t: fallback(q), src: ['Dati della rete, gennaio 2026 – gennaio 2027'] });
  A.log.push(q); push({ ...a, q });
}
export function assistant({ s }) {
  const v = $('#v-assistente');
  if (!v.firstChild) {
    v.innerHTML = note('Si chiede in parole semplici e arriva una risposta con grafico e fonte. Qui le risposte sono simulate: regole fisse sui dati di esempio, senza un modello di AI.') + '<div class="grid"><div class="card w8" id="as-chat"><div id="as-log" tabindex="0" role="log" aria-label="Conversazione"></div><form><input type="text" aria-label="Scrivi una domanda" placeholder="Scrivi una domanda sui dati" maxlength="140" autocomplete="off"><button class="btn dk">Chiedi</button></form></div><div class="card w4" id="as-side"></div></div>';
    $('form', v).onsubmit = e => { e.preventDefault(); const i = $('input', v), q = i.value.trim(); if (q) { ask(q, cur.s); i.value = ''; } }; v.addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) ask(b.textContent.trim(), cur.s); });
  }
  cur = { s }; if (A.s !== s) { clearInterval(typing); busy = false; A.s = s; $('#as-log').innerHTML = ''; push(why(s, 1), true); }
  $('#as-side').innerHTML = `<div class="ct"><div><h2>Prova a chiedere</h2><p>${ST[s].n}</p></div></div><div class="qs">${asks(s).slice(1).concat(why(s, 0)).map(a => `<button data-q>${a.q}${ico('go')}</button>`).join('')}</div><div class="rul"><h3>Come risponde</h3><p>Cita sempre i dati usati.</p><p>Separa i fatti dalle ipotesi.</p><p>Dice quando un dato manca.</p></div>`;
}
export const setFallback = f => fallback = f;

/* ---------- assistenza e calibrazione ---------- */
const DAY = 864e5, OGGI = Date.UTC(2027, 0, 13), parse = t => { const [d, m, y] = t.split(' '); return Date.UTC(+y, MES.indexOf(m), +d); }, add6 = t => { const d = new Date(t); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 6, d.getUTCDate()); }, fmtY = t => `${fmtDay(new Date(t))} ${new Date(t).getUTCFullYear()}`;
const K = { plan: {}, tk: [{ id: 41, j: 4, t: 'Verifica dei sensori scaduta', st: 0, d: '21 set' }, { id: 40, j: 7, t: 'Segnale debole nelle ore serali', st: 1, d: '9 gen' }, { id: 38, j: 7, t: 'Verifica dei sensori scaduta', st: 0, d: '7 nov' }, { id: 36, j: 3, t: 'Pulizia del pannello solare', st: 2, d: '12 dic' }] }, TS = ['Aperto', 'In corso', 'Chiuso'];
const due = j => { const c = parse(ST[j].cal), n = add6(c), g = Math.round((n - OGGI) / DAY); return { c, n, g, k: K.plan[j] ? 'plan' : g < 0 ? 'late' : g < 75 ? 'soon' : 'ok' }; };
const CHIP = { plan: ['Programmata', '#2447c8'], late: ['Scaduta', '#b4532f'], soon: ['In scadenza', '#e0a62b'], ok: ['In regola', '#2f9e6e'] }, chip = k => `<span class="pill" style="--c:${CHIP[k][1]}"><i></i>${CHIP[k][0]}</span>`;
export function service({ s }, go) {
  const v = $('#v-assistenza');
  if (!v.firstChild) {
    v.innerHTML = note('Stato delle stazioni, scadenze, richieste e certificati in un solo posto. Qui date, richieste e certificati sono inventati.') + '<div class="grid"><div class="card w8" id="sv-tl"></div><div class="card w4 hero" id="sv-3d"><div class="hrow"><span class="live"></span></div><div class="lev"></div></div><div class="card w8" id="sv-tk"></div><div class="card w4" id="sv-ce"></div></div>';
    v.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.st) go(+b.dataset.st); else if (b.id === 'sv-go') { K.plan[cur.s] = OGGI + 14 * DAY; if (!K.tk.some(t => t.j === cur.s && t.st < 2 && /Verifica/.test(t.t))) K.tk.unshift({ id: 42 + Object.keys(K.plan).length - 1, j: cur.s, t: 'Verifica dei sensori', st: 1, d: '13 gen' }); else K.tk.forEach(t => { if (t.j === cur.s && /Verifica/.test(t.t)) t.st = 1; }); service(cur, go); $('#sv-3d .live').focus?.(); } else if (b.dataset.tk) { const t = K.tk.find(x => x.id === +b.dataset.tk); t.st = (t.st + 1) % 3; service(cur, go); $(`[data-tk="${t.id}"]`)?.focus(); } });
  }
  cur = { s }; const A0 = Date.UTC(2026, 2, 1), Z = Date.UTC(2027, 6, 1), x = t => (t - A0) / (Z - A0) * 100, o = ST.map((_, j) => j).sort((a, b) => due(a).n - due(b).n), late = o.filter(j => due(j).k === 'late').length;
  $('#sv-tl').innerHTML = `<div class="ct"><div><h2>Scadenze di verifica</h2><p>Una ogni 6 mesi. ${late ? plur(late, 'stazione scaduta', 'stazioni scadute') : 'Nessuna scaduta'}.</p></div></div><div class="tl"><div class="mo" aria-hidden="true">${[[2026, 3], [2026, 6], [2026, 9], [2027, 0], [2027, 3]].map(([y, m]) => `<span style="left:${x(Date.UTC(y, m, 1))}%">${MES[m]}${m ? '' : ' 2027'}</span>`).join('')}</div>${o.map(j => { const d = due(j), e = Math.max(d.n, 0); return `<button data-st="${j}" aria-pressed="${j === s}" aria-label="${ST[j].n}, ${CHIP[d.k][0].toLowerCase()}, scadenza ${fmtY(d.n)}"><span>${ST[j].n}</span><span class="t"><i style="left:${x(d.c)}%;width:${x(e) - x(d.c)}%"></i>${d.k === 'late' || (K.plan[j] && d.g < 0) ? `<i class="ov" style="left:${x(d.n)}%;width:${x(OGGI) - x(d.n)}%"></i>` : ''}${K.plan[j] ? `<b style="left:${x(K.plan[j])}%"></b>` : ''}<u style="left:${x(OGGI)}%"></u></span>${chip(d.k)}</button>`; }).join('')}</div>`;
  const d = due(s), q = ST[s]; $('#sv-3d').style.setProperty('--c', CHIP[d.k][1]); $('#sv-3d .live').textContent = q.n;
  $('#sv-3d .lev').innerHTML = `<h2>${d.k === 'plan' ? fmtDay(new Date(K.plan[s])) : d.k === 'late' ? 'Scaduta' : `${d.g} giorni`}</h2><p>${d.k === 'plan' ? 'Verifica programmata. Il tecnico porta un sensore di confronto.' : d.k === 'late' ? `La verifica era prevista per il ${fmtY(d.n)}.` : `Alla prossima verifica, prevista per il ${fmtY(d.n)}.`}</p>${d.k === 'plan' ? '' : '<button class="btn" id="sv-go">Programma la verifica</button>'}`;
  $('#sv-tk').innerHTML = `<div class="ct"><div><h2>Richieste</h2><p>Tocca lo stato per farla avanzare.</p></div></div><ul class="tk">${[...K.tk].sort((a, b) => a.st - b.st || b.id - a.id).map(t => `<li><span class="n">#${t.id}</span><div><b>${t.t}</b><small>${ST[t.j].n}, ${t.d}</small></div><button class="act" data-tk="${t.id}"><i class="dot" style="--c:${['#b4532f', '#2447c8', '#2f9e6e'][t.st]}"></i>${TS[t.st]}</button></li>`).join('')}</ul>`;
  $('#sv-ce').innerHTML = `<div class="ct"><div><h2>Certificato</h2><p>Ultima verifica, ${q.cal}</p></div></div><div class="cert"><div>${ico('ok')}<b>Verifica superata</b></div><dl>${[['PM2.5', 4], ['PM10', 5], ['NO₂', 7], ['O₃', 6]].map(([n, e], i) => `<div><dt>${n}</dt><dd>±${e + (s * 3 + i) % 3}%</dd></div>`).join('')}</dl><small>Scarto dal sensore di confronto. Valori di esempio.</small></div>`;
}
