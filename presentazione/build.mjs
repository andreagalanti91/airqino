// node build.mjs  → dist/ (cartella da pubblicare) e airqino-presentazione.html (file unico)
import fs from 'fs';import * as esbuild from 'esbuild';import {prodotti,capitolo,scelta,voce} from './src/concept.mjs';
// Prima vanno costruite landing e dashboard (npm run build nelle rispettive cartelle)
const P='..',M='media';
const mime={webp:'image/webp',mp4:'video/mp4',woff2:'font/woff2'},uri=f=>`data:${mime[f.split('.').pop()]};base64,${fs.readFileSync(`${M}/${f}`).toString('base64')}`;
const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,minify:true,write:false,format:'iife',target:'es2021',define:{LABEL:JSON.stringify(uri('label.webp'))}})).outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
const html=fs.readFileSync('src/index.html','utf8').replace('<!--CONCEPT-->',capitolo).replace('<!--SCELTA-->',scelta).replace('<!--NAV-->',voce),css=fs.readFileSync('src/style.css','utf8');
const sub=(s,f)=>s.replace(/\{\{([\w.-]+)\}\}/g,(_,n)=>f(n));
const prod={landing:'landing/dist/index.html',dashboard:'dashboard/dist/index.html',app:fs.existsSync(P+'/app/dist/index.html')?'app/dist/index.html':'presentazione/app/index.html'};
// cartella
fs.rmSync('dist',{recursive:true,force:true});for(const d of ['assets','landing','dashboard','app'])fs.mkdirSync('dist/'+d,{recursive:true});
for(const f of fs.readdirSync(M))if(f!=='label.webp')fs.copyFileSync(`${M}/${f}`,'dist/assets/'+f);
// online vanno le versioni a file separati di landing e dashboard, più leggere da aprire
for(const k of ['landing','dashboard'])fs.cpSync(`${P}/${k}/dist-web`,`dist/${k}`,{recursive:true});
if(fs.existsSync(P+'/app/dist-web'))fs.cpSync(P+'/app/dist-web','dist/app',{recursive:true});else fs.copyFileSync(`${P}/${prod.app}`,'dist/app/index.html');
// altri prodotti: landing già pronte in concept/<id>
for(const p of prodotti)fs.cpSync(`${P}/concept/${p.id}`,`dist/${p.id}`,{recursive:true});
fs.writeFileSync('dist/assets/style.css',sub(css,n=>n));fs.writeFileSync('dist/assets/main.js',js);
fs.writeFileSync('dist/index.html',sub(html,n=>'assets/'+n).replace('<!--CSS-->','<link rel="preload" as="font" type="font/woff2" href="assets/inter.woff2" crossorigin><link rel="preload" as="font" type="font/woff2" href="assets/serif.woff2" crossorigin><link rel="stylesheet" href="assets/style.css"><script defer src="assets/main.js"></script>').replace('<!--JS-->',''));
// file unico: ogni immagine una volta sola
let one=sub(html,n=>'@@'+n+'@@');const seen={};one=one.replace(/(src|poster|data-and)="@@([\w.-]+)@@"/g,(_,a,n)=>{if(n.endsWith('.mp4')&&n.startsWith('video'))return `${a}="https://andreagalanti91.github.io/airqino/assets/${n}"`;if(seen[n])return `data-from="${n}" data-at="${a}"`;seen[n]=1;return `${a}="${uri(n)}" data-id="${n}"`;});
const pre=`document.querySelectorAll('[data-from]').forEach(function(e){var o=document.querySelector('[data-id="'+e.dataset.from+'"]');e.setAttribute(e.dataset.at,o.getAttribute('src')||o.getAttribute('poster'))});`;
const ps=['landing','dashboard','app'].map(k=>`<script type="application/json" id="p-${k}">${JSON.stringify(fs.readFileSync(`${P}/${prod[k]}`,'utf8')).replace(/</g,'\\u003c')}</script>`).join('\n');
one=one.replace('<!--CSS-->',()=>`<style>${sub(css,uri)}</style>`).replace('<!--JS-->',()=>`${ps}\n<script>${pre}</script>\n<script>${js}</script>`);
fs.writeFileSync('airqino-presentazione.html',one);console.log((one.length/1e6).toFixed(1)+' MB');
// GitHub Pages: pubblica i file così come sono
fs.writeFileSync('dist/.nojekyll','');
