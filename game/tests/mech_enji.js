// node mech_enji.js : Enji mechanics — heat, scar-capped regen, self damage, low-HP mode, six specials, burn, ult once
const { open } = require('./harness');
(async () => {
  const { browser, page, errors } = await open();
  const R = await page.evaluate(() => {
    const out = [], ok = (name, cond, info = '') => out.push([cond ? 'PASS' : 'FAIL', name, info]);
    const start = (p1 = 'enji', p2 = 'kazuma') => { T.start(p1, p2, 'versus'); BT.p1.x = 600; BT.p2.x = 690; BT.p1.facing = 1; BT.p2.facing = -1; return [BT.p1, BT.p2]; };
    const settle = (n = 60) => { for (let i = 0; i < n; i++) T.frame(); };
    const use = (F, k) => { F.cd[k] = 0; F.setState('idle'); F.startMove(k); };
    const hitMe = (A, D, k = 'H') => { D.cd[k] = 0; D.setState('idle'); D.startMove(k); settle(40); };
    ok('in roster', T.idx('enji') >= 0);
    let [A, D] = start(); ok('init', A.heat === 0 && A.scar === 0 && A.maxHp === BALANCE.enji.hp);
    use(A, 'H'); settle(30); ok('dealing damage gives heat', A.heat > 3, A.heat.toFixed(1));
    [A, D] = start(); const hp0 = A.hp; hitMe(A, D); const lost = hp0 - A.hp; ok('scar = 30% of damage', Math.abs(A.scar - lost * 0.3) < 1, A.scar.toFixed(1) + ' / ' + lost.toFixed(1)); ok('taking damage gives heat', A.heat > 0);
    D.x = 1200; settle(2200); ok('regen up to the scar line', Math.abs(A.hp - (A.maxHp - A.scar)) < 1, A.hp.toFixed(1) + ' cap ' + (A.maxHp - A.scar).toFixed(1));
    [A, D] = start(); A.hp = A.maxHp - 200; A.enHp = A.hp; D.x = 1200; settle(60); const hA = A.hp; settle(300); const r1 = A.hp - hA;
    [A, D] = start(); A.hp = A.maxHp * 0.2; A.enHp = A.hp; D.x = 1200; settle(60); const hB = A.hp; settle(300); const r2 = A.hp - hB; ok('low HP regen x2', r2 > r1 * 1.8, r1.toFixed(1) + ' / ' + r2.toFixed(1));
    [A, D] = start(); for (let i = 0; i < 40; i++) { A.scar = Math.min(A.maxHp * 0.25, A.scar + 300); } ok('scar capped at 25%', A.scar <= A.maxHp * 0.25 + 0.01);
    // heat bonus + armor
    [A, D] = start(); A.heat = 0; use(A, 'H'); let h0 = D.hp; settle(30); const d0 = h0 - D.hp;
    [A, D] = start(); A.heat = 100; use(A, 'H'); h0 = D.hp; settle(30); const d1 = h0 - D.hp; ok('heat raises damage ~20%', d1 > d0 * 1.15 && d1 < d0 * 1.25, d0.toFixed(0) + ' → ' + d1.toFixed(0));
    [A, D] = start(); A.heat = 90; D.cd.L = 0; D.setState('idle'); D.startMove('L'); settle(2); use(A, 'H'); ok('H armor at 70+ heat', A.armorLeft === 1);
    // Ember Rush self damage
    [A, D] = start(); h0 = A.hp; use(A, 'sp1f'); ok('ember rush costs 3% HP', Math.abs(h0 - A.hp - 33) < 0.5, (h0 - A.hp).toFixed(1)); ok('ember rush +20 heat', A.heat >= 20); ok('self damage leaves no scar', A.scar === 0);
    let dH = D.hp; settle(60); ok('ember rush hits 4x', D.comboHits >= 4 || dH - D.hp > 100, (dH - D.hp).toFixed(0));
    [A, D] = start(); A.hp = A.maxHp * 0.2; A.enHp = A.hp; h0 = A.hp; use(A, 'sp1f'); ok('low HP: rush free, no heat', A.hp === h0 && A.heat === 0);
    [A, D] = start(); A.hp = 20; A.enHp = A.hp; ok('self damage never lethal', (() => { A.hp = 40; A.enHp = 40; use(A, 'sp1f'); return A.hp > 0; })());
    // Fire Punch, Burn Through, Pillar Leap
    [A, D] = start(); use(A, 'sp1'); h0 = D.hp; settle(30); ok('fire punch hits', D.hp < h0 - 80, (h0 - D.hp).toFixed(0));
    [A, D] = start(); use(A, 'counter'); settle(4); D.cd.L = 0; D.setState('idle'); D.startMove('L'); h0 = D.hp; settle(40); ok('burn through armors + hits', D.hp < h0 - 60 && A.state !== 'hit', (h0 - D.hp).toFixed(0));
    [A, D] = start(); D.x = 900; use(A, 'sp2'); h0 = D.hp; settle(60); ok('pillar leap hits from range', D.hp < h0, (h0 - D.hp).toFixed(0)); ok('pillar leap lands', A.y === GROUND);
    // Ignition grab + burn
    [A, D] = start(); D.x = 670; use(A, 'sp2f'); h0 = D.hp; settle(60); ok('ignition grab', D.hp < h0 - 80, (h0 - D.hp).toFixed(0)); ok('foe burns', D.enBurnT > 200);
    const hb = D.hp; D.x = 1200; settle(360); ok('burn ticks ~96', hb - D.hp > 80 && hb - D.hp < 110, (hb - D.hp).toFixed(0)); ok('burn ends', D.enBurnT === 0);
    // Regrowth
    [A, D] = start(); A.hp = A.maxHp - 300; A.enHp = A.hp; D.x = 1200; h0 = A.hp; use(A, 'sp2d'); settle(110); ok('regrowth heals', A.hp - h0 > 60, (A.hp - h0).toFixed(0));
    [A, D] = start(); A.scar = 100; A.hp = A.maxHp - 120; A.enHp = A.hp; D.x = 1200; use(A, 'sp2d'); settle(110); ok('regrowth stops at the scar', A.hp <= A.maxHp - 100 + 0.5, A.hp.toFixed(0));
    [A, D] = start(); A.hp = A.maxHp - 300; A.enHp = A.hp; use(A, 'sp2d'); settle(20); D.cd.H = 0; D.setState('idle'); D.startMove('H'); settle(30); ok('regrowth interrupted by a hit', A.state !== 'attack' || A.moveKey !== 'sp2d');
    // tag clears burn
    [A, D] = start(); D.enBurnT = 100; tagClearMarks(D); ok('tag clears burn', !D.enBurnT);
    const ult = side => {
      T.start(side > 0 ? 'enji' : 'kazuma', side > 0 ? 'kazuma' : 'enji', 'versus'); const S = side > 0 ? BT.p1 : BT.p2, O = S.opp;
      S.x = side > 0 ? 500 : 900; O.x = S.x + (side > 0 ? 110 : -110); S.facing = O.x > S.x ? 1 : -1; O.facing = -S.facing; S.meter = 100; S.setState('idle'); S.startMove('ult');
      let drops = 0, last = O.hp, seen = false, tot = 0; const s0 = S.hp;
      for (let i = 0; i < 500; i++) { T.frame(); if (BT.cine && BT.cine.fn === CINE.enji) { seen = true; if (i % 9 === 0) T.draw(); } if (O.hp < last - 0.001) { drops++; tot += last - O.hp; } last = O.hp; if (seen && !BT.cine) break; }
      return [seen, drops, tot, s0 - S.hp, S.heat];
    };
    for (const s of [1, -1]) { const u = ult(s); ok('ult cine side ' + s, u[0]); ok('ult damage once side ' + s, u[1] === 1, u[1] + ' drops ' + u[2].toFixed(0)); ok('ult costs ~5% HP, heat full side ' + s, u[3] > 40 && u[3] < 70 && u[4] === 100, u[3].toFixed(0)); }
    for (let i = 0; i < 20; i++) { T.frame(); T.draw(); }
    return out;
  });
  let fails = 0; for (const [s, n, i] of R) { console.log(s, n, i); if (s === 'FAIL') fails++; }
  console.log(errors.length ? 'PAGE ERRORS:\n' + errors.slice(0, 5).join('\n') : 'no page errors');
  console.log(fails ? `${fails} FAIL` : `ALL PASS (${R.length})`);
  await browser.close(); process.exit(fails || errors.length ? 1 : 0);
})();
