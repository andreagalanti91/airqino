// Configuratore del preventivo: a sinistra la stazione 3D della pagina, a destra le scelte.
// Usa la stessa tela e lo stesso modello, quindi all'avvio non pesa: finestra, supporti e pannello nascono alla prima apertura.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { $, $$, LIVREE, still, mobile } from '../core/ui.js';
import { col } from '../core/track.js';
import indoor from '../assets/indoor.webp';
import fermo from '../assets/apre-m-stazione.webp';

const root = document.documentElement;
const LUOGHI = [
  { id: 'citta', n: 'Città', v: 'Città o quartiere', t: 'Strade, piazze, quartieri.', m: ['PM2.5', 'PM10', 'NO2', 'O3'] },
  { id: 'scuola', n: 'Scuola', v: 'Scuola o edificio', t: 'Cortili, ingressi, tetti.', m: ['PM2.5', 'PM10', 'NO2', 'CO2'] },
  { id: 'industria', n: 'Industria', v: 'Industria o porto', t: 'Perimetri, piazzali, banchine.', m: ['PM2.5', 'PM10', 'NO2', 'CO', 'VOC'] },
  { id: 'campi', n: 'Campi', v: 'Agricoltura', t: 'Vigneti, campi, agrivoltaico.', m: ['PM2.5', 'PM10', 'O3'] },
];
const MISURE = ['PM2.5', 'PM10', 'NO2', 'O3', 'CO', 'VOC', 'CO2'], sub = s => s.replace(/(NO|O|CO)([23])$/, '$1<sub>$2</sub>'), subT = s => s.replace(/2$/, m => m === '2' && /(NO|CO)2$/.test(s) ? '₂' : m).replace(/^O3$/, 'O₃');
const PASSI = [['luogo', 'Luogo'], ['stazioni', 'Stazioni'], ['misure', 'Misure'], ['energia', 'Energia e dati'], ['colore', 'Colore'], ['richiesta', 'Richiesta']];
const st = { luogo: 'citta', dove: '', dentro: false, n: 3, boh: false, su: 'Palo', aiuto: true, mis: new Set(LUOGHI[0].m), toccate: false, extra: new Set(), en: 'Rete elettrica', bat: true, dati: 'Rete mobile (GSM)', col: 0, cura: false };
const luogo = () => LUOGHI.find(l => l.id === st.luogo);
const staz = () => st.boh ? 'Numero da definire' : st.n === 1 ? '1 stazione' : `${st.n} stazioni`;
const riga = () => [luogo().n, staz(), st.su === 'Da decidere' ? '' : st.su, st.mis.size === 7 ? 'Tutte le misure' : st.mis.size === 1 ? '1 misura' : `${st.mis.size} misure`, st.en, LIVREE[st.col].n].filter(Boolean);
// il Comune scritto dalla persona finisce sul muro
const citta = () => { const c = st.dove.split(',').pop().trim(); return /^[\p{L}'’ .-]{3,14}$/u.test(c) ? c[0].toUpperCase() + c.slice(1) : ''; };
const voci = () => [
  ['luogo', 'Luogo', luogo().v + (st.dove ? `, ${st.dove}` : '') + (st.dentro && st.luogo === 'scuola' ? ', con stazioni Indoor per l’interno' : '')],
  ['stazioni', 'Stazioni', `${staz()}, ${{ Palo: 'su palo', Tetto: 'sul tetto', Muretto: 'su muretto', 'Da decidere': 'supporto da decidere' }[st.su]}${st.aiuto ? ', con aiuto nella scelta dei punti' : ''}`],
  ['misure', 'Misure', (st.mis.size ? [...MISURE].filter(m => st.mis.has(m)).map(subT).join(', ') : 'Da definire') + (st.extra.size ? `. In più: ${[...st.extra].join(', ').toLowerCase()}` : '')],
  ['energia', 'Energia e dati', `${st.en}${st.bat ? ', batteria tampone' : ''}. Dati: ${st.dati.replace(/^(Rete|Da)/, m => m.toLowerCase())}`],
  ['colore', 'Colore', LIVREE[st.col].n],
];

const card = (name, v, t, s, on, extra = '') => `<label class="k"><input type="radio" name="${name}" value="${v}"${on ? ' checked' : ''}><span><b>${t}</b>${s ? `<small>${s}</small>` : ''}${extra}</span></label>`;
const tog = (name, t, s, on, img = '') => `<label class="k tog${img ? ' con' : ''}"><input type="checkbox" name="${name}"${on ? ' checked' : ''}><span>${img}<i aria-hidden="true"></i><span><b>${t}</b><small>${s}</small></span></span></label>`;
const html = () => `<div class="cf-stage"><img src="${fermo}" alt="Stazione AirQino Outdoor"></div>
<header class="cf-top"><ol aria-label="Passi">${PASSI.map(([id, n]) => `<li><button type="button" data-go="${id}">${n}</button></li>`).join('')}</ol><button type="button" class="btn small ghost cf-x">Chiudi</button></header>
<div class="cf-tags" aria-hidden="true"><svg></svg></div>
<form class="cf-col" novalidate>
<h2 class="vh" id="cf-t" tabindex="-1">Configura il preventivo</h2>
<section data-p="luogo"><h3 tabindex="-1">Dove vuoi misurare?</h3><fieldset class="due"><legend class="vh">Luogo</legend>${LUOGHI.map(l => card('luogo', l.id, l.v, l.t, l.id === st.luogo)).join('')}</fieldset>
<div data-se="scuola" hidden>${tog('dentro', 'Anche all’interno', 'AirQino Indoor, per aule e uffici. Rileva anche la formaldeide.', st.dentro, `<img src="${indoor}" alt="" width="760" height="697">`)}</div>
<label class="f">Comune o indirizzo <span class="opz">facoltativo</span><input name="posto" autocomplete="address-level2"></label></section>
<section data-p="stazioni"><h3 tabindex="-1">Quante stazioni?</h3><div class="passo"><button type="button" data-n="-1" aria-label="Una in meno">−</button><input name="n" type="number" min="1" max="999" inputmode="numeric" value="${st.n}" aria-label="Numero di stazioni"><button type="button" data-n="1" aria-label="Una in più">+</button></div>
${tog('boh', 'Non lo so ancora', 'Il numero si decide insieme a TEA Group.', st.boh)}
<h4>Dove le fissiamo?</h4><fieldset class="due"><legend class="vh">Supporto</legend>${['Palo', 'Tetto', 'Muretto', 'Da decidere'].map(s => card('su', s, s, '', s === st.su)).join('')}</fieldset>
${tog('aiuto', 'Aiuto nella scelta dei punti', 'Gli esperti seguono l’installazione e l’individuazione dei punti critici.', st.aiuto)}</section>
<section data-p="misure"><h3 tabindex="-1">Cosa ti interessa di più?</h3><p>La stazione rileva tutte e sette le misure, più temperatura e umidità. Segna quelle che contano per te.</p><fieldset class="tre"><legend class="vh">Misure</legend>${MISURE.map(m => `<label class="k"><input type="checkbox" name="mis" value="${m}"${st.mis.has(m) ? ' checked' : ''}><span><b>${sub(m)}</b><small>${{ 'PM2.5': 'Polveri fini', PM10: 'Polveri', NO2: 'Traffico', O3: 'Ozono', CO: 'Combustioni', VOC: 'Solventi', CO2: 'Anidride carbonica' }[m]}</small></span></label>`).join('')}</fieldset>
<h4>Sensori aggiuntivi, su richiesta</h4><fieldset class="tre"><legend class="vh">Sensori aggiuntivi</legend>${['Vento', 'Sole', 'Suolo'].map(m => `<label class="k"><input type="checkbox" name="extra" value="${m}"><span><b>${m}</b></span></label>`).join('')}</fieldset><p class="note">L’interno in 3D è illustrativo.</p></section>
<section data-p="energia"><h3 tabindex="-1">Come la alimentiamo?</h3><fieldset><legend class="vh">Alimentazione</legend>${card('en', 'Rete elettrica', 'Rete elettrica', 'Collegamento a 220 V, consumo di 2 W.', true)}${card('en', 'Pannello solare', 'Pannello solare', 'Per i luoghi senza collegamento alla rete.', false)}</fieldset>
${tog('bat', 'Batteria tampone', 'Continua a misurare se manca la corrente.', st.bat)}
<h4>Come invia i dati?</h4><fieldset class="due"><legend class="vh">Trasmissione dei dati</legend>${['Rete mobile (GSM)', 'Wi-Fi', 'Ethernet', 'Da decidere'].map(s => card('dati', s, s, '', s === st.dati)).join('')}</fieldset></section>
<section data-p="colore"><h3 tabindex="-1">Di che colore?</h3><p class="cf-nome" aria-live="polite">${LIVREE[0].n}</p><fieldset class="tinte"><legend class="vh">Colore</legend>${LIVREE.map((l, i) => `<label title="${l.n}"><input type="radio" name="col" value="${i}" aria-label="${l.n}"${i ? '' : ' checked'}><span style="background:linear-gradient(${l.r[0]} 26%,${l.r[1]} 26% 44%,${l.r[2]} 44% 62%,${l.dome} 62%)"></span></label>`).join('')}</fieldset>
<p class="note">Vuoi la grafica della tua città? Scrivilo nella richiesta: a Firenze c’è già una stazione dipinta con lo skyline.</p></section>
<section data-p="richiesta"><h3 tabindex="-1">La tua configurazione</h3><dl class="cf-sum"></dl>
${tog('cura', 'Assistenza e manutenzione', 'Revisione e validazione dei sensori con cadenza regolare.', st.cura)}
<h4>A chi mandiamo il preventivo?</h4>
<label class="f">Ente o azienda<input name="ente" autocomplete="organization" required aria-describedby="e1"><em class="err" id="e1">Scrivi il nome dell’ente o dell’azienda.</em></label>
<label class="f">La tua email<input name="email" type="email" autocomplete="email" required aria-describedby="e2"><em class="err" id="e2">Serve un indirizzo valido, per esempio nome@comune.it.</em></label>
<label class="f">Altro da sapere <span class="opz">facoltativo</span><textarea name="msg" rows="3"></textarea></label>
<p class="note" role="status" id="cf-s">Si apre la tua email con la richiesta già scritta. Ti risponde TEA Group con il preventivo.</p>
<button type="button" class="btn ghost cf-copia" hidden>Copia la richiesta</button></section>
</form>
<footer class="cf-bar"><div><b class="cf-tit">AirQino Outdoor</b><p class="cf-riga"></p></div><div class="cf-prog" aria-hidden="true">${PASSI.map(() => '<i></i>').join('')}</div><button type="button" class="btn cf-av">Avanti</button></footer>`;

/* Luce e muro cambiano con il luogo */
const L = (w, l, k, a, d) => ({ ...col('w', w), ...col('l', l), k, a, ...col('d', d) });
const CLIMA = { citta: L('#c9b4ab', '#ffdcc2', 3.1, .84, '#dfe0ec'), scuola: L('#a9bccb', '#fff6e6', 3.1, .74, '#e2ecf6'), industria: L('#b9b4b4', '#ffe3cc', 3.1, .76, '#dfe2ea'), campi: L('#b7b9a6', '#fff3da', 3.1, .76, '#e4e8dc') };
/* Ombre: persiana, finestra, traliccio, foglie */
function ombra(tipo) {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); let a = 5; const r = () => (a = (a * 16807) % 2147483647) / 2147483647;
  const dark = '#6f6a68'; x.fillStyle = tipo === 'scuola' ? dark : '#fff'; x.fillRect(0, 0, 1024, 1024); x.translate(512, 512); x.lineCap = 'round';
  if (tipo === 'scuola') { x.filter = 'blur(8px)'; x.fillStyle = '#fff'; x.rotate(-.14); for (let i = -3; i < 3; i++) for (let j = -3; j < 3; j++) x.fillRect(i * 230 + 16, j * 260 + 16, 198, 228); }
  if (tipo === 'industria') { x.filter = 'blur(6px)'; x.strokeStyle = dark; x.rotate(-.5); for (const y of [-330, 90]) { x.lineWidth = 26; x.beginPath(); x.moveTo(-900, y); x.lineTo(900, y); x.moveTo(-900, y + 190); x.lineTo(900, y + 190); x.stroke(); x.lineWidth = 15; x.beginPath(); for (let i = -5; i < 6; i++) { x.moveTo(i * 190, y); x.lineTo(i * 190 + 95, y + 190); x.lineTo(i * 190 + 190, y); } x.stroke(); } }
  if (tipo === 'campi') { x.filter = 'blur(7px)'; x.strokeStyle = x.fillStyle = dark; for (let b = 0; b < 9; b++) { let u = -640 + b * 60 + r() * 700, v = -620 + r() * 260, d = .5 + r() * .9; x.lineWidth = 9; for (let i = 0; i < 17; i++) { const n = [u + Math.cos(d) * 58, v + Math.sin(d) * 58]; x.beginPath(); x.moveTo(u, v); x.lineTo(...n); x.stroke(); [u, v] = n; d += (r() - .5) * .5; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(u + Math.cos(d + s) * 40, v + Math.sin(d + s) * 40, 46 + r() * 18, 19 + r() * 8, d + s, 0, 7); x.fill(); } } } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

const PASSO3D = { luogo: { ry: -.5, rx: .06 }, stazioni: { ry: .3, rx: .1 }, misure: { ry: .12, rx: .64 }, energia: { ry: -.42, rx: .1 }, colore: { ry: .62, rx: .08 }, richiesta: { ry: -.3, rx: .06 } };
const FILA = [[0, 0], [-2.55, -2.7], [2.55, -2.7], [-4.7, -5.2], [4.7, -5.2]];
const ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, damp = (a, b, k) => { const d = b - a; return Math.abs(d) < 5e-4 ? b : a + d * k; };

export function createConfig({ lenis }) {
  let dlg, form, colEl, passo = 'luogo', pushed = false, from = null, wake = () => { }, g3 = null, closing = 0, lock = 0;
  const api = { on: false, k: 0, get busy() { return api.on || api.k > 0; }, passo: () => passo, st };

  /* ---------- finestra ---------- */
  const build = () => {
    dlg = document.createElement('dialog'); dlg.id = 'config'; dlg.setAttribute('aria-labelledby', 'cf-t'); dlg.innerHTML = html(); document.body.append(dlg);
    form = $('form', dlg); colEl = form;
    $('.cf-x', dlg).addEventListener('click', close); dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
    $$('[data-go]', dlg).forEach(b => b.addEventListener('click', () => vai(b.dataset.go)));
    $('.cf-av', dlg).addEventListener('click', () => { const i = PASSI.findIndex(p => p[0] === passo); if (i === PASSI.length - 1) form.requestSubmit(); else vai(PASSI[i + 1][0]); });
    colEl.addEventListener('scroll', () => { if (performance.now() > lock) scorri(); }, { passive: true }); colEl.addEventListener('scrollend', () => { lock = 0; });
    form.addEventListener('input', e => leggi(e.target)); form.addEventListener('submit', invia);
    form.addEventListener('focusin', e => { const s = e.target.closest('section'); if (s && e.target.matches(':focus-visible') && e.target.tagName !== 'H3') segna(s.dataset.p); });
    $$('[data-n]', form).forEach(b => b.addEventListener('click', () => { st.boh = false; form.boh.checked = false; form.n.value = Math.max(1, Math.min(999, (+form.n.value || 0) + +b.dataset.n)); leggi(form.n); }));
    $$('[required]', form).forEach(i => { i.addEventListener('blur', () => i.value && check(i)); });
    $('.cf-sum', dlg).addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) vai(b.dataset.go); });
    $('.cf-copia', dlg).addEventListener('click', async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(testo()); b.textContent = 'Copiata'; } catch { const t = document.createElement('textarea'); t.value = testo(); dlg.append(t); t.select(); document.execCommand('copy'); t.remove(); b.textContent = 'Copiata'; } setTimeout(() => b.textContent = 'Copia la richiesta', 2200); });
    trascina($('.cf-stage', dlg)); mostra();
  };
  const check = i => { const ok = i.checkValidity(); i.closest('.f').classList.toggle('bad', !ok); i.setAttribute('aria-invalid', !ok); return ok; };
  const leggi = t => {
    const s = t.closest('section'); if (s) segna(s.dataset.p);
    if (t.name === 'luogo') { st.luogo = t.value; if (!st.toccate) { st.mis = new Set(luogo().m); $$('[name=mis]', form).forEach(i => i.checked = st.mis.has(i.value)); } }
    else if (t.name === 'posto') st.dove = t.value.trim(); else if (t.name === 'n') { const v = Math.max(1, Math.min(999, Math.round(+t.value) || 1)); st.n = v; if (st.boh) { st.boh = false; form.boh.checked = false; } }
    else if (t.name === 'mis') { st.toccate = true; st.mis = new Set($$('[name=mis]:checked', form).map(i => i.value)); } else if (t.name === 'extra') st.extra = new Set($$('[name=extra]:checked', form).map(i => i.value));
    else if (t.name === 'col') st.col = +t.value; else if (['boh', 'dentro', 'aiuto', 'bat', 'cura'].includes(t.name)) st[t.name] = t.checked; else if (['su', 'en', 'dati'].includes(t.name)) st[t.name] = t.value;
    else if (t.closest('.bad')) check(t);
    mostra();
  };
  const mostra = () => {
     $('.passo', dlg).classList.toggle('off', st.boh); $('.cf-nome', dlg).textContent = LIVREE[st.col].n; $('[data-se]', dlg).hidden = st.luogo !== 'scuola';
    $('.cf-sum', dlg).innerHTML = voci().map(([id, n, v]) => `<div><dt>${n}</dt><dd></dd><button type="button" data-go="${id}" aria-label="Cambia ${n.toLowerCase()}">Cambia</button></div>`).join(''); voci().forEach((v, i) => $$('.cf-sum dd', dlg)[i].textContent = v[2]);
    dlg.style.setProperty('--muro', { citta: '#dcbfae', scuola: '#bccbd6', industria: '#c9c2be', campi: '#cccdbb' }[st.luogo]);
    const i = PASSI.findIndex(p => p[0] === passo), tel = mobile(), v = voci()[i]?.[2]; $('.cf-tit', dlg).textContent = tel ? `${i + 1} di ${PASSI.length}, ${PASSI[i][1].toLowerCase()}` : 'AirQino Outdoor'; $('.cf-riga', dlg).textContent = tel ? (v || riga().slice(0, 2).join(' · ')) : riga().join(' · '); const last = i === PASSI.length - 1; $('.cf-av', dlg).textContent = last ? 'Prepara la richiesta' : 'Avanti'; $$('.cf-prog i', dlg).forEach((e, j) => e.classList.toggle('si', j <= i));
    $$('.cf-top [data-go]', dlg).forEach((b, j) => j === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')); wake();
  };
  const segna = p => { if (p === passo) return; passo = p; mostra(); };
  const scorri = () => { const r = colEl.getBoundingClientRect(), line = r.top + r.height * .42; let p = PASSI[0][0]; $$('section', colEl).forEach(s => { if (s.getBoundingClientRect().top <= line) p = s.dataset.p; }); if (colEl.scrollTop + colEl.clientHeight > colEl.scrollHeight - 4) p = 'richiesta'; segna(p); };
  const vai = p => { const s = $(`[data-p=${p}]`, dlg), h = $('h3', s); lock = performance.now() + (still ? 80 : 900); segna(p); colEl.scrollTo({ top: colEl.scrollTop + s.getBoundingClientRect().top - colEl.getBoundingClientRect().top - 6, behavior: still ? 'auto' : 'smooth' }); h.focus({ preventScroll: true }); };
  const testo = () => `${voci().map(v => `${v[1]}: ${v[2]}`).join('\n')}${st.cura ? '\nAssistenza e manutenzione: sì' : ''}\n\nEnte o azienda: ${form.ente.value}\nEmail: ${form.email.value}${form.msg.value.trim() ? `\n\n${form.msg.value.trim()}` : ''}`;
  const invia = e => {
    e.preventDefault(); const bad = $$('[required]', form).filter(i => !check(i)); if (bad.length) { bad[0].focus(); bad[0].closest('.f').scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' }); return; }
    $('#cf-s').textContent = 'La richiesta è pronta nella tua email: controllala e premi invia. Se non si è aperta, copiala qui sotto e mandala a info@tea-group.it.'; $('.cf-copia', dlg).hidden = false; $('#cf-s').scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
    location.href = `mailto:info@tea-group.it?subject=${encodeURIComponent(`Richiesta preventivo AirQino: ${staz().toLowerCase()}, ${luogo().v.toLowerCase()}`)}&body=${encodeURIComponent(testo())}`;
  };
  const open = (l, hist = true) => {
    if (api.on) return; if (!dlg) build(); clearTimeout(closing); from = document.activeElement;
    if (l) { const i = $(`[name=luogo][value=${l}]`, form); i.checked = true; leggi(i); passo = 'luogo'; }
    lenis?.stop(); const sb = innerWidth - root.clientWidth; root.style.setProperty('--sb', sb + 'px'); root.classList.add('cfg'); api.on = true;
    dlg.classList.remove('via'); if (!dlg.open) dlg.showModal(); colEl.scrollTop = 0; passo = 'luogo'; mostra(); $('#cf-t').focus({ preventScroll: true }); void dlg.offsetWidth; dlg.classList.add('su');
    if (hist) try { history.pushState({ cfg: 1 }, '', '#preventivo'); pushed = true; } catch { } g3?.apri(); wake();
  };
  const chiudi = () => { if (!api.on) return; api.on = false; dlg.classList.remove('su'); root.classList.remove('cfg'); closing = setTimeout(() => { dlg.close(); lenis?.start(); from?.focus?.({ preventScroll: true }); }, still ? 0 : 420); wake(); };
  const close = () => { if (pushed) { pushed = false; history.back(); } else { try { history.replaceState(null, '', location.pathname + location.search); } catch { } } chiudi(); };
  addEventListener('popstate', () => { if (location.hash === '#preventivo') { open(null, false); pushed = true; } else { pushed = false; chiudi(); } });
  document.addEventListener('click', e => { const a = e.target.closest('[data-cfg]'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); e.stopPropagation(); open(a.dataset.cfg || null); }, true);
  if (location.hash === '#preventivo') { open(null, false); }

  /* Trascinando la si gira, e resta dove la lasci */
  let giro = 0, vel = 0;
  function trascina(el) {
    let id = null, x = 0, t = 0; el.addEventListener('pointerdown', e => { if (e.button) return; id = e.pointerId; x = e.clientX; t = e.timeStamp; vel = 0; el.setPointerCapture(id); });
    el.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const d = (e.clientX - x) * .009; x = e.clientX; giro += d; vel = d / Math.max(.008, (e.timeStamp - t) / 1000); t = e.timeStamp; wake(); });
    const end = e => { if (id === null) return; id = null; if (e.timeStamp - t > 60) vel = 0; }; el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }

  /* ---------- scena ---------- */
  api.attach = ({ p, scalda: prova, rig, scene, sun, cam, TAN, persiana, wake: w }) => {
    wake = w; const VH = 24 * TAN; let made = false, caldo = false, mute = true, T = {}, C = null, sup = {}, copie = [], anelli, tags, luci = { citta: persiana }, ombraOra = 'citta', cala = 1, apre = 0, muro = null, terra, casa;
    const parti = ['base', 'dome', 'low', 'mid', 'top', 'probe'], M = p.mats, y0 = {}, gasY = {}; [...parti, 'fan', 'core', 'pm', 'co2'].forEach(n => y0[n] = p.parts[n].userData.home.y);
    const mesh = (g, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
    const supporti = () => {
      const o = {}, mk = n => o[n] = new THREE.Group(), zinco = sup.zinco ??= new THREE.MeshStandardMaterial({ color: 0xb4b9bd, metalness: .25, roughness: .55 });
      const palo = mk('palo'); mesh(palo, new THREE.CylinderGeometry(.27, .27, 11, 48), zinco, 0, -5.75, -.62); mesh(palo, new RoundedBoxGeometry(1.5, .09, 2.1, 3, .03), zinco, 0, -.13, -.1); mesh(palo, new THREE.CylinderGeometry(.33, .33, .16, 48), M.steel, 0, -.55, -.62); mesh(palo, new THREE.CylinderGeometry(.33, .33, .16, 48), M.steel, 0, -1.05, -.62); mesh(palo, new RoundedBoxGeometry(.5, .9, .16, 3, .03), zinco, 0, -.62, -.28);
      const pietra = (sup.pietra ??= new THREE.MeshStandardMaterial({ color: 0xcfc4b6, roughness: .95 }));
      const mur = mk('muretto'); mesh(mur, new RoundedBoxGeometry(3.7, .26, 3.1, 3, .06), pietra, 0, -.22, 0); const mt = mattoni(); mesh(mur, new THREE.BoxGeometry(3.4, 6.8, 2.8), [mt(2.8), mt(2.8), pietra, pietra, mt(3.4), mt(3.4)], 0, -3.75, 0);
      const sole = mk('sole'); const tl = new THREE.Group(); tl.position.set(0, -2.95, .35); tl.rotation.x = .78; sole.add(tl); mesh(tl, new RoundedBoxGeometry(5.1, .16, 3.3, 3, .03), M.steel); const f = mesh(tl, new THREE.PlaneGeometry(4.9, 3.1), sup.cella ??= cella(), 0, .085, 0); f.rotation.x = -Math.PI / 2; f.castShadow = false; mesh(sole, new RoundedBoxGeometry(.7, .5, .9, 3, .04), M.steel, 0, -3.1, -.25);
      return o;
    };
    const mattoni = () => { const c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d'); let a = 9; const r = () => (a = (a * 16807) % 2147483647) / 2147483647; x.fillStyle = '#d8c8b8'; x.fillRect(0, 0, 512, 512); for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { x.fillStyle = `hsl(${16 + r() * 7} ${38 + r() * 10}% ${54 + r() * 9}%)`; const u = i * 170.66 + (j % 2) * 85.33; x.beginPath(); x.roundRect(u + 4, j * 64 + 4, 162, 56, 5); x.fill(); if (i === 3 || i === -1) { x.beginPath(); x.roundRect(u + (i < 0 ? 512 : -512) + 4, j * 64 + 4, 162, 56, 5); x.fill(); } } const memo = {}; return l => memo[l] ??= (() => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(l / 2.2, 6.8 / 2); t.anisotropy = 8; return new THREE.MeshStandardMaterial({ map: t, roughness: .95 }); })(); };
    const cella = () => { const c = document.createElement('canvas'); c.width = 1024; c.height = 648; const x = c.getContext('2d'); x.fillStyle = '#dfe5ee'; x.fillRect(0, 0, 1024, 648); for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) { const g = x.createLinearGradient(i * 85, j * 81, i * 85 + 80, j * 81 + 80); g.addColorStop(0, '#16286a'); g.addColorStop(1, '#0e1a4a'); x.fillStyle = g; x.beginPath(); x.roundRect(i * 85 + 4, j * 80.6 + 4, 79, 75, 6); x.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshPhysicalMaterial({ map: t, roughness: .3, clearcoat: 1, clearcoatRoughness: .08 }); };
    const prepara = () => {
      if (made) return; made = true;
      const s0 = supporti(); p.root.add(...Object.values(s0)); copie = [{ g: null, s: s0, k: 1 }];
      terra = new THREE.Group(); terra.rotation.order = 'ZXY'; const tr = new THREE.Group(); tr.position.y = -1.5; terra.add(tr); casa = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, envMapIntensity: .3 }); mesh(tr, new THREE.BoxGeometry(60, 12, 30), casa, 0, -6.24, -13.3); mesh(tr, new RoundedBoxGeometry(60, .2, .7, 3, .05), casa, 0, -.17, 1.5); terra.visible = false; rig.add(terra);
      for (let i = 1; i < 5; i++) { const g = new THREE.Group(), h = new THREE.Group(), r = new THREE.Group(); h.rotation.order = 'ZXY'; r.position.y = -1.5; parti.forEach(n => { const c = p.parts[n].clone(true); c.position.y = y0[n]; r.add(c); }); const s = {}; for (const n in s0) { s[n] = s0[n].clone(true); r.add(s[n]); } h.add(r); g.add(h); g.position.set(FILA[i][0], 0, FILA[i][1]); g.visible = false; rig.add(g); copie.push({ g, h, r, s, k: 0 }); }
      const om = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff7a3d').multiplyScalar(1.6), toneMapped: false }), ring = (par, R, x, y, z) => { const m = new THREE.Mesh(new THREE.TorusGeometry(R, .022, 12, 72), om); m.rotation.x = Math.PI / 2; m.position.set(x, y, z); par.add(m); m.scale.setScalar(.001); return m; };
      const G = p.parts.gas, ch = [...G.children], gp = [[-.45, .42], [-.15, .5], [-.57, .12], [-.27, .18]];
      anelli = { pm: { o: [p.parts.pm], y: [p.parts.pm.position.y], r: ring(p.parts.core, .56, .38, .345, .2), k: 0, at: new THREE.Vector3(.36, .62, .22) }, CO2: { o: [p.parts.co2], y: [p.parts.co2.position.y], r: ring(p.parts.core, .33, -.42, .345, -.38), k: 0, at: new THREE.Vector3(-.42, .47, -.38) } };
      ['NO2', 'O3', 'CO', 'VOC'].forEach((n, i) => { const o = ch.slice(i * 3, i * 3 + 3); anelli[n] = { o, y: o.map(q => q.position.y), r: ring(p.parts.core, .15, gp[i][0], .342, gp[i][1]), k: 0, at: new THREE.Vector3(gp[i][0], .5, gp[i][1]) }; });
      /* parola sul muro */
      muro = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ transparent: true, roughness: 1, envMapIntensity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, opacity: 0 })); muro.receiveShadow = true; muro.renderOrder = 1; scene.add(muro); muro.userData = { t: '', k: 0 };
      tags = $('.cf-tags', dlg); const svg = $('svg', tags); for (const n in anelli) { const e = document.createElement('b'); e.innerHTML = n === 'pm' ? '' : sub(n); tags.append(e); anelli[n].e = e; anelli[n].l = svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'path')); }
    };
    const parola = t => { const c = document.createElement('canvas'), x = c.getContext('2d'), F = 420, f = `600 ${F}px "Schibsted Grotesk Variable"`; x.font = f; x.letterSpacing = -.055 * F + 'px'; const w = x.measureText(t).width; c.width = Math.ceil(w + F * .16); c.height = Math.ceil(F * 1.3); x.font = f; x.letterSpacing = -.055 * F + 'px'; x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.fillText(t, F * .08, c.height / 2); const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 8; muro.material.map?.dispose(); if (!muro.material.map) muro.material.needsUpdate = true; muro.material.map = m; muro.userData.a = c.width / c.height; muro.userData.t = t; };
    /* Spazio libero per la stazione, in pixel */
    let R = null; const spazio = () => { const s = $('.cf-stage', dlg).getBoundingClientRect(); R = { x: s.left + s.width / 2, w: s.width, t: s.top, b: s.bottom, m: mobile() }; };
    addEventListener('resize', () => { if (api.busy) { spazio(); wake(); } });
    const mostrate = () => st.boh ? 3 : Math.min(5, st.n), piu = () => passo === 'stazioni' || passo === 'richiesta';
    const bersaglio = (W, H) => {
      const u = VH / H, P = PASSO3D[passo], n = piu() ? mostrate() : 1, sole = st.en === 'Pannello solare', apri = passo === 'misure';
      let b = n > 1 ? [[2.75, -.95], [3.75, 0], [4.5, -.7], [5.45, .12]][n - 2] : [1.72, 0], y = [-1.1, 3.3], deep = 1.6;
      if (n > 1) { y = [-1.5, 3.4]; deep = n > 3 ? 7 : 4.4; } if (passo === 'energia') { y = sole ? [-4.3, 3.25] : [-2.1, 3.25]; if (sole) { b = [2.7, 0]; } } if (sole && passo === 'energia') deep = Math.max(deep, 3.4); if (passo === 'colore') y = [-.35, 3.2]; if (apri) { y = R.m ? [-1.05, 2.9] : [-1.0, 2.75]; b = [2.2, 0]; deep = 6.2; }
      const t = R.t + (apri ? 0 : passo === 'richiesta' ? .31 : R.m ? .27 : .19) * (R.b - R.t), s = Math.min(R.w * u * .47 / b[0], (R.b - t) * u / (y[1] - y[0])), hh = VH / 2, hw = hh * W / H, fit = mobile() ? 1 : Math.min(1, W / H / 1.62);
      const cl = CLIMA[st.luogo], l = LIVREE[st.col];
      return { x: ((R.x - W / 2) * u + b[1] * s * -1) / hw, y: ((H / 2 - (t + R.b) / 2) * u - ((y[0] + y[1]) / 2 - 1.5) * s) / hh, s: s / fit, rx: P.rx, ry: P.ry, rz: 0, yw: 0, ax: 0, e: 0, back: Math.max(0, (deep - 1.55) * s) / fit, sx: -.78, sy: .62, gx: 0, ...cl, ...col('c0', l.r[0]), ...col('c1', l.r[1]), ...col('c2', l.r[2]), ...col('cd', l.dome) };
    };
    /* i pezzi nuovi passano dalla scheda grafica uno per volta, mentre la stazione sta ancora arrivando in posizione */
    const scalda = async () => { if (caldo) return; const nuovi = [...Object.values(copie[0].s), terra, muro, ...Object.values(anelli).map(a => a.r)]; nuovi.forEach(o => o.visible = false); await prova(nuovi); caldo = true; wake(); };
    g3 = { apri() { const nuovo = !made; prepara(); spazio(); mute = true; if (nuovo) scalda(); } };
    if (api.on) g3.apri();

    /* prima del disegno: fonde la posa della pagina con quella del configuratore */
    api.pre = (S, dt, W, H) => {
      if (!api.on && api.k === 0) return false; const q = still ? 1 : 1 - Math.exp(-dt * 5.2); let moto = false;
      if (api.on) { T = bersaglio(W, H); if (mute || !C) { mute = false; giro = vel = 0; const f = Math.round((S.ry - T.ry) / (2 * Math.PI)) * 2 * Math.PI; C = { ...T, base: f }; } }
      for (const n in T) { const v = n === 'ry' ? T.ry : T[n], z = damp(C[n], v, q); if (z !== C[n]) moto = true; C[n] = z; }
      if (vel) { giro += vel * dt; vel *= Math.exp(-dt * 3.2); if (Math.abs(vel) < .02) vel = 0; moto = true; }
      const k0 = api.k; api.k = still ? +api.on : Math.max(0, Math.min(1, api.k + (api.on ? dt / 1.15 : -dt / .95))); if (api.k !== k0) moto = true; const k = api.e = ease(api.k);
      for (const n in S) if (n in C) { const v = n === 'ry' ? C.ry + C.base + giro : C[n]; S[n] += (v - S[n]) * k; }
      /* cambio di ombra: passa una nuvola */
      const vuoi = api.on ? st.luogo : 'citta'; if (vuoi !== ombraOra) { cala = still ? 0 : damp(cala, 0, 1 - Math.exp(-dt * 9)); if (cala < .12) { sun.map = luci[vuoi] ??= ombra(vuoi); ombraOra = vuoi; } moto = true; } else if (cala < 1) { cala = still ? 1 : damp(cala, 1, 1 - Math.exp(-dt * 4)); moto = true; } S.k *= cala;
      apre = still ? +(api.on && passo === 'misure') : damp(apre, +(api.on && passo === 'misure'), q); if (apre > 0 && apre < 1) moto = true;
      api.moto = moto; return true;
    };
    /* dopo la posa: scocca sollevata, sensori, supporti, copie, parola sul muro */
    api.post = (S, dt, { W, H, zw, fit }) => {
      const q = still ? 1 : 1 - Math.exp(-dt * 5.2), k = api.e || 0, up = apre * 2.3; let moto = false; const D = (o, n, v) => { const z = damp(o[n], v, q); if (z !== o[n]) moto = true; o[n] = z; };
      ['dome', 'low', 'mid', 'top', 'probe', 'fan'].forEach(n => p.parts[n].position.y += up); if (apre > .002) p.parts.core.visible = p.parts.fan.visible = true;
      const vis = api.on ? (piu() && caldo ? mostrate() : 1) : 0, ks = { palo: +(st.su === 'Palo' || st.su === 'Da decidere'), tetto: +(st.su === 'Tetto'), muretto: +(st.su === 'Muretto'), sole: +(st.en === 'Pannello solare' && (passo === 'energia' || passo === 'richiesta' && mostrate() < 3)) };
      copie.sk ??= { palo: 0, tetto: 0, muretto: 0, sole: 0 }; const sk = copie.sk; for (const n in ks) D(sk, n, api.on && caldo ? ks[n] : 0); terra.visible = sk.tetto > .003; terra.position.y = -(1 - sk.tetto) * 6; terra.rotation.x = p.holder.rotation.x; casa.color.setRGB(S.wR, S.wG, S.wB).multiplyScalar(1.12);
      copie.forEach((c, i) => { D(c, 'k', i < vis ? 1 : 0); for (const n in c.s) { const g = c.s[n]; g.visible = sk[n] > .003 && k > .01; g.position.y = -(1 - sk[n]) * (n === 'sole' ? 5 : 9) - (1 - k) * 6; } if (!i) return; c.g.visible = c.k > .004; c.g.position.y = -(1 - c.k) * 9; c.h.rotation.copy(p.holder.rotation); });
      for (const n in anelli) { const a = anelli[n], si = n === 'pm' ? st.mis.has('PM2.5') || st.mis.has('PM10') : st.mis.has(n); D(a, 'k', si && apre > .5 ? 1 : 0); a.o.forEach((o, i) => o.position.y = a.y[i] + a.k * .13); a.r.scale.setScalar(Math.max(.001, a.k)); a.r.visible = caldo && a.k > .01; }
      /* parola */
      const w = muro.userData, t = !api.on || passo === 'misure' ? '' : passo === 'stazioni' ? (st.boh ? 'Rete' : String(st.n)) : passo === 'energia' ? (st.en === 'Pannello solare' ? 'Sole' : '220 V') : passo === 'colore' ? LIVREE[st.col].n : passo === 'richiesta' ? citta() || 'AirQino' : citta() || luogo().n;
      if (t !== w.t) { D(w, 'k', 0); if (w.k < .04 || still) { w.k = 0; if (t) parola(t); else w.t = ''; moto = true; } } else if (t && caldo) D(w, 'k', 1); muro.visible = caldo && w.k > .01 && !!w.t; muro.material.opacity = w.k * k;
      if (muro.visible) { const u = 2 * (12 - zw) * TAN / H, h = Math.min((R.b - R.t) * (R.m ? .5 : .5), R.w * .94 / w.a), y = R.t + (R.m ? .33 : .19) * (R.b - R.t); muro.scale.set(h * w.a * u, h * u, 1); muro.position.set((R.x - W / 2) * u, (H / 2 - y) * u, zw + .014); }
      etichette(W, H, dt); api.moto ||= moto; return api.moto;
    };
    const v = new THREE.Vector3(); const etichette = (W, H, dt) => {
      const on = apre > .75 && api.on; tags.style.opacity = on ? Math.min(1, (apre - .75) * 5) : 0; if (!on) return; const L = [], cx = R.x; let half = 0;
      p.parts.core.localToWorld(v.set(0, .3, 0)); v.project(cam); const ox = (v.x * .5 + .5) * W; half = (R.m ? 1.2 : 1.42) * S_(H);
      for (const n in anelli) { const a = anelli[n]; if (a.k < .05) { a.e.style.opacity = a.l.style.opacity = 0; a.px = undefined; continue; } if (n === 'pm') { const t = ['PM2.5', 'PM10'].filter(m => st.mis.has(m)).join(R.m ? '\n' : '  '); if (a.e.textContent !== t) { a.e.textContent = t; a.w = 0; } } a.w ||= a.e.offsetWidth; p.parts.core.localToWorld(v.copy(a.at)); v.project(cam); a.sx = (v.x * .5 + .5) * W; a.sy = (.5 - v.y * .5) * H; a.dx = a.sx < ox ? -1 : 1; L.push(a); }
      const gap = R.m ? 31 : 42; for (const d of [-1, 1]) { const g = L.filter(a => a.dx === d).sort((a, b) => a.sy - b.sy); if (!g.length) continue; const m = g.reduce((s, a) => s + a.sy, 0) / g.length; g.forEach((a, i) => { const lim = R.w / 2 - 8 - a.w, tx = d < 0 ? Math.max(ox - half, R.x - lim) : Math.min(ox + half, R.x + lim), ty = m + (i - (g.length - 1) / 2) * gap, q = a.px === undefined || still ? 1 : 1 - Math.exp(-dt * 9); a.px = (a.px ?? tx) + (tx - (a.px ?? tx)) * q; a.py = (a.py ?? ty) + (ty - (a.py ?? ty)) * q; if (Math.abs(tx - a.px) + Math.abs(ty - a.py) > .3) api.moto = true; a.e.style.opacity = a.l.style.opacity = a.k; a.e.style.transform = `translate(${a.px}px,${a.py}px) translate(${d < 0 ? '-100%' : '0'},-50%)`; a.l.setAttribute('d', `M${a.px} ${a.py}L${a.px - d * (R.m ? 8 : 26)} ${a.py}L${a.sx} ${a.sy}`); }); }
    };
    const S_ = H => rig.scale.x * H / VH;
  };
  return Object.assign(api, { open, close });
}
