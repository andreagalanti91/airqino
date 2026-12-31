// Capitolo finale: gli altri prodotti AirQino. Un prodotto compare solo quando la sua landing è in concept/<id>/index.html.
// claim, testo: frasi comuni a sito e pitch. mk: [file in media/, descrizione, '4:3' o '16:9'], una riga per elenco.
import fs from 'fs';
export const prodotti = [
  { id: 'turtle', nome: 'Turtle', claim: 'Sa quando aprire le finestre.', testo: 'La landing segue una giornata sul davanzale di una casa toscana: le persiane restano chiuse con il traffico del mattino e si aprono quando le polveri scendono. Poi arrivano tramonto, notte, il consiglio sul telefono e la stazione smontata.', mk: [
    [['turtle-m1.webp', 'Landing di Turtle su portatile e telefono, accanto al prodotto', '16:9'], ['turtle-m2.webp', 'Landing di Turtle su tre telefoni', '4:3']],
    [['turtle-1.webp', 'Landing di Turtle, le persiane si aprono', '16:9'], ['turtle-2.webp', 'Landing di Turtle, la notte', '16:9']],
  ] },
  { id: 'indoor', nome: 'Indoor', claim: 'Ogni stanza ha qualcosa da dirti.', testo: 'La landing attraversa un’aula, un ufficio, un ambulatorio e un museo senza mai staccarsi dalla stazione, con il valore che conta scritto sulla parete. Poi mostra la pianta di una scuola con tutte le stanze e la stazione smontata.', mk: [
    [['indoor-m1.webp', 'Landing di Indoor su portatile e telefono, accanto al prodotto', '16:9'], ['indoor-m2.webp', 'Landing di Indoor su tre telefoni', '4:3']],
    [['indoor-1.webp', 'Landing di Indoor, l’aula', '16:9'], ['indoor-2.webp', 'Landing di Indoor, la stazione smontata', '16:9']],
  ] },
  { id: 'iris', nome: 'Iris', claim: 'Misura quello che respiri, ovunque vai.', testo: 'La landing racconta una giornata intera, dalle 07:00 alle 19:00: il colore della pagina è il livello di PM2.5 e l’orologio gigante avanza di ora in ora con chi legge. Poi la giornata diventa un grafico, Iris si smonta e si vedono le sei misure.', mk: [
    [['iris-m1.webp', 'Landing di Iris su portatile e telefono, accanto al prodotto', '16:9'], ['iris-m2.webp', 'Landing di Iris su tre telefoni', '4:3']],
    [['iris-1.webp', 'Landing di Iris, in metropolitana', '16:9'], ['iris-2.webp', 'Landing di Iris, il prodotto smontato', '16:9']],
  ] },
].filter(p => p.claim && fs.existsSync(`../concept/${p.id}/index.html`));
const video = 'video-concept.mp4', nota = 'I tre concept sono proposte: modelli 3D ricostruiti dalle foto pubbliche, testi e funzioni da confermare con TEA Group.';

const mk = ([f, t, r]) => `<button class="mk${r === '16:9' ? ' w' : ''}" aria-label="Ingrandisci: ${t}"><img src="{{${f}}}" alt="${t}" width="1600" height="${r === '16:9' ? 900 : 1200}" loading="lazy" decoding="async"></button>`;
const uno = p => `  <article class="cpt" id="${p.id}">
    <div class="conf"><div class="rv"><p class="tag">Concept</p><h3>AirQino <em>${p.nome}.</em></h3><p class="claim">${p.claim}</p><p>${p.testo}</p><button class="btn solid" data-open="${p.id}">Apri la landing di ${p.nome}</button></div>
    <button class="ipic rv" data-open="${p.id}" aria-label="Apri la landing di ${p.nome} a schermo intero"><img src="{{${p.id}.webp}}" alt="" width="1600" height="1000" loading="lazy" decoding="async"><img class="ctel" src="{{${p.id}-tel.webp}}" alt="" width="603" height="1305" loading="lazy" decoding="async"></button></div>
    ${p.mk.length ? `<div class="mocks">${p.mk.map(r => `<div class="mrow rv">${r.map(mk).join('')}</div>`).join('')}</div>` : ''}
  </article>`;
export const capitolo = () => prodotti.length < 3 ? '' : `<section class="chap wrap" id="altri-prodotti">
  <div class="chap-h">
    <h2 class="big rv">Altri tre <em>prodotti.</em></h2>
    <div class="side rv"><p class="claim">Lo stesso metodo, per tutta la linea AirQino.</p><p>Turtle, Indoor e Iris hanno ciascuno un modello 3D, una landing da aprire e le proprie immagini. Sono concept: mostrano dove può arrivare il lavoro fatto su AirQino Outdoor.</p></div>
  </div>
${fs.existsSync('media/' + video) ? `  <div class="film"><video playsinline preload="none" poster="{{video-concept.webp}}" width="1280" height="720" aria-label="Video dei tre concept"><source src="{{${video}}}" type="video/mp4"></video><button class="btn solid">Guarda il video</button></div>\n` : ''}${prodotti.map(uno).join('\n')}
  <figure class="fam3 fin rv"><button class="mk" aria-label="Ingrandisci: Turtle, Indoor e Iris insieme"><img src="{{concept-famiglia.webp}}" alt="Turtle, Indoor e Iris insieme" width="2000" height="1125" loading="lazy" decoding="async"></button></figure>
  <p class="cap">${nota}</p>
  <div class="tea"><h3 class="rv">E poi tutta <em>TEA Group.</em></h3><p class="rv">Lo stesso metodo si può applicare agli altri prodotti e servizi del gruppo.</p></div>
</section>
`;
export const scelta = () => `<div class="seg" role="group" aria-label="Concept" data-g="concept" hidden>${prodotti.map(p => `<button data-p="${p.id}">${p.nome}</button>`).join('')}</div>`;
export const voce = () => prodotti.length < 3 ? '' : '<a href="#altri-prodotti">Altri prodotti</a>';
