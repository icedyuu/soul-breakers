// node sayo_battle.js [out_dir] : Sayo in battle — every special, marks, companions, lily, ink step, permanent ink, ultimate phases
const { open } = require('./harness');
const fs = require('fs');
(async () => {
  const out = process.argv[2] || '../../shots_sayo';
  fs.mkdirSync(out, { recursive: true });
  const { browser, page, errors } = await open();
  const shot = async name => { const d = await page.evaluate(() => { T.draw(); return canvas.toDataURL(); }); fs.writeFileSync(`${out}/${name}.png`, Buffer.from(d.split(',')[1], 'base64')); };
  const setup = (o = 'kazuma', dist = 220, stage = 0) => page.evaluate(([o, dist, stage]) => { go(new Battle({ mode: 'versus', stage, p1: T.idx('sayo'), p2: T.idx(o) })); BT.phase = 'fight'; BT.p1.setState('idle'); BT.p2.setState('idle'); BT.timer = 1e9; BT.p1.ink = 100; BT.p2.x = BT.p1.x + dist; T.run(2); }, [o, dist, stage]);
  const mv = (k, n) => page.evaluate(([k, n]) => { BT.p1.cd[k] = 0; BT.p1.setState('idle'); BT.p1.startMove(k); T.run(n); }, [k, n]);
  const run = n => page.evaluate(n => T.run(n), n);
  const marks = n => page.evaluate(n => { for (let i = 0; i < n; i++) syAddMark(BT.p1, BT.p2); }, n);
  await setup(); await run(40); await shot('idle');
  await setup('kazuma', 420); await mv('sp1', 16); await shot('sp1_shot'); await run(14); await shot('sp1_hit');
  await setup('kazuma', 160); await marks(3); await run(30); await shot('marks3');
  await setup('kazuma', 320); await mv('sp1f', 30); await shot('lily_telegraph'); await run(26); await shot('lily_bloom'); await run(14); await shot('lily_hold');
  await setup('kazuma', 420); await mv('sp2d', 20); await shot('cat_appear'); await run(40); await shot('cat_track'); await run(30); await shot('cat_pounce');
  await setup('kazuma', 380); await marks(2); await mv('sp2', 14); await shot('pony'); await run(10); await shot('rainbow'); await run(12); await shot('rainbow_stars');
  await setup('kazuma', 420); await mv('counter', 8); await shot('step_dissolve'); await run(8); await shot('step_back');
  await setup('kazuma', 420); await marks(2); await mv('counter', 16); await shot('step_behind');
  await setup('kazuma', 160); await marks(5); await mv('sp2f', 10); await shot('perm_glow'); await run(10); await shot('perm_boom1'); await run(26); await shot('perm_boom_last');
  await setup('kazuma', 110); await page.evaluate(() => { BT.p1.meter = 100; BT.p1.startMove('ult'); });
  for (const f of [30, 70, 100, 150, 190, 225, 256, 266, 285, 330]) { await page.evaluate(f => { while (!BT.cine || BT.cine.f < f) { T.frame(); if (BT.cine && BT.cine.f >= f) break; if (!BT.cine && BT.p1.state !== 'attack' && BT.p1.state !== 'cine') break; } }, f); await shot('ult_' + f); }
  await run(200); await setup('kazuma', 200); await page.evaluate(() => { BT.p1.hp = 0; BT.p1.setState('defeat'); }); await run(80); await shot('defeat');
  await setup('kazuma', 200); await page.evaluate(() => { BT.p1.setState('victory'); }); await run(60); await shot('victory');
  console.log(errors.length ? errors.join('\n') : 'no errors');
  await browser.close();
})();
