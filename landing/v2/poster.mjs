// Prepara le immagini di apertura (assets/apre-*.webp): la prima inquadratura della scena 3D, divisa in tre strati
// (muro con l'ombra, luce sulla scritta, stazione ritagliata). Si vedono subito, poi subentra il 3D.
// Da rifare solo se cambia la prima inquadratura. Servono playwright e Pillow, che non sono tra le dipendenze:
//   npm run build && PLAYWRIGHT=/cartella/node_modules/ node v2/poster.mjs
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import os from 'os'; import path from 'path'; import { execFileSync } from 'child_process';
const here = path.dirname(new URL(import.meta.url).pathname), dist = path.join(here, '../dist-web'), out = path.join(here, 'assets'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'apre-'));
const pw = createRequire(process.env.PLAYWRIGHT || import.meta.url)('playwright');
const type = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', webp: 'image/webp', woff2: 'font/woff2' };
const srv = http.createServer((q, s) => { const f = path.join(dist, q.url === '/' ? 'index.html' : decodeURIComponent(q.url)); if (!fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': type[f.split('.').pop()] || 'application/octet-stream' }); s.end(fs.readFileSync(f)); }).listen(0);
const b = await pw.chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
// l = larghe, m = quasi quadrate, s = verticali da tablet, t = telefono
// larghezza e altezza della finestra (decidono la composizione), densità, proporzione dell'immagine salvata
const views = { l: [3240, 1080, 1, 3], m: [1436, 1080, 1, 1.6], s: [780, 1080, 1, 1.05], t: [740, 1080, 1.5, .6852] };
for (const [k, [width, height, deviceScaleFactor, asp]] of Object.entries(views)) {
  const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor });
  await p.addInitScript(() => { window.__snap = 1; }); await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction('window.ready', { timeout: 90000 }); await p.waitForTimeout(2500);
  const L = await p.evaluate(([tel, asp]) => {
    const { scene, r, cam, p } = __api, T = p.mats.dome.color.constructor, rig = p.holder.parent, sun = scene.children.find(o => o.isSpotLight), wall = scene.children.find(o => o.geometry?.parameters?.width === 60);
    const words = scene.children.filter(o => o.isMesh && o !== wall); words.forEach(w => w.visible = false); p.parts.core.visible = p.parts.fan.visible = false;
    r.setSize(Math.round(innerHeight * asp), innerHeight, false); cam.aspect = asp; cam.updateProjectionMatrix();
    if (tel) { const d = rig.position.x; rig.position.x -= d; sun.position.x -= d; sun.target.position.x -= d; sun.target.updateMatrixWorld(); } // sul telefono lo spostamento lo fa il CSS
    const shot = () => { r.render(scene, cam); return r.domElement.toDataURL('image/png'); }, o = {}, seen = new Set(); p.holder.traverse(m => m.isMesh && seen.add(m.material));
    seen.forEach(m => { m.colorWrite = false; m.depthWrite = false; }); o.muro = shot();
    const c = wall.material.color.clone(); wall.material.color.set('#fff'); wall.material.bumpScale = 0; o.luce = shot(); wall.material.color.copy(c);
    seen.forEach(m => { m.colorWrite = true; m.depthWrite = true; }); wall.visible = false; scene.background = new T(0); o.nero = shot(); scene.background = new T(0xffffff); o.bianco = shot(); return o;
  }, [k === 't', asp]);
  for (const [n, d] of Object.entries(L)) fs.writeFileSync(path.join(tmp, `${k}-${n}.png`), Buffer.from(d.split(',')[1], 'base64')); await p.close();
}
await b.close(); srv.close();
fs.writeFileSync(path.join(tmp, 'monta.py'), `import sys
from PIL import Image, ImageChops, ImageFilter
import numpy as np
t, o = sys.argv[1:]
for k in 'lmst':
    I = lambda n: Image.open(f'{t}/{k}-{n}.png').convert('RGB')
    I('muro').save(f'{o}/apre-{k}-muro.webp', quality=72, method=6)
    w = I('luce'); w.resize((w.width // 3, w.height // 3), Image.LANCZOS).save(f'{o}/apre-{k}-luce.webp', quality=70, method=6)
    a, b = np.asarray(I('nero'), float), np.asarray(I('bianco'), float)
    al = np.clip(1 - (b - a).mean(2) / 255, 0, 1); rgb = np.clip(a / np.maximum(al, 1e-3)[..., None], 0, 255)
    im = Image.fromarray(np.dstack([rgb, al * 255]).round().astype('uint8'), 'RGBA'); x0, y0, x1, y1 = im.getchannel('A').point(lambda v: 255 if v > 3 else 0).getbbox()
    im.crop((x0, y0, x1, y1)).save(f'{o}/apre-{k}-stazione.webp', quality=82, alpha_quality=90, method=6)
    W, H = im.size; print(k, {'left': round((x0 - W / 2) / H * 100, 3), 'top': round(y0 / H * 100, 3), 'width': round((x1 - x0) / H * 100, 3), 'height': round((y1 - y0) / H * 100, 3), 'aspect': round(W / H, 4)})
`);
console.log(execFileSync('python3', [path.join(tmp, 'monta.py'), tmp, out]).toString());
