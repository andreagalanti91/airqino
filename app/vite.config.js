import { viteSingleFile } from 'vite-plugin-singlefile';
// dist/ è un file unico da spedire; dist-web/ ha i file separati ed è quella che va online (WEB=1).
const web = process.env.WEB;
const head = { name: 'head', transformIndexHtml: { order: 'pre', handler: h => web ? h.replace('<!--web-->', '<link rel="manifest" href="./app.webmanifest" crossorigin="use-credentials"><link rel="apple-touch-icon" href="./icona-180.png"><link rel="icon" href="./icona-180.png">') : h.replace('<!--web-->', '') } };
const font = { name: 'font', enforce: 'post', transformIndexHtml: { order: 'post', handler: (h, { bundle }) => { const f = Object.keys(bundle || {}).find(k => /latin-wght-normal.*woff2$/.test(k)); return web && f ? h.replace('<link rel="stylesheet"', `<link rel="preload" as="font" type="font/woff2" href="./${f}" crossorigin><link rel="stylesheet"`) : h; } } };
export default { base: './', publicDir: web ? 'public' : false, plugins: web ? [head, font] : [head, viteSingleFile()], build: { outDir: web ? 'dist-web' : 'dist', assetsInlineLimit: web ? 2048 : 1e8, cssCodeSplit: false, modulePreload: false, chunkSizeWarningLimit: 9000 } };
