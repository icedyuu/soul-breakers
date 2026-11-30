// node mech_hibi.js : Hibi mechanics — DAYS gain, GROW UP, form sizes / hurtbox / dmg, auto BROKEN, mend, MEMORY,
// form specials differ, round reset, ult (both sides)
const { open } = require('./harness');
(async () => {
  const { browser, page, errors } = await open();
  const R = await page.evaluate(() => {
    const out = [], ok = (name, cond, info = '') => out.push([cond ? 'PASS' : 'FAIL', name, info]);
    const start = (p1 = 'hibi', p2 = 'kazuma') => { T.start(p1, p2, 'versus'); BT.p1.x = 600; BT.p2.x = 700; BT.p1.facing = 1; BT.p2.facing = -1; return [BT.p1, BT.p2]; };
    const settle = (n = 60) => { for (let i = 0; i < n; i++) T.frame(); };
    const use = (F, k) => { F.cd[k] = 0; F.setState('idle'); F.startMove(k); };
    ok('in roster', T.idx('hibi') >= 0);
    let [A, D] = start(); ok('starts as CHILD', A.hbForm === 0 && Math.abs(A.s - 0.86) < 0.01, A.s);
    D.x = 1200; settle(300); ok('DAYS fill over time', A.days > 8, A.days.toFixed(1));
    // grow up needs 100
    A.days = 50; use(A, 'sp2d'); settle(25); ok('no grow below 100', A.hbForm === 0);
    const hu0 = A.hurtbox().h;
    A.days = 100; use(A, 'sp2d'); settle(25); ok('grow → TEEN', A.hbForm === 1 && A.days < 5);
    A.days = 100; use(A, 'sp2d'); settle(25); ok('grow → ADULT', A.hbForm === 2 && A.s > 1.0, A.s); ok('adult hurtbox taller', A.hurtbox().h > hu0, hu0.toFixed(0) + ' → ' + A.hurtbox().h.toFixed(0));
    // damage by form
    const dmgOf = (form, k) => { [A, D] = start(); A.hbForm = form; hbApply(A); use(A, k); const h = D.hp; settle(60); return h - D.hp; };
    const c1 = dmgOf(0, 'H'), a1 = dmgOf(2, 'H'); ok('adult hits harder than child', a1 > c1 * 1.15, c1.toFixed(0) + ' / ' + a1.toFixed(0));
    // specials differ per form
    const s0 = dmgOf(0, 'sp1f'), s2 = dmgOf(2, 'sp1f'); ok('growing pains differs (child flurry / briefcase)', s2 > s0 + 10, s0.toFixed(0) + ' / ' + s2.toFixed(0));
    [A, D] = start(); A.hbForm = 2; hbApply(A); D.x = 1100; use(A, 'sp1'); settle(14); ok('adult plane = 3 planes', BT.projs.filter(p => p.kind === 'hbPlane').length === 3);
    [A, D] = start(); A.hbForm = 3; hbApply(A); D.x = 1100; use(A, 'sp1'); settle(14); ok('broken = paper ball (low)', BT.projs.some(p => p.kind === 'hbBall' && p.type === 'low'));
    // auto BROKEN under 30 %
    [A, D] = start(); A.hp = A.maxHp * 0.25; settle(3); ok('breaks under 30% HP', A.hbForm === 3 && A.hbBroke);
    // mend from BROKEN
    const hp0 = A.hp; A.days = 100; use(A, 'sp2d'); settle(25); ok('pieced together → ADULT + heal', A.hbForm === 2 && A.hp > hp0, (A.hp - hp0).toFixed(0));
    settle(5); ok('does not re-break the same round', A.hbForm === 2);
    // memory
    [A, D] = start(); D.x = 1200; use(A, 'sp2f'); settle(20); ok('memory needs a past', A.hbMemT === 0);
    A.days = 100; use(A, 'sp2d'); settle(25); use(A, 'sp2f'); settle(20); ok('memory → previous form', hbForm(A) === 0 && A.hbMemT > 0 && Math.abs(A.s - 0.86) < 0.01, A.s);
    settle(HB_CFG.memT + 5); ok('memory ends', hbForm(A) === 1 && Math.abs(A.s - 0.95) < 0.01, A.s);
    // round reset
    [A, D] = start(); A.hbForm = 2; hbApply(A); BT.newRound(false); ok('form resets each round', BT.p1.hbForm === 0 && Math.abs(BT.p1.s - 0.86) < 0.01);
    const ult = side => {
      T.start(side > 0 ? 'hibi' : 'kazuma', side > 0 ? 'kazuma' : 'hibi', 'versus'); const S = side > 0 ? BT.p1 : BT.p2, O = S.opp;
      S.x = side > 0 ? 500 : 900; O.x = S.x + (side > 0 ? 110 : -110); S.facing = O.x > S.x ? 1 : -1; O.facing = -S.facing; S.meter = 100; S.setState('idle'); S.startMove('ult');
      let drops = 0, last = O.hp, seen = false, tot = 0;
      for (let i = 0; i < 500; i++) { T.frame(); if (BT.cine && BT.cine.fn === CINE.hibi) { seen = true; if (i % 9 === 0) T.draw(); } if (O.hp < last - 0.001) { drops++; tot += last - O.hp; } last = O.hp; if (seen && !BT.cine) break; }
      return [seen, drops, tot];
    };
    for (const s of [1, -1]) { const u = ult(s); ok('ult side ' + s, u[0] && u[1] === 4, u[1] + ' hits ' + u[2].toFixed(0)); }
    for (let i = 0; i < 20; i++) { T.frame(); T.draw(); }
    return out;
  });
  let fails = 0; for (const [s, n, i] of R) { console.log(s, n, i); if (s === 'FAIL') fails++; }
  console.log(errors.length ? 'PAGE ERRORS:\n' + errors.slice(0, 5).join('\n') : 'no page errors');
  console.log(fails ? `${fails} FAIL` : `ALL PASS (${R.length})`);
  await browser.close(); process.exit(fails || errors.length ? 1 : 0);
})();
