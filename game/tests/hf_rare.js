// node hf_rare.js : HAUNTED FOUR rare ult THE FORGOTTEN ONE vs the normal GOLDEN SPRINGLOCK, for all four forms.
// Checks: roll rate ~3 %, rare = 50 % of the foe's MAX hp once (whole ult), no ghosts / suit, normal ult unchanged,
// works on low-hp foes (KO) and in training; rare cine draws cleanly at every frame (pixel + vector).
const { open } = require('./harness');
(async () => {
  const { browser, page, errors } = await open();
  const r = await page.evaluate(() => {
    const out = { forms: {}, bad: [] };
    // roll rate (Math.random only, no gameplay input)
    HF_RARE_FORCE = null; let n = 0; for (let i = 0; i < 40000; i++) if (hfRareRoll()) n++; out.rate = n / 40000;
    const ult = (form, rare, opp = 'kazuma', hpK = 1, mode = 'versus') => {
      HF_FORCE = [form, null]; HF_RARE_FORCE = rare;
      go(new Battle({ mode, stage: 0, p1: T.idx('haunted'), p2: T.idx(opp) })); HF_FORCE = null;
      BT.phase = 'fight'; BT.pf = 0; BT.p1.setState('idle'); BT.p2.setState('idle'); BT.timer = 1e9;
      const A = BT.p1, D = BT.p2; D.x = A.x + 120; D.hp = D.maxHp * hpK; const hp0 = D.hp; A.meter = 100; A.startMove('ult');
      let fn = null, maxF = 0, ghosts = 0, suit = 0, hits = 0, g = 0, drawErr = 0;
      while (g++ < 900) {
        T.frame(); if (BT.cine) { fn = fn || BT.cine.fn; maxF = Math.max(maxF, BT.cine.f); ghosts = Math.max(ghosts, ...(BT.cine.ghostA || [0])); suit = Math.max(suit, BT.cine.suitA || 0); if (g % 3 === 0) { try { Settings.pixel = g % 2 === 0; T.draw(); } catch (e) { drawErr++; } } }
        if (fn && !BT.cine && A.actionable()) break;
        if (BT.phase !== 'fight') break;
      }
      HF_RARE_FORCE = null; Settings.pixel = false;
      return { rare: fn === CINE.hfForgotten, normal: fn === CINE.hfGolden, maxF, ghosts: +ghosts.toFixed(2), suit: +suit.toFixed(2), dmg: Math.round(hp0 - D.hp), pct: +((hp0 - D.hp) / D.maxHp).toFixed(3), maxHp: D.maxHp, hpAfter: Math.round(D.hp), phase: BT.phase, drawErr, form: A.ch.formId };
    };
    for (const f of HF_IDS) {
      const R = ult(f, true), N = ult(f, false), K = ult(f, true, 'kazuma', 0.4), Bo = ult(f, true, 'borgar'), Tr = ult(f, true, 'kazuma', 1, 'training');
      out.forms[f] = { R, N, K: { hp: K.hpAfter, phase: K.phase }, borgar: Bo.pct, train: Tr.rare };
      if (!R.rare || R.ghosts > 0 || R.suit > 0 || Math.abs(R.pct - 0.5) > 0.01 || R.drawErr) out.bad.push(f + ' rare ' + JSON.stringify(R));
      if (!N.normal || N.ghosts < 0.9 || N.suit < 0.9 || N.dmg < 200 || N.dmg > 300 || N.drawErr) out.bad.push(f + ' normal ' + JSON.stringify(N));
      if (K.hpAfter !== 0) out.bad.push(f + ' low-hp foe survived ' + JSON.stringify(K));
      if (!Tr.rare) out.bad.push(f + ' training');
    }
    return out;
  });
  console.log(JSON.stringify(r, null, 1));
  const ok = !r.bad.length && r.rate > 0.025 && r.rate < 0.035 && !errors.length;
  console.log(ok ? 'RARE OK' : 'RARE BAD', r.bad, errors.slice(0, 3));
  await browser.close(); process.exit(ok ? 0 : 1);
})();
