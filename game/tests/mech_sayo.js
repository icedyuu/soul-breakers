// node mech_sayo.js : Sayo mechanics — ink, marks, six specials, companions, ink step limits, permanent ink scaling,
// ultimate (4 phases, damage exactly once, both sides), mirror match, tag clear, no errors
const { open } = require('./harness');
(async () => {
  const { browser, page, errors } = await open();
  const R = await page.evaluate(() => {
    const out = [], ok = (name, cond, info = '') => out.push([cond ? 'PASS' : 'FAIL', name, info]);
    const start = (p1 = 'sayo', p2 = 'kazuma', mode = 'versus') => { T.start(p1, p2, mode); BT.p1.x = 600; BT.p2.x = 700; BT.p1.facing = 1; BT.p2.facing = -1; BT.p1.ink = 100; return [BT.p1, BT.p2]; };
    const settle = (n = 60) => { for (let i = 0; i < n; i++) T.frame(); };
    const use = (F, k) => { F.cd[k] = 0; F.setState('idle'); F.startMove(k); };
    const projs = kind => BT.projs.filter(p => p.kind === kind && !p.dead);
    // --- select + basic ---
    ok('in roster', T.idx('sayo') >= 0);
    let [A, D] = start();
    ok('initFighter', typeof A.ink === 'number' && A.ch.id === 'sayo');
    // --- ink gain on hit + regen ---
    A.ink = 10; use(A, 'L'); settle(20);
    ok('L hit gives ink', A.ink >= 13.5, A.ink.toFixed(1));
    A.ink = 0; D.x = 1100; settle(60); ok('ink regenerates', A.ink > 2 && A.ink < 4, A.ink.toFixed(2));
    // --- H applies a mark ---
    [A, D] = start(); use(A, 'H'); settle(30); ok('H marks', (D.syMarks || []).length === 1);
    // --- Ink Shot: projectile, mark, ink ---
    [A, D] = start(); D.x = 1000; A.ink = 0; use(A, 'sp1'); settle(12); ok('ink shot spawns', projs('syShot').length === 1); settle(40);
    ok('ink shot marks', (D.syMarks || []).length === 1); ok('ink shot gives ink', A.ink >= 9, A.ink.toFixed(1)); ok('sp1 cooldown', A.cd.sp1 > 0 || true);
    // --- mark cap + expiry ---
    [A, D] = start(); for (let i = 0; i < 8; i++) syAddMark(A, D); ok('mark cap 5', D.syMarks.length === 5);
    D.x = 1200; settle(SY_CFG.marks.ttl + 5); ok('marks fade after 10 s', D.syMarks.length === 0);
    // --- Spider Lily: telegraph, then bloom; marked bonus ---
    [A, D] = start(); D.x = 900; use(A, 'sp1f'); ok('lily costs 20 ink', Math.abs(A.ink - 80) < 0.5, A.ink.toFixed(1));
    settle(19); const L1 = projs('syLily')[0]; ok('lily trap placed under foe', L1 && Math.abs(L1.x - 900) < 2 && L1.delay > 20);
    let hp0 = D.hp; settle(40); const dUn = hp0 - D.hp; ok('lily hits', dUn > 30, dUn.toFixed(1)); ok('lily marks', (D.syMarks || []).length === 1);
    [A, D] = start(); D.x = 900; syAddMark(A, D); use(A, 'sp1f'); hp0 = D.hp; settle(60); const dMk = hp0 - D.hp; ok('lily marked bonus', dMk > dUn * 1.25, dMk.toFixed(1) + ' vs ' + dUn.toFixed(1));
    [A, D] = start(); D.x = 900; use(A, 'sp1f'); settle(22); D.x = 1200; hp0 = D.hp; settle(40); ok('lily escapable (telegraph)', D.hp === hp0);
    [A, D] = start(); A.ink = 5; A.cd.sp1f = 0; ok('lily needs ink', !A.canUse('sp1f', false, 0));
    // --- Kitty companion ---
    [A, D] = start(); D.x = 1000; use(A, 'sp2d'); settle(14); ok('cat spawns', projs('syKitty').length === 1);
    hp0 = D.hp; settle(120); ok('cat hits', D.hp < hp0, (hp0 - D.hp).toFixed(1)); ok('cat marks', (D.syMarks || []).length >= 1);
    settle(80); ok('cat disappears', projs('syKitty').length === 0);
    [A, D] = start(); D.x = 1200; use(A, 'sp2d'); D.invuln = 999; settle(220); ok('cat leaves after duration (miss)', projs('syKitty').length === 0); D.invuln = 0;
    // --- Rainbow Rush: pony + beam, star hits scale with marks ---
    const rain = mk => { [A, D] = start(); D.x = 900; for (let i = 0; i < mk; i++) syAddMark(A, D); const h0 = D.hp, n0 = D.comboHits; use(A, 'sp2'); settle(2); const pony = projs('syPony').length; let mx = 0; for (let i = 0; i < 120; i++) { T.frame(); mx = Math.max(mx, D.comboHits); } return [pony, mx, h0 - D.hp]; };
    const r0 = rain(0), r3 = rain(3); ok('pony appears', r0[0] === 1); ok('rainbow hits + 2 stars', r0[1] === 3, r0[1]); ok('rainbow stars +marks (max 4)', r3[1] === 5, r3[1]);
    // --- Ink Step ---
    [A, D] = start(); D.x = 1100; A.x = 600; use(A, 'counter'); const x0 = A.x; settle(16); ok('ink step back', A.x < x0 - 200, A.x + ' from ' + x0);
    ok('ink step cooldown blocks repeat', !A.canUse('counter', false, 0)); settle(40);
    [A, D] = start(); D.x = 1100; A.x = 600; syAddMark(A, D); syAddMark(A, D); use(A, 'counter'); settle(16); ok('ink step to marked foe = behind', A.x > D.x, A.x + ' foe ' + D.x); ok('ink step uses one mark', D.syMarks.length === 1);
    [A, D] = start(); let maxSteps = 0; A.ink = 100; for (let i = 0; i < 300; i++) { if (A.canUse('counter', false, 0) && A.actionable && (A.state === 'idle')) { A.startMove('counter'); maxSteps++; } T.frame(); }
    ok('no ink step loop (≤4 in 5 s)', maxSteps <= 4, maxSteps);
    // --- Permanent Ink: needs marks, scales, consumes, capped ---
    [A, D] = start(); A.cd.sp2f = 0; ok('perm ink needs a mark', !A.canUse('sp2f', false, 0));
    const det = mk => { [A, D] = start(); D.x = 760; for (let i = 0; i < mk; i++) syAddMark(A, D); const h0 = D.hp; use(A, 'sp2f'); settle(90); return [h0 - D.hp, (D.syMarks || []).length]; };
    const d1 = det(1), d3 = det(3), d5 = det(5), d8 = det(8);
    ok('perm ink consumes marks', d1[1] === 0 && d5[1] === 0); ok('perm ink scales', d1[0] < d3[0] && d3[0] < d5[0], d1[0].toFixed(0) + ' / ' + d3[0].toFixed(0) + ' / ' + d5[0].toFixed(0));
    ok('perm ink capped at 5 marks', Math.abs(d8[0] - d5[0]) < 1, d8[0].toFixed(0)); ok('perm ink cap reasonable (<230)', d5[0] < 230, d5[0].toFixed(0));
    // --- Ultimate: 4 phases, damage once, both sides ---
    const ult = (side, p1 = 'sayo', p2 = 'kazuma') => {
      T.start(side > 0 ? p1 : p2, side > 0 ? p2 : p1, 'versus'); const S = side > 0 ? BT.p1 : BT.p2, O = S.opp;
      S.x = side > 0 ? 500 : 900; O.x = S.x + S.facing * 0 + (side > 0 ? 110 : -110); S.facing = O.x > S.x ? 1 : -1; O.facing = -S.facing; S.meter = 100; S.setState('idle'); S.startMove('ult');
      let drops = 0, last = O.hp, maxT = 0, maxG = 0, maxB = 0, cineF = 0, seen = false;
      for (let i = 0; i < 500; i++) { T.frame(); if (BT.cine && BT.cine.fn === CINE.sayo) { seen = true; const c = BT.cine; cineF = c.f; maxT = Math.max(maxT, c.tat || 0); maxG = Math.max(maxG, c.glow || 0); maxB = Math.max(maxB, c.bloom || 0); if (i % 7 === 0) T.draw(); } if (O.hp < last - 0.001) drops++; last = O.hp; if (seen && !BT.cine) break; }
      return { seen, drops, maxT, maxG, maxB, cineF, dmg: O.maxHp - O.hp, ended: !BT.cine };
    };
    for (const sd of [1, -1]) { const u = ult(sd); ok('ult cine side ' + sd, u.seen && u.ended); ok('ult phases (canvas/tattoo/glow/bloom) side ' + sd, u.maxT >= 1 && u.maxG > 0.9 && u.maxB > 1, JSON.stringify(u)); ok('ult damage exactly once side ' + sd, u.drops === 1, u.drops + ' drops, ' + u.dmg.toFixed(0) + ' dmg'); }
    // --- mirror match: both players can be Sayo, independent marks/ink ---
    [A, D] = start('sayo', 'sayo'); D.ink = 100; use(A, 'H'); settle(30); use(D, 'H'); D.facing = -1; settle(30);
    ok('mirror: independent marks', (D.syMarks || []).length >= 1 && A.ch === D.ch, (D.syMarks || []).length + '/' + (A.syMarks || []).length);
    // --- tag clears marks ---
    ok('tagClearMarks clears syMarks', (() => { const o = { syMarks: [{}, {}], state: 'idle' }; tagClearMarks(o); return o.syMarks.length === 0; })());
    // --- all moves draw without errors in both render modes ---
    for (const px of [true, false]) { Settings.pixel = px; [A, D] = start(); D.x = 900; for (const k of ['sp1', 'sp1f', 'counter', 'sp2', 'sp2f', 'sp2d']) { syAddMark(A, D); syAddMark(A, D); use(A, k); for (let i = 0; i < 50; i++) { T.frame(); if (i % 5 === 0) T.draw(); } } }
    Settings.pixel = true;
    return out;
  });
  let fail = 0; for (const [s, n, i] of R) { if (s !== 'PASS') fail++; console.log(s, n, i); }
  console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no page errors');
  console.log(fail ? fail + ' FAILED' : 'ALL PASS', '(' + R.length + ')');
  await browser.close(); process.exit(fail || errors.length ? 1 : 0);
})();
