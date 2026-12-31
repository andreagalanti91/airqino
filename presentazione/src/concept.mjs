// Capitolo finale: gli altri prodotti AirQino. Un prodotto compare solo quando la sua landing è in concept/<id>/index.html.
// claim, testo: frasi comuni a sito e pitch. mk: [file in media/, descrizione, '4:3' o '16:9'], una riga per elenco.
import fs from 'fs';
export const prodotti = [
  { id: 'turtle', nome: 'Turtle', claim: '', testo: '', mk: [] },
  { id: 'indoor', nome: 'Indoor', claim: '', testo: '', mk: [] },
  { id: 'iris', nome: 'Iris', claim: '', testo: '', mk: [] },
].filter(p => p.claim && fs.existsSync(`../concept/${p.id}/index.html`));
const video = 'video-concept.mp4', nota = 'I tre concept sono proposte: modelli 3D ricostruiti dalle foto pubbliche, testi e funzioni da confermare con TEA Group.';

const mk = ([f, t, r]) => `<button class="mk${r === '16:9' ? ' w' : ''}" aria-label="Ingrandisci: ${t}"><img src="{{${f}}}" alt="${t}" width="1600" height="${r === '16:9' ? 900 : 1200}" loading="lazy" decoding="async"></button>`;
const uno = p => `  <article class="cpt" id="${p.id}">
    <div class="conf"><div class="rv"><p class="tag">Concept</p><h3>AirQino <em>${p.nome}.</em></h3><p class="claim">${p.claim}</p><p>${p.testo}</p><button class="btn solid" data-open="${p.id}">Apri la landing di ${p.nome}</button></div>
    <button class="ipic rv" data-open="${p.id}" aria-label="Apri la landing di ${p.nome} a schermo intero"><img src="{{${p.id}.webp}}" alt="" width="1600" height="1000" loading="lazy" decoding="async"></button></div>
    ${p.mk.length ? `<div class="mocks">${p.mk.map(r => `<div class="mrow rv">${r.map(mk).join('')}</div>`).join('')}</div>` : ''}
  </article>`;
export const capitolo = () => prodotti.length < 3 ? '' : `<section class="chap wrap" id="altri-prodotti">
  <div class="chap-h">
    <h2 class="big rv">Altri tre <em>prodotti.</em></h2>
    <div class="side rv"><p class="claim">Lo stesso metodo, per tutta la linea AirQino.</p><p>Turtle, Indoor e Iris hanno ciascuno un modello 3D, una landing da aprire e le proprie immagini. Sono concept: mostrano dove può arrivare il lavoro fatto su AirQino Outdoor.</p></div>
  </div>
${fs.existsSync('media/' + video) ? `  <div class="film"><video playsinline preload="none" poster="{{video-concept.webp}}" width="1280" height="720" aria-label="Video dei tre concept"><source src="{{${video}}}" type="video/mp4"></video><button class="btn solid">Guarda il video</button></div>\n` : ''}${prodotti.map(uno).join('\n')}
  <p class="cap">${nota}</p>
  <div class="tea"><h3 class="rv">E poi tutta <em>TEA Group.</em></h3><p class="rv">Lo stesso metodo si può applicare agli altri prodotti e servizi del gruppo.</p></div>
</section>
`;
export const scelta = () => `<div class="seg" role="group" aria-label="Concept" data-g="concept" hidden>${prodotti.map(p => `<button data-p="${p.id}">${p.nome}</button>`).join('')}</div>`;
export const voce = () => prodotti.length < 3 ? '' : '<a href="#altri-prodotti">Altri prodotti</a>';
