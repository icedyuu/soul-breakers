// node sayo_look.js [out_dir] : Sayo lineup, pose sheet, 6 skins, companions + effect sprites
const { open } = require('./harness');
const fs = require('fs');
(async () => {
  const id = 'sayo', out = process.argv[2] || '../../shots_' + id;
  fs.mkdirSync(out, { recursive: true });
  const { browser, page, errors } = await open();
  const shots = await page.evaluate(id => {
    const ch = CHARS.find(c => c.id === id), R = {};
    const others = ['kazuma', 'aimi', 'haze', 'kanae'].map(k => CHARS.find(c => c.id === k));
    R.lineup = mkCanvas(1200, 460, g => {
      g.fillStyle = '#2a2838'; g.fillRect(0, 0, 1200, 460);
      [...others.slice(0, 2), ch, ...others.slice(2)].forEach((c, i) => { const x = 120 + i * 240; drawFigure(g, c, buildPose(c, 'stance'), x, 420, 1, { T: 20, scale: 1.25, expr: 'normal' }); g.fillStyle = '#fff'; g.font = '14px sans-serif'; g.fillText(c.name, x - 40, 448); });
    }).toDataURL();
    const ps = Object.keys(ch.poses).concat(['jump', 'hit', 'down', 'crouch', 'block', 'jab', 'kick', 'sweep']);
    const cols = 8, rows = Math.ceil(ps.length / cols);
    R.poses = mkCanvas(cols * 200, rows * 290, g => {
      g.fillStyle = '#2a2838'; g.fillRect(0, 0, cols * 200, rows * 290);
      ps.forEach((p, i) => { const x = 100 + (i % cols) * 200, y = 260 + Math.floor(i / cols) * 290; drawFigure(g, ch, buildPose(ch, p), x, y, 1, { T: i * 7, scale: 1.0, pal: { ...ch.colors, prop: p === 'peace' || p === 'victory' ? null : p.startsWith('tattoo') ? 'big' : 'needle', vsign: p === 'peace' || p === 'victory' ? 1 : 0, hoodUp: p === 'hood' || p === 'intro' ? 1 : 0, hot: 1 } }); g.fillStyle = '#fff'; g.font = '13px sans-serif'; g.fillText(p, x - 40, y + 20); });
    }).toDataURL();
    R.variants = mkCanvas(6 * 200, 320, g => {
      g.fillStyle = '#2a2838'; g.fillRect(0, 0, 1200, 320);
      for (let v = 0; v < 6; v++) { const x = 100 + v * 200; g.save(); const fn = varFn(ch, v); const vp = v ? varPal(ch, v, (ch.varColors && ch.varColors(v)) || ch.colors) : ch.colors;
        if (typeof withRecolor === 'function' && fn) withRecolor(fn, () => drawFigure(g, ch, buildPose(ch, 'stance'), x, 290, 1, { T: 10, pal: vp }), v === 5 ? ch.id : null); else drawFigure(g, ch, buildPose(ch, 'stance'), x, 290, 1, { T: 10, pal: vp });
        g.restore(); g.fillStyle = '#fff'; g.font = '12px sans-serif'; g.fillText(varName(ch, v), x - 50, 312); }
    }).toDataURL();
    R.fx = mkCanvas(1200, 400, g => {
      g.fillStyle = '#2a2838'; g.fillRect(0, 0, 1200, 400);
      syDrawKitty(g, 110, 140, 2.2, 1, 5, 'idle'); syDrawKitty(g, 280, 140, 2.2, 1, 5, 'pounce');
      syDrawPony(g, 480, 150, 2.2, 1, 5); syLilyDraw(g, 700, 330, 4, 1); syLilyDraw(g, 820, 330, 4, 0.3);
      for (let i = 0; i < 5; i++) syGlyph(g, i, 920 + i * 56, 80, 14, 1, 0.6);
      syMachine(g, 940, 200, 0, { mono: null }, 4, true);
      syTatDraw(g, 1060, 300, 1.4, 1, 0, 0, 1); syTatDraw(g, 940, 330, 1.0, 0.5, 0, 0, 1);
      syInkBlob(g, 600, 370, 80, 12, 1, 0, 1);
    }).toDataURL();
    return R;
  }, id);
  for (const k in shots) fs.writeFileSync(`${out}/${k}.png`, Buffer.from(shots[k].split(',')[1], 'base64'));
  console.log(errors.length ? errors.join('\n') : 'no errors');
  await browser.close();
})();
