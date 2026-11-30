// node mech_mobius.js : Mobius mechanics — rifts (max 3, zap, break), wink bolt turn, fold space, delayed reality,
// big weird bang, mirror double, WEIRD → UPSIDE DOWN (tilt, double rifts, no control change), ult (5 hits, both sides)
const { open } = require('./harness');
(async () => {
  const { browser, page, errors } = await open();
  const R = await page.evaluate(() => {
    const out = [], ok = (name, cond, info = '') => out.push([cond ? 'PASS' : 'FAIL', name, info]);
    const start = (p1 = 'mobius', p2 = 'kazuma') => { T.start(p1, p2, 'versus'); BT.p1.x = 600; BT.p2.x = 700; BT.p1.facing = 1; BT.p2.facing = -1; return [BT.p1, BT.p2]; };
    const settle = (n = 60) => { for (let i = 0; i < n; i++) T.frame(); };
    const use = (F, k) => { F.cd[k] = 0; F.setState('idle'); F.startMove(k); };
    ok('in roster', T.idx('mobius') >= 0);
    let [A, D] = start(); ok('init', A.weird === 0 && A.mbRifts.length === 0);
    // rifts: placement, max 3
    D.x = 1300; for (let i = 0; i < 4; i++) { A.x = 300 + i * 60; use(A, 'sp1f'); settle(30); }
    ok('max 3 rifts', mbRifts(A).length === 3, mbRifts(A).length); ok('rifts give WEIRD', A.weird >= 15, A.weird);
    // rift zaps on touch
    [A, D] = start(); D.x = 1100; use(A, 'sp1f'); settle(25); const r = mbRifts(A)[0]; let h0 = D.hp; D.x = r.x; D.y = GROUND; settle(10); ok('rift zaps the foe', D.hp < h0 && mbRifts(A).length === 0, (h0 - D.hp).toFixed(0));
    // rift breaks on foe attack
    [A, D] = start(); A.x = 400; D.x = 900; D.facing = -1; use(A, 'sp1f'); settle(25); const r2 = mbRifts(A)[0]; D.x = r2.x + 85; D.facing = -1; D.cd.H = 0; D.setState('idle'); D.startMove('H'); h0 = D.hp; settle(40); ok('foe attack breaks rift', mbRifts(A).length === 0 && A.mbStats.broken === 1, 'broken ' + A.mbStats.broken);
    // wink bolt changes direction toward a crouching / jumping foe
    [A, D] = start(); D.x = 1000; use(A, 'sp1'); settle(13); const bolt = BT.projs.find(p => p.kind === 'mbBolt'); const vy0 = bolt.vy; for (let i = 0; i < 24; i++) { D.y = GROUND - 200; D.vy = 0; T.frame(); } ok('wink bolt turns once', bolt.turned === 1 && bolt.vy < vy0, bolt.vy.toFixed(2));
    // fold space into the newest rift
    [A, D] = start(); D.x = 1200; use(A, 'sp1f'); settle(25); const rx = mbRifts(A)[0].x; use(A, 'sp2'); settle(12); ok('fold to newest rift', Math.abs(A.x - rx) < 30, A.x.toFixed(0) + ' vs ' + rx.toFixed(0)); settle(40); ok('fold not hidden after', !A.hidden);
    [A, D] = start(); A.x = 400; D.x = 900; use(A, 'sp2'); settle(14); ok('fold behind foe without rifts', A.x > D.x, A.x.toFixed(0) + ' foe ' + D.x.toFixed(0));
    // delayed reality
    [A, D] = start(); D.x = 900; use(A, 'sp2f'); h0 = D.hp; let first = -1; for (let i = 0; i < 90; i++) { T.frame(); D.x = 900; if (first < 0 && D.hp < h0) first = i; } ok('delayed reality strikes late', first >= 45 && first < 70, first);
    [A, D] = start(); D.x = 900; use(A, 'sp2f'); settle(16); D.x = 1200; h0 = D.hp; settle(70); ok('delayed reality misses if foe moved', D.hp === h0);
    // big weird bang
    [A, D] = start(); D.x = 1100; use(A, 'sp1f'); settle(25); const rb = mbRifts(A)[0]; D.x = rb.x + 70; h0 = D.hp; use(A, 'sp2d'); settle(26); ok('bang explodes rifts', D.hp < h0 - 50 && mbRifts(A).length === 0, (h0 - D.hp).toFixed(0));
    // mirror double
    [A, D] = start(); use(A, 'counter'); settle(3); D.cd.H = 0; D.setState('idle'); D.startMove('H'); h0 = D.hp; const a0 = A.hp; settle(60); ok('mirror double counters from behind', D.hp < h0 - 50 && A.hp === a0, (h0 - D.hp).toFixed(0));
    // upside down
    [A, D] = start(); mbGain(A, 100); ok('upside down at 100', A.mbUpT > 0 && A.weird === 0); settle(2); ok('world tilts (visual)', Math.abs(BT.tilt) > 0.01, BT.tilt);
    D.x = 1100; use(A, 'sp1f'); settle(25); const ru = mbRifts(A)[0]; settle(1); ok('rifts double in upside down', ru.dmg === MB_CFG.riftDmg * 2, ru.dmg);
    ok('foe controls unchanged', !('invert' in D.input) || !D.input.invert);
    settle(MB_CFG.upside + 5); ok('upside down ends, tilt resets', A.mbUpT === 0 && BT.tilt === 0);
    // ult, both sides
    const ult = side => {
      T.start(side > 0 ? 'mobius' : 'kazuma', side > 0 ? 'kazuma' : 'mobius', 'versus'); const S = side > 0 ? BT.p1 : BT.p2, O = S.opp;
      S.x = side > 0 ? 500 : 900; O.x = S.x + (side > 0 ? 110 : -110); S.facing = O.x > S.x ? 1 : -1; O.facing = -S.facing; S.meter = 100; S.setState('idle'); S.startMove('ult');
      let drops = 0, last = O.hp, seen = false, tot = 0;
      for (let i = 0; i < 500; i++) { T.frame(); if (BT.cine && BT.cine.fn === CINE.mobius) { seen = true; if (i % 9 === 0) T.draw(); } if (O.hp < last - 0.001) { drops++; tot += last - O.hp; } last = O.hp; if (seen && !BT.cine) break; }
      return [seen, drops, tot, O.hidden, BT.tilt];
    };
    for (const s of [1, -1]) { const u = ult(s); ok('ult side ' + s, u[0] && u[1] === 5 && !u[3] && u[4] === 0, u[1] + ' hits ' + u[2].toFixed(0)); }
    for (let i = 0; i < 20; i++) { T.frame(); T.draw(); }
    return out;
  });
  let fails = 0; for (const [s, n, i] of R) { console.log(s, n, i); if (s === 'FAIL') fails++; }
  console.log(errors.length ? 'PAGE ERRORS:\n' + errors.slice(0, 5).join('\n') : 'no page errors');
  console.log(fails ? `${fails} FAIL` : `ALL PASS (${R.length})`);
  await browser.close(); process.exit(fails || errors.length ? 1 : 0);
})();
