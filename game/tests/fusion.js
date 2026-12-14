// TAG FUSION ultimates: node fusion.js — input orders, conditions, every pair on both sides, draw at many timings
const { open } = require('./harness');
(async () => {
  const { browser, page, errors } = await open();
  let bad = 0;
  const check = (name, ok, info = '') => { console.log(`${ok ? 'ok ' : 'BAD'} ${name} ${info}`); if (!ok) bad++; };
  const r = await page.evaluate(() => {
    const T2 = (a, b, c, d) => { go(new Battle({ mode: 'versus', stage: 0, p1: T.idx(a), p2: T.idx(c), tag: { t: [[T.idx(a), T.idx(b)], [T.idx(c), T.idx(d)]], v: [[0, 0], [0, 0]] } })); BT.phase = 'fight'; BT.pf = 0; BT.p1.setState('idle'); BT.p2.setState('idle'); BT.team[0].cd = BT.team[1].cd = 0; T.run(3); BT.p1.x = BT.p2.x - 150; };
    const runCine = () => { let c = 0, err = null; for (let i = 0; i < 420; i++) { T.frame(); if (BT.cine) c++; if (i % 3 === 0) { try { T.draw(); } catch (e) { err = String(e); } } } return [c, err]; };
    const o = {};
    T2('kazuma', 'yoru', 'goro', 'nue'); BT.p1.meter = 100; T.frame(['tag', 'sp2']); o.simul = BT.p1.moveKey; [o.cine, o.err] = runCine(); o.dmg = BT.p2.maxHp - BT.p2.hp; o.afterId = BT.p1.ch.id; o.meter = BT.p1.meter;
    T2('kazuma', 'yoru', 'goro', 'nue'); BT.p1.meter = 100; T.frame(['tag']); o.tagWait = BT.p1.ch.id; T.frame(['sp1']); o.tagFirst = BT.p1.moveKey;
    T2('kazuma', 'yoru', 'goro', 'nue'); BT.p1.meter = 100; T.frame(['sp2']); const k0 = BT.p1.moveKey; T.frame(['tag']); o.spFirst = [k0, BT.p1.moveKey, BT.p1.cd[k0] | 0];
    T2('kazuma', 'yoru', 'goro', 'nue'); BT.p1.meter = 100; T.frame(['tag']); T.run(4); o.plainTag = BT.p1.ch.id;
    T2('kazuma', 'yoru', 'goro', 'nue'); BT.p1.meter = 99; T.frame(['tag', 'sp2']); o.noMeter = BT.p1.moveKey;
    T2('kazuma', 'sera', 'goro', 'nue'); BT.p1.meter = 100; T.frame(['tag', 'sp2']); o.noPair = BT.p1.moveKey;
    T2('kazuma', 'yoru', 'goro', 'nue'); BT.p1.meter = 100; BT.team[0].s[1].dead = true; T.frame(['tag', 'sp2']); o.deadPartner = BT.p1.moveKey;
    // cancel from a connected normal
    T2('kazuma', 'yoru', 'goro', 'nue'); BT.p1.meter = 100; BT.p1.x = BT.p2.x - 100; T.frame(['heavy']); let can = null; for (let i = 0; i < 30 && !can; i++) { T.frame(BT.p1.connectedHit ? ['tag', 'sp2'] : []); if (BT.p1.moveKey === 'fusion') can = i; } o.cancel = can;
    // out of range: whiffs, no cinematic, meter spent
    T2('kazuma', 'yoru', 'goro', 'nue'); BT.p1.x = BT.p2.x - 700; BT.p1.meter = 100; T.frame(['tag', 'sp2']); let bc = 0; for (let i = 0; i < 160; i++) { T.frame(); if (BT.cine) bc++; } o.blocked = [bc, BT.p1.meter | 0];
    // every pair, both orders, both sides
    o.pairs = [];
    for (const d of FUSIONS) for (const [a, b] of [[d.a, d.b], [d.b, d.a]]) for (const side of [0, 1]) {
      if (side === 0) { T2(a, b, 'goro', 'nue'); BT.p1.meter = 100; T.frame(['tag', 'sp2']); }
      else { T2('goro', 'nue', a, b); BT.p2.x = BT.p1.x + 150; BT.p2.meter = 100; BT.inputs[1].buf.tag = 10; BT.inputs[1].buf.sp2 = 10; T.frame(); }
      const F = side ? BT.p2 : BT.p1, O = side ? BT.p1 : BT.p2, k = F.moveKey, h0 = O.hp, [c, err] = runCine();
      o.pairs.push([a + '+' + b + '@' + (side + 1), k, c, Math.round(h0 - O.hp), err]);
    }
    return o;
  });
  check('TAG+SP2 together starts the fusion', r.simul === 'fusion');
  check('fusion cinematic plays, no draw error', r.cine > 240 && !r.err, `${r.cine} ${r.err || ''}`);
  check('fusion damage in range', r.dmg > 250 && r.dmg < 420, r.dmg | 0);
  check('point fighter stays, meter spent', r.afterId === 'kazuma' && r.meter < 10, `${r.afterId} ${r.meter | 0}`);
  check('TAG first waits a moment for SP', r.tagWait === 'kazuma' && r.tagFirst === 'fusion', `${r.tagWait} ${r.tagFirst}`);
  check('SP first converts the special (cd refunded)', r.spFirst[1] === 'fusion' && r.spFirst[2] === 0, JSON.stringify(r.spFirst));
  check('lone TAG with full meter still tags', r.plainTag === 'yoru', r.plainTag);
  check('no fusion without full meter', r.noMeter !== 'fusion', r.noMeter);
  check('no fusion for a non-fusion team', r.noPair !== 'fusion', r.noPair);
  check('no fusion with a K.O.d partner', r.deadPartner !== 'fusion', r.deadPartner);
  check('cancel from a connected heavy', r.cancel !== null, r.cancel);
  check('whiffed fusion: no cinematic, meter spent', r.blocked[0] === 0 && r.blocked[1] < 10, JSON.stringify(r.blocked));
  for (const p of r.pairs) check('pair ' + p[0], p[1] === 'fusion' && p[2] > 240 && p[3] > 200 && !p[4], JSON.stringify(p.slice(1)));
  check('no page errors', !errors.length, errors.slice(0, 3).join(' | '));
  await browser.close();
  console.log(bad ? `${bad} BAD` : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
