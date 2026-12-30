// Prepara la scheda grafica un materiale per volta, in un solo pixel: il primo disegno vero non blocca più la pagina.
// È un generatore: chi lo usa decide quando fare il passo successivo.
export function* warmUp(r, scene, cam) {
  const all = [], one = new Map(), vis = new Map();
  scene.traverse(o => { if (o.isMesh) { all.push(o); if (!one.has(o.material)) one.set(o.material, o); } });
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
// Prima che la tela sia visibile: tela minuscola, un passo per volta
export const steps = async (r, scene, cam) => { const d = r.getPixelRatio(); r.setPixelRatio(.01); for (const _ of warmUp(r, scene, cam)) await new Promise(f => setTimeout(f, 0)); r.setPixelRatio(d); };
