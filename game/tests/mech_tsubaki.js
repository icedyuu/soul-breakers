// node mech_tsubaki.js : Tsubaki mechanics — bloodlust, hunger follow-up, frenzy, six specials, grab/execution, ult once both sides
const { open } = require('./harness');
(async () => {
  const { browser, page, errors } = await open();
  const R = await page.evaluate(() => {
    const out = [], ok = (name, cond, info = '') => out.push([cond ? 'PASS' : 'FAIL', name, info]);
    const start = (p1 = 'tsubaki', p2 = 'kazuma') => { T.start(p1, p2, 'versus'); BT.p1.x = 600; BT.p2.x = 690; BT.p1.facing = 1; BT.p2.facing = -1; return [BT.p1, BT.p2]; };
    const settle = (n = 60) => { for (let i = 0; i < n; i++) T.frame(); };
    const use = (F, k) => { F.cd[k] = 0; F.setState('idle'); F.startMove(k); };
    ok('in roster', T.idx('tsubaki') >= 0);
    let [A, D] = start();
    ok('initFighter', A.bl === 0 && A.tbOn);
    use(A, 'L'); settle(20); ok('hit builds bloodlust', A.bl > 3, A.bl.toFixed(1));
    const b0 = A.bl; D.x = 1100; settle(240); ok('bloodlust decays when idle', A.bl < b0, A.bl.toFixed(2));
    [A, D] = start(); A.bl = 40; D.startMove && (D.cd.L = 0, D.setState('idle'), D.startMove('L')); settle(20); ok('getting hit drops bloodlust', A.bl < 30, A.bl.toFixed(1));
    // Wing Rend passes through
    [A, D] = start(); use(A, 'sp1'); let h0 = D.hp; settle(30); ok('wing rend hits', D.hp < h0); ok('wing rend crosses over', A.x > D.x, A.x.toFixed(0) + ' / ' + D.x.toFixed(0));
    // Second Bite only with hunger
    const bite = bl => { [A, D] = start(); A.bl = bl; use(A, 'sp1'); let got = false; for (let i = 0; i < 40; i++) { T.frame(i > 9 && i < 20 ? ['sp1'] : []); if (A.moveKey === 'secondBite') got = true; } return got; };
    ok('second bite needs hunger', !bite(0)); ok('second bite with hunger', bite(60));
    // Frenzy
    [A, D] = start(); A.bl = 99; use(A, 'L'); settle(20); ok('frenzy at 100', A.frenzyT > 0, A.frenzyT); settle(TB_CFG.frenzy.t + 10); ok('frenzy ends at 0', A.frenzyT === 0 && A.bl === 0, A.bl);
    // Chain hook pulls
    [A, D] = start(); D.x = 960; use(A, 'sp1f'); h0 = D.hp; settle(30); ok('chain hook hits at range', D.hp < h0); ok('chain hook pulls foe in', Math.abs(D.x - A.x) < 200, Math.abs(D.x - A.x).toFixed(0));
    [A, D] = start(); D.x = 1150; use(A, 'sp1f'); h0 = D.hp; settle(40); ok('chain hook range limited', D.hp === h0);
    // Parry
    [A, D] = start(); use(A, 'counter'); settle(4); D.cd.H = 0; D.setState('idle'); D.startMove('H'); h0 = D.hp; settle(50); ok('parry counters', D.hp < h0 - 80, (h0 - D.hp).toFixed(0)); ok('parry +bloodlust', A.bl >= 20, A.bl.toFixed(0));
    // Ceiling drop overhead
    [A, D] = start(); D.x = 800; use(A, 'sp2'); h0 = D.hp; settle(70); ok('ceiling drop hits', D.hp < h0, (h0 - D.hp).toFixed(0)); ok('ceiling drop lands', A.y === GROUND && !A.hidden);
    ok('ceiling drop is overhead', TSUBAKI.moves.sp2.type === 'overhead');
    // Bat step
    [A, D] = start(); D.x = 900; use(A, 'sp2f'); settle(16); ok('bat step behind foe', A.x > D.x, A.x.toFixed(0)); ok('bat step visible again', !A.hidden);
    // Mount grab + execution
    [A, D] = start(); D.x = 680; use(A, 'sp2d'); h0 = D.hp; let seen = false; for (let i = 0; i < 120; i++) { T.frame(); if (BT.cine && BT.cine.fn === CINE.tsubakiMount) seen = true; }
    const mD = h0 - D.hp; ok('mount grab cine', seen); ok('mount damage', mD > 120 && mD < 220, mD.toFixed(0));
    [A, D] = start(); D.x = 680; A.frenzyT = 200; use(A, 'sp2d'); h0 = D.hp; settle(140); const eD = h0 - D.hp; ok('last laugh bigger', eD > mD * 1.5, eD.toFixed(0)); ok('last laugh ends frenzy', A.frenzyT === 0);
    [A, D] = start(); D.x = 680; D.setState('block'); D.guard = true; use(A, 'sp2d'); h0 = D.hp; settle(100); ok('mount beats block', D.hp < h0);
    // Ult
    const ult = side => {
      T.start(side > 0 ? 'tsubaki' : 'kazuma', side > 0 ? 'kazuma' : 'tsubaki', 'versus'); const S = side > 0 ? BT.p1 : BT.p2, O = S.opp;
      S.x = side > 0 ? 500 : 900; O.x = S.x + (side > 0 ? 110 : -110); S.facing = O.x > S.x ? 1 : -1; O.facing = -S.facing; S.meter = 100; S.setState('idle'); S.startMove('ult');
      let drops = 0, last = O.hp, seen = false, tot = 0;
      for (let i = 0; i < 500; i++) { T.frame(); if (BT.cine && BT.cine.fn === CINE.tsubaki) { seen = true; if (i % 9 === 0) T.draw(); } if (O.hp < last - 0.001) { drops++; tot += last - O.hp; } last = O.hp; if (seen && !BT.cine) break; }
      return [seen, drops, tot, S.x > 40 && S.x < STAGE_W - 40, !S.hidden];
    };
    for (const s of [1, -1]) { const u = ult(s); ok('ult cine side ' + s, u[0]); ok('ult damage once side ' + s, u[1] === 1, u[1] + ' drops ' + u[2].toFixed(0)); ok('ult ends clean side ' + s, u[3] && u[4]); }
    // mirror + draw
    [A, D] = start('tsubaki', 'tsubaki'); use(A, 'L'); settle(20); ok('mirror independent bloodlust', A.bl > 0 && D.bl === 0);
    for (let i = 0; i < 30; i++) { T.frame(); T.draw(); }
    return out;
  });
  let fails = 0; for (const [s, n, i] of R) { console.log(s, n, i); if (s === 'FAIL') fails++; }
  console.log(errors.length ? 'PAGE ERRORS:\n' + errors.slice(0, 5).join('\n') : 'no page errors');
  console.log(fails ? `${fails} FAIL` : `ALL PASS (${R.length})`);
  await browser.close(); process.exit(fails || errors.length ? 1 : 0);
})();
