// node mech_kosei.js : Kosei mechanics — focus gains/losses, mushin, stances, iai hold, parry/perfect, delayed cut, ult
const { open } = require('./harness');
(async () => {
  const { browser, page, errors } = await open();
  const R = await page.evaluate(() => {
    const out = [], ok = (name, cond, info = '') => out.push([cond ? 'PASS' : 'FAIL', name, info]);
    const start = (p1 = 'kosei', p2 = 'kazuma') => { T.start(p1, p2, 'versus'); BT.p1.x = 600; BT.p2.x = 700; BT.p1.facing = 1; BT.p2.facing = -1; return [BT.p1, BT.p2]; };
    const settle = (n = 60) => { for (let i = 0; i < n; i++) T.frame(); };
    const use = (F, k) => { F.cd[k] = 0; F.setState('idle'); F.startMove(k); };
    ok('in roster', T.idx('kosei') >= 0);
    let [A, D] = start(); ok('init', A.focus === 0 && !A.nito);
    // parry + perfect
    use(A, 'counter'); settle(3); D.cd.H = 0; D.setState('idle'); D.startMove('H'); let h0 = D.hp; settle(60); ok('blade catch counters', D.hp < h0 - 50, (h0 - D.hp).toFixed(0)); const fA = A.focus; ok('focus from parry', fA >= 1, fA);
    [A, D] = start(); D.cd.H = 0; D.setState('idle'); D.startMove('H'); for (let i = 0; i < 40; i++) { if (D.hitActive || (D.mf >= D.move.st - 2)) break; T.frame(); } use(A, 'counter'); h0 = D.hp; settle(60); ok('perfect parry +2', A.focus >= 2, A.focus + ' perf ' + A.ksStats.perfect);
    // whiff loses focus
    [A, D] = start(); A.focus = 3; D.x = 1100; use(A, 'H'); settle(60); ok('whiffed H −1 focus', A.focus === 2, A.focus);
    // whiff punish
    [A, D] = start(); D.x = 760; D.cd.H = 0; D.setState('idle'); D.startMove('H'); settle(D.move.st + D.move.act + 2); use(A, 'sp1f'); settle(30); ok('whiff punish +1', A.ksStats.punish >= 1, A.focus);
    // mushin
    [A, D] = start(); A.meter = 0; ksGain(A, 5); ok('mushin at 5', A.mushinT > 0 && A.meter >= 50); settle(KS_CFG.mushin + 5); ok('mushin ends, focus 0', A.mushinT === 0 && A.focus === 0);
    // stance change
    [A, D] = start(); use(A, 'sp2d'); settle(20); ok('stance → nito', A.nito); use(A, 'sp2d'); settle(20); ok('stance → itto', !A.nito);
    const dmgOf = (nito, k) => { [A, D] = start(); A.nito = nito; use(A, k); const h = D.hp; settle(50); return h - D.hp; };
    const i1 = dmgOf(false, 'sp1'), n1 = dmgOf(true, 'sp1'); ok('iai itto 1 cut / nito 2 cuts', i1 > 80 && n1 > 60 && D.comboHits === 2, i1.toFixed(0) + ' / ' + n1.toFixed(0));
    // iai hold
    [A, D] = start(); A.cd.sp1 = 0; A.setState('idle'); T.held = new Set(['sp1']); A.startMove('sp1'); settle(30); const held = A.ksHold; T.held = new Set(); h0 = D.hp; settle(40); ok('iai can be delayed', held >= 18, held);
    [A, D] = start(); T.held = new Set(['sp1']); A.cd.sp1 = 0; A.setState('idle'); A.startMove('sp1'); settle(48); T.held = new Set(); h0 = D.hp; settle(40); const late = h0 - D.hp; ok('late iai bonus', late > i1 + 30, late.toFixed(0) + ' vs ' + i1.toFixed(0));
    // wind through grass: delayed, blockable vs unblockable
    const wind = (focus, block) => { [A, D] = start(); D.x = 760; A.focus = focus; if (block) { D.autoBlock = true; } use(A, 'sp2f'); const h = D.hp; let first = -1; for (let i = 0; i < 80; i++) { T.frame(); if (block) { D.setState('block'); D.guard = true; } if (first < 0 && D.hp < h) first = i; } return [h - D.hp, first, A.x > D.x]; };
    const w0 = wind(0, false); ok('wind passes through', w0[2]); ok('wind cut is delayed', w0[1] >= 28, w0[1]); ok('wind hits', w0[0] > 100, w0[0].toFixed(0));
    const wb = wind(0, true), wu = wind(3, true); ok('wind blockable at focus <3', wb[0] < 40, wb[0].toFixed(0)); ok('wind unblockable at focus 3', wu[0] > 100, wu[0].toFixed(0));
    // rising moon anti-air invuln
    ok('rising moon invuln', KOSEI.moves.sp2.invuln[0] <= 1);
    const ult = (side, mushin) => {
      T.start(side > 0 ? 'kosei' : 'kazuma', side > 0 ? 'kazuma' : 'kosei', 'versus'); const S = side > 0 ? BT.p1 : BT.p2, O = S.opp;
      S.x = side > 0 ? 500 : 900; O.x = S.x + (side > 0 ? 110 : -110); S.facing = O.x > S.x ? 1 : -1; O.facing = -S.facing; S.meter = 100; if (mushin) { S.mushinT = 500; S.focus = 5; } S.setState('idle'); S.startMove('ult');
      let drops = 0, last = O.hp, seen = false, tot = 0;
      for (let i = 0; i < 500; i++) { T.frame(); if (BT.cine && BT.cine.fn === CINE.kosei) { seen = true; if (i % 9 === 0) T.draw(); } if (O.hp < last - 0.001) { drops++; tot += last - O.hp; } last = O.hp; if (seen && !BT.cine) break; }
      return [seen, drops, tot];
    };
    for (const s of [1, -1]) { const u = ult(s); ok('ult side ' + s, u[0] && u[1] === 1, u[1] + ' drops ' + u[2].toFixed(0)); }
    const um = ult(1, true); ok('ult mushin 2nd cut', um[1] === 2, um[1] + ' drops ' + um[2].toFixed(0));
    for (let i = 0; i < 20; i++) { T.frame(); T.draw(); }
    return out;
  });
  let fails = 0; for (const [s, n, i] of R) { console.log(s, n, i); if (s === 'FAIL') fails++; }
  console.log(errors.length ? 'PAGE ERRORS:\n' + errors.slice(0, 5).join('\n') : 'no page errors');
  console.log(fails ? `${fails} FAIL` : `ALL PASS (${R.length})`);
  await browser.close(); process.exit(fails || errors.length ? 1 : 0);
})();
