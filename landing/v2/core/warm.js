// Prepara la scheda grafica un materiale per volta, in un solo pixel: il primo disegno vero non blocca più la pagina.
// È un generatore: chi lo usa decide quando fare il passo successivo.
export function* warmUp(r, scene, cam, only) {
  const all = [], one = new Map(), vis = new Map();
  scene.traverse(o => { if (o.isMesh) { all.push(o); if (!one.has(o.material) && !only) one.set(o.material, o); } }); only?.forEach(g => g.traverse(o => { if (o.isMesh && !one.has(o.material)) one.set(o.material, o); }));
  const auto = r.shadowMap.autoUpdate; let n = 0;
  for (const m of one.values()) {
    r.shadowMap.autoUpdate = auto && n++ < 1; // le ombre bastano al primo passo
    vis.clear(); const show = (o, v) => { if (!vis.has(o)) vis.set(o, o.visible); o.visible = v; };
    for (const o of all) show(o, o === m); for (let p = m.parent; p; p = p.parent) show(p, true);
    const cull = m.frustumCulled; m.frustumCulled = false; r.setScissorTest(true); r.setScissor(0, 0, 1, 1);
    try { r.render(scene, cam); } finally { r.setScissorTest(false); r.shadowMap.autoUpdate = auto; m.frustumCulled = cull; vis.forEach((v, o) => o.visible = v); }
    yield;
  }
}
// Passa la mano al browser tra un passo e l'altro (setTimeout rallenta molto nelle schede in secondo piano)
const breathe = () => new Promise(f => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); f(); }; c.port2.postMessage(0); });
// Un materiale per volta anche qui: tra uno e l'altro la pagina risponde. Poi si aspetta che la scheda grafica finisca.
export const compile = async (r, scene, cam) => {
  const one = new Map(); scene.traverse(o => { if (o.isMesh && !one.has(o.material)) one.set(o.material, o); });
  for (const o of one.values()) { r.compile(o, cam, scene); await breathe(); }
  await Promise.race([r.compileAsync(scene, cam).catch(() => { }), new Promise(f => setTimeout(f, 15000))]);
};
// Prima che la tela sia visibile: tela minuscola, un passo per volta
export const steps = async (r, scene, cam) => { await compile(r, scene, cam); const d = r.getPixelRatio(); r.setPixelRatio(.01); for (const _ of warmUp(r, scene, cam)) await breathe(); r.setPixelRatio(d); };
