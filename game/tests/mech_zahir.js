// node mech_zahir.js : Zahir mechanics — foresight step (pass, evade → READ / VISION), fang strike (read bonus, chain),
// commanding voice (interrupt), seer's path (auto future cut, block read), sands of judgment, a thousand futures, ult
const { open } = require('./harness');
(async () => {
  const { browser, page, errors } = await open();
  const R = await page.evaluate(() => {
    const out = [], ok = (name, cond, info = '') => out.push([cond ? 'PASS' : 'FAIL', name, info]);
    const start = (p1 = 'zahir', p2 = 'kazuma', dx = 120) => { T.start(p1, p2, 'versus'); BT.p1.x = 600; BT.p2.x = 600 + dx; BT.p1.facing = 1; BT.p2.facing = -1; return [BT.p1, BT.p2]; };
    const settle = (n = 60) => { for (let i = 0; i < n; i++) T.frame(); };
    const use = (F, k) => { F.cd[k] = 0; F.setState('idle'); F.startMove(k); };
    const untilActive = D => { for (let i = 0; i < 40; i++) { if (D.mf >= D.move.st - 1) return; T.frame(); } };
    ok('in roster', T.idx('zahir') >= 0);
    let [A, D] = start(); ok('init', A.visions === 0 && A.zhRead === 0 && A.pathT === 0);
    // forward step passes through
    [A, D] = start(); T.held = new Set(['right']); T.frame(); use(A, 'sp1'); T.held = new Set(); settle(30); ok('forward step crosses over', A.x > D.x, (A.x - D.x).toFixed(0));
    [A, D] = start(); T.held = new Set(['left']); T.frame(); use(A, 'sp1'); T.held = new Set(); settle(30); ok('back step retreats', A.x < 560, A.x.toFixed(0));
    // evade → READ
    [A, D] = start(); use(D, 'H'); for (let i = 0; i < D.move.st - 4; i++) T.frame(); use(A, 'sp1'); let h0 = A.hp; settle(40);
    ok('step evades H', A.hp === h0 && A.zhStats.reads >= 1, 'reads ' + A.zhStats.reads + ' vis ' + A.visions);
    [A, D] = start(); use(D, 'H'); untilActive(D); use(A, 'sp1'); settle(40); ok('perfect read +2', A.visions >= 2 && A.zhStats.perfect >= 1, A.visions);
    // fang strike: plain vs after read
    const fang = read => { [A, D] = start(undefined, undefined, 100); if (read) A.zhRead = 60; use(A, 'sp1f'); const h = D.hp; settle(40); return [h - D.hp, D.comboHits]; };
    const f0 = fang(false), f1 = fang(true); ok('fang hits', f0[0] > 50, f0[0].toFixed(0)); ok('fang after read: 2 hits, more dmg', f1[1] === 2 && f1[0] > f0[0] * 1.4, f1[0].toFixed(0) + ' vs ' + f0[0].toFixed(0) + ' hits ' + f1[1]);
    // fang chains into L
    [A, D] = start(undefined, undefined, 100); use(A, 'sp1f'); let chained = false; for (let i = 0; i < 30; i++) { T.frame(A.connected && !chained ? ['light'] : []); if (A.moveKey === 'L') chained = true; } ok('fang → L chain', chained);
    // voice interrupts an attack in startup
    [A, D] = start(); use(D, 'H'); T.frame(); T.frame(); use(A, 'counter'); h0 = A.hp; settle(40); ok('voice interrupts', A.hp === h0 && A.zhStats.voice === 1 && A.zhStats.reads === 1, 'voice ' + A.zhStats.voice);
    // voice blocked: no read, no stun
    [A, D] = start(); D.autoBlock = true; use(A, 'counter'); settle(30); ok('voice blockable', A.zhStats.reads === 0 && D.state !== 'hit');
    // voice whiff is punishable (long recovery)
    ok('voice punishable', ZAHIR.moves.counter.rec >= 24);
    // seer's path
    [A, D] = start(); use(A, 'sp2'); settle(20); ok('path on', A.pathT > 300);
    use(D, 'H'); for (let i = 0; i < D.move.st - 4; i++) T.frame(); use(A, 'sp1'); h0 = D.hp; settle(50); ok('path: evade → auto future cut', A.zhStats.auto === 1 && D.hp < h0 - 50, (h0 - D.hp).toFixed(0));
    [A, D] = start(undefined, undefined, 90); use(A, 'sp2'); settle(20); A.setState('idle'); A.autoBlock = true; use(D, 'M'); settle(30); ok('path: block = read', A.zhStats.guards === 1 && A.visions >= 1, 'vis ' + A.visions);
    settle(ZH_CFG.path + 10); ok('path ends', A.pathT === 0);
    // sands of judgment
    [A, D] = start(undefined, undefined, 100); use(A, 'sp2f'); h0 = D.hp; let kd = false; for (let i = 0; i < 70; i++) { T.frame(); if (D.state === 'knockdown' || D.kdOnLand) kd = true; } ok('sands 4 hits + knockdown', D.comboHits === 4 && kd, D.comboHits + ' dmg ' + (h0 - D.hp).toFixed(0));
    // a thousand futures: strikes depend on visions
    const fut = v => { [A, D] = start(undefined, undefined, 140); A.visions = v; use(A, 'sp2d'); const h = D.hp; let mx = 0; for (let i = 0; i < 90; i++) { T.frame(); mx = Math.max(mx, D.comboHits); } return [mx, h - D.hp, A.visions]; };
    const u0 = fut(0), u3 = fut(3); ok('futures 0 visions = 3 strikes', u0[0] === 3, u0[0] + ' / ' + u0[1].toFixed(0)); ok('futures 3 visions = 6 strikes, consumed', u3[0] === 6 && u3[2] === 0 && u3[1] > u0[1], u3[0] + ' / ' + u3[1].toFixed(0));
    [A, D] = start(undefined, undefined, 600); use(A, 'sp2d'); settle(25); ok('futures whiff → recovery', A.mf >= A.move.st + A.move.act || A.state !== 'attack', A.mf);
    settle(60); ok('dark resets', FX.darkTarget === 0);
    // ultimate both sides
    const ult = side => {
      T.start(side > 0 ? 'zahir' : 'kazuma', side > 0 ? 'kazuma' : 'zahir', 'versus'); const S = side > 0 ? BT.p1 : BT.p2, O = S.opp;
      S.x = side > 0 ? 500 : 900; O.x = S.x + (side > 0 ? 110 : -110); S.facing = O.x > S.x ? 1 : -1; O.facing = -S.facing; S.meter = 100; S.setState('idle'); S.startMove('ult');
      let drops = 0, last = O.hp, seen = false, tot = 0;
      for (let i = 0; i < 600; i++) { T.frame(); if (BT.cine && BT.cine.fn === CINE.zahir) { seen = true; if (i % 7 === 0) T.draw(); } if (O.hp < last - 0.001) { drops++; tot += last - O.hp; } last = O.hp; if (seen && !BT.cine) break; }
      return [seen, drops, tot, S.hidden];
    };
    for (const s of [1, -1]) { const u = ult(s); ok('ult side ' + s, u[0] && u[1] === 7 && !u[3], u[1] + ' drops ' + u[2].toFixed(0)); }
    for (let i = 0; i < 30; i++) { T.frame(); T.draw(); }
    return out;
  });
  let fails = 0; for (const [s, n, i] of R) { console.log(s, n, i); if (s === 'FAIL') fails++; }
  console.log(errors.length ? 'PAGE ERRORS:\n' + errors.slice(0, 5).join('\n') : 'no page errors');
  console.log(fails ? `${fails} FAIL` : `ALL PASS (${R.length})`);
  await browser.close(); process.exit(fails || errors.length ? 1 : 0);
})();
