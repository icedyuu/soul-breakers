// node newf_look.js <id> [out_dir] : lineup, pose sheet, 6 skins + battle / ultimate screenshots of one fighter
const { open } = require('./harness');
const fs = require('fs');
(async () => {
  const id = process.argv[2], out = process.argv[3] || '../../shots_' + id;
  fs.mkdirSync(out, { recursive: true });
  const { browser, page, errors } = await open();
  const shots = await page.evaluate(id => {
    const ch = CHARS.find(c => c.id === id), R = {};
    const others = ['kazuma', 'aimi', 'haze', 'sayo'].map(k => CHARS.find(c => c.id === k));
    R.lineup = mkCanvas(1200, 460, g => {
      g.fillStyle = '#2a2838'; g.fillRect(0, 0, 1200, 460);
      [...others.slice(0, 2), ch, ...others.slice(2)].forEach((c, i) => { const x = 120 + i * 240; drawFigure(g, c, buildPose(c, 'stance'), x, 420, 1, { T: 20, scale: 1.25, expr: 'normal' }); g.fillStyle = '#fff'; g.font = '14px sans-serif'; g.fillText(c.name, x - 40, 448); });
    }).toDataURL();
    const ps = Object.keys(ch.poses).concat(['jump', 'hit', 'crouch', 'block']);
    const cols = 8, rows = Math.ceil(ps.length / cols);
    R.poses = mkCanvas(cols * 200, rows * 290, g => {
      g.fillStyle = '#2a2838'; g.fillRect(0, 0, cols * 200, rows * 290);
      ps.forEach((p, i) => { const x = 100 + (i % cols) * 200, y = 260 + Math.floor(i / cols) * 290; drawFigure(g, ch, buildPose(ch, p), x, y, 1, { T: i * 7, scale: 1.0 }); g.fillStyle = '#fff'; g.font = '13px sans-serif'; g.fillText(p, x - 40, y + 20); });
    }).toDataURL();
    R.variants = mkCanvas(6 * 200, 320, g => {
      g.fillStyle = '#2a2838'; g.fillRect(0, 0, 1200, 320);
      for (let v = 0; v < 6; v++) { const x = 100 + v * 200; g.save(); const fn = varFn(ch, v); const vp = v === 5 && typeof cosPal === 'function' && cosPal(ch) ? cosPal(ch) : v ? varPal(ch, v, (ch.varColors && ch.varColors(v)) || ch.colors) : ch.colors;
        if (typeof withRecolor === 'function' && fn) withRecolor(fn, () => drawFigure(g, ch, buildPose(ch, 'stance'), x, 290, 1, { T: 10, pal: vp }), v === 5 ? ch.id : null); else drawFigure(g, ch, buildPose(ch, 'stance'), x, 290, 1, { T: 10, pal: vp });
        g.restore(); g.fillStyle = '#fff'; g.font = '12px sans-serif'; g.fillText(varName(ch, v), x - 50, 312); }
    }).toDataURL();
    return R;
  }, id);
  for (const k in shots) fs.writeFileSync(`${out}/${k}.png`, Buffer.from(shots[k].split(',')[1], 'base64'));
  // battle + ultimate frames
  const frames = (process.env.SB_ULTF || '30,70,120,180,230').split(',').map(Number);
  await page.evaluate(id => { T.start(id, 'kazuma', 'versus'); BT.p1.x = 560; BT.p2.x = 680; for (let i = 0; i < 30; i++) T.frame(); T.draw(); }, id);
  await page.screenshot({ path: `${out}/battle.png` });
  await page.evaluate(id => { const S = BT.p1; S.meter = 100; S.x = 560; BT.p2.x = 670; S.setState('idle'); S.startMove('ult'); for (let i = 0; i < 400 && !BT.cine; i++) T.frame(); window.__cf = 0; }, id);
  for (const f of frames) { await page.evaluate(f => { while (BT.cine && BT.cine.f < f) T.frame(); T.draw(); }, f); await page.screenshot({ path: `${out}/ult_${f}.png` }); }
  console.log(errors.length ? errors.join('\n') : 'no errors');
  await browser.close();
})();
