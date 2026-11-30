// ============================ KOSEI — THE WANDERING SWORD ============================
// Original technical swordsman / counter fighter (#29). A wandering ronin who only knows real swordsmanship — no magic.
// Look (original): short messy dark hair under a cloth headband, a straw hat hanging on his back, a patched grey-blue
// kimono, a scar on the cheek, katana + short sword, straw sandals.
// Core loop (KS_CFG): FOCUS 0-5 from perfect parries (+2), counters / whiff punishes / sweet-spot hits (+1); each whiffed
// H or special costs 1. Two stances (↓↓SP2): ITTO (one sword, slower, stronger) and NITO (two swords, faster, weaker);
// every special changes with the stance. FOCUS 5 = MUSHIN for 10 s: +50 soul once, Wind Through Grass unblockable,
// and the ultimate gets its second cut. Determinism: no gameplay randomness.
const KSB = '#5a6e94', KSW = '#e8ecf4', KSK = '#14161c';
const KS_CFG = { max: 5, mushin: 600, soul: 50, perfect: 4, iaiHold: 40, iaiBonus: 40, delayCut: 20, itto: { dmg: 1.08, spd: 0 }, nito: { dmg: 0.9, haste: 0.2 } };
function ksGain(F, n, why) {
  if (!F.ksOn || n <= 0 || F.mushinT > 0) return;
  F.focus = Math.min(KS_CFG.max, F.focus + n); F.ksFlash = 10;
  FX.wtext(F.x, F.y - 236 * F.s, why ? why + ' · FOCUS ' + F.focus : 'FOCUS ' + F.focus, { size: 16, color: KSW, stroke: KSB, life: 26, vy: -0.6 });
  if (F.focus >= KS_CFG.max) {
    F.mushinT = KS_CFG.mushin; F.meter = Math.min(100, F.meter + KS_CFG.soul); F.ksStats.mushin++;
    FX.wtext(F.x, F.y - 260 * F.s, '無心 MUSHIN', { size: 30, color: '#ffffff', stroke: KSK, life: 50 }); Sound.play('bell'); FX.ring(F.x, F.y - 110, KSW, 10, 150, 20, 3, 0.4);
  }
}
function ksLose(F) { if (F.mushinT > 0 || F.focus <= 0) return; F.focus--; FX.wtext(F.x, F.y - 220 * F.s, 'focus −1', { size: 14, color: '#9aa4b8', stroke: KSK, life: 20 }); }
function ksLeaves(x, y, n, sp = 2) { for (let i = 0; i < n; i++) FX.p({ type: 'petal', x: x + rand(-20, 20), y: y + rand(-20, 20), vx: rand(-sp, sp), vy: rand(-sp, 0.5), life: rand(30, 60), size: rand(3, 5), color: i % 2 ? '#7a9a4a' : '#b8a060', rot: rand(0, TAU), add: false }); }
function ksInk(D, ang, size = 180) { const c = D.chestW(); FX.p({ type: 'slash', x: c[0], y: c[1], rot: ang, size, life: 12, color: '#ffffff', add: true }); }
function ksSword(g, x, y, a, R, len = 1, sheath = false) {   // katana: wrapped grip, round guard, long curved blade
  g.save(); g.translate(x, y); g.rotate(a); g.scale(len, 1);
  poly(g, [[-6, -2.4], [8, -2.4], [8, 2.4], [-6, 2.4]], R.mono || '#2a2420', R, 1.1);
  if (!R.mono) { g.strokeStyle = '#d8d0b8'; g.lineWidth = 0.8; for (let i = -5; i < 8; i += 3) { g.beginPath(); g.moveTo(i, -2.4); g.lineTo(i + 2, 2.4); g.stroke(); } }
  g.fillStyle = R.mono || '#8a7040'; g.beginPath(); g.ellipse(9, 0, 1.6, 4.4, 0, 0, TAU); g.fill();
  if (sheath) poly(g, [[10, -2.8], [52, -3.6], [56, -1.2], [56, 1.4], [10, 2.8]], R.mono || '#1e2230', R, 1.1);
  else { poly(g, [[10, -2], [50, -3.2], [58, -1.6], [50, 0.8], [10, 2]], R.mono || KSW, R, 1.1); if (!R.mono) { g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(11, -0.8); g.lineTo(50, -2.2); g.stroke(); } }
  g.restore();
}
function koseiFace(g, r, c, o) {
  chibiFace(g, r, c, o);
  const e = o.expr || 'normal'; if (e === 'hurt' || e === 'ko') return;
  g.save(); g.strokeStyle = 'rgba(140,60,50,0.7)'; g.lineWidth = 0.035 * r; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0.32 * r, 0.44 * r); g.lineTo(0.5 * r, 0.6 * r); g.stroke();   // the cheek scar
  g.strokeStyle = OUTLINE; g.lineWidth = 0.06 * r; g.beginPath(); g.moveTo(0.3 * r, -0.18 * r); g.lineTo(0.7 * r, -0.12 * r); g.stroke();   // calm straight brow
  g.restore();
}
const KOSEI = {
  id: 'kosei', name: 'KOSEI', jp: 'コウセイ', title: 'The Wandering Sword', titleJp: '流浪の剣',
  style: 'SWORDSMAN / COUNTER', desc: 'A wandering ronin who only knows real swordsmanship. Patient and precise: perfect parries, counters and punishes build FOCUS. Switches between one sword (ITTO) and two swords (NITO). Every whiff costs him.',
  stats: { power: 4, speed: 3, range: 4, defense: 2 },
  scale: 1.0, health: 1000, walk: 4.2, backWalk: 3.9, jumpV: -16.5, jumpX: 4.8, dashV: 14, backdashV: 11, backdashInv: 8, juggleMax: 6,
  voicePitch: 0.78, voiceRate: 0.88,
  colors: {
    skin: '#f0d2bc', hair: '#2a2626', hair2: '#1a1818', top: KSB, leg: '#3a4660', boot: '#c8b078', foot: '#c8b078',
    uarm: KSB, farm: KSB, hand: '#f0d2bc', cuff: '#3a4660', belt: '#2a2424', eye: '#6a7a9a', eye2: '#1a1e2a', accent: '#cfe0ff', brow: '#2a2626',
    warm: '#3a4660', sole: '#8a7040', pad: '#8a7040', band: '#e8e4d8', hat: '#d8bc78', hat2: '#a88a4a', patch: '#7a88a8', male: 1, nito: 0,
  },
  afterColors: [KSW, KSB, '#ffffff'],
  stance: { t: 0.12, hd: 0.0, fa1: 1.2, fa2: 1.55, ba1: 1.05, ba2: 1.5, fl1: 0.5, fl2: -0.05, bl1: -0.42, bl2: -0.3, hipH: 82 },
  poses: {
    walk: { wk: 0.75, t: 0.14, fa1: 1.2, fa2: 1.55, ba1: 1.05, ba2: 1.5 },
    dash: { t: 0.5, hd: -0.1, fa1: 0.6, fa2: 0.5, ba1: 0.4, ba2: 0.8, fl1: 0.9, fl2: 0.3, bl1: -0.6, bl2: -0.8, hipH: 74 },
    draw_w: { t: 0.3, hd: -0.05, fa1: 0.7, fa2: 2.2, ba1: 0.6, ba2: 1.6, fl1: 0.75, fl2: -0.25, bl1: -0.55, bl2: -0.45, hipH: 74 },
    draw: { t: 0.5, hd: -0.1, fa1: 1.75, fa2: 1.6, ba1: -0.2, ba2: 0.5, fl1: 1.0, fl2: 0.1, bl1: -0.75, bl2: -0.4, hipH: 70 },
    cut_w: { t: -0.15, hd: 0.1, fa1: 2.9, fa2: 3.1, ba1: 2.7, ba2: 3.0, fl1: 0.4, fl2: 0.05, bl1: -0.4, bl2: -0.2 },
    cut: { t: 0.55, hd: -0.12, fa1: 1.3, fa2: 1.0, ba1: 1.2, ba2: 1.0, fl1: 0.9, fl2: 0.05, bl1: -0.6, bl2: -0.35 },
    sweep_cut: { t: 0.6, hd: -0.2, fa1: 0.9, fa2: 0.7, ba1: 0.4, ba2: 0.6, fl1: 1.3, fl2: -0.4, bl1: -0.3, bl2: -1.2, hipH: 56 },
    rise_w: { t: 0.4, hd: -0.2, fa1: 0.5, fa2: 0.3, ba1: 0.4, ba2: 0.3, fl1: 1.0, fl2: -0.4, bl1: -0.4, bl2: -0.8, hipH: 66 },
    rise: { t: -0.25, hd: 0.3, fa1: 2.9, fa2: 3.05, ba1: 2.4, ba2: 2.8, fl1: 0.3, fl2: 0.05, bl1: -0.3, bl2: -0.1 },
    guard: { t: 0.0, hd: 0.05, fa1: 2.2, fa2: 2.7, ba1: 2.0, ba2: 2.5, fl1: 0.45, fl2: 0.0, bl1: -0.45, bl2: -0.25 },
    through: { t: 0.7, hd: -0.25, fa1: 1.5, fa2: 1.5, ba1: -0.8, ba2: -0.5, fl1: 1.2, fl2: 0.4, bl1: -0.8, bl2: -1.0, hipH: 64 },
    sheathe: { t: 0.05, hd: 0.15, fa1: 0.4, fa2: 1.3, ba1: 0.5, ba2: 1.2, fl1: 0.4, fl2: 0.0, bl1: -0.35, bl2: -0.2 },
    stance2: { t: 0.15, fa1: 1.9, fa2: 2.2, ba1: 0.4, ba2: 1.1, fl1: 0.55, fl2: -0.05, bl1: -0.45, bl2: -0.3 },
    defeat: { ground: 0, hipH: 18, t: -0.3, hd: 0.36, fa1: 0.95, fa2: 1.85, ba1: -0.75, ba2: -0.55, fl1: 1.45, fl2: 1.3, bl1: 1.15, bl2: 2.4 },
    intro: { t: 0.05, hd: 0.15, fa1: 0.4, fa2: 1.3, ba1: 0.5, ba2: 1.2, fl1: 0.4, fl2: 0.0, bl1: -0.35, bl2: -0.2 },
    victory: { t: 0.05, hd: 0.15, fa1: 0.4, fa2: 1.3, ba1: 0.5, ba2: 1.2, fl1: 0.4, fl2: 0.0, bl1: -0.35, bl2: -0.2 },
  },
  intro: '...Draw, when you are ready.',
  wins: ['The sword does not hurry.', 'You were thinking. That was your mistake.', 'One cut was enough.'],
  ropes: [{ id: 'band', at: (sk, r) => headPt(sk, -r * 0.95, -r * 0.62), n: 4, seg: 9, w0: 4, w1: 3, color: 'band', grav: 0.2, wind: 0.9 }],
  hairBack(g, r, c, R) {
    // the straw hat hanging on his back
    if (R.mono) return;
    g.save(); g.translate(-1.1 * r, 1.3 * r); g.rotate(-0.4);
    g.fillStyle = c.hat; g.strokeStyle = OUTLINE; g.lineWidth = 1.4; g.beginPath(); g.ellipse(0, 0, 1.15 * r, 0.32 * r, 0, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = c.hat2; g.beginPath(); g.moveTo(-0.5 * r, 0); g.quadraticCurveTo(0, -0.7 * r, 0.5 * r, 0); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(90,60,20,0.4)'; g.lineWidth = 0.8; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 0.14 * r, -0.05 * r); g.lineTo(i * 0.3 * r, 0.22 * r); g.stroke(); }
    g.restore();
    polyR(g, r, [[0.4, -0.9], [-0.4, -1.12], [-1.1, -0.8], [-1.3, -0.1], [-1.15, 0.5], [-0.7, 0.42], [-0.2, 0.3]], c.hair2, R);
  },
  hairFront(g, r, c, R) {
    skullHair(g, r, c, R);
    polyR(g, r, [[-0.6, -0.95], [0.1, -1.1], [0.85, -0.85], [1.12, -0.42], [1.0, -0.2], [0.8, -0.32], [0.64, -0.06], [0.5, -0.36], [0.3, -0.16], [0.16, -0.46], [-0.3, -0.42]], c.hair, R);
    polyR(g, r, [[-1.18, -0.5], [-1.38, -0.86], [-0.98, -0.82], [-1.0, -1.18], [-0.6, -0.95]], c.hair, R);
    if (R.mono) return;
    // cloth headband
    g.strokeStyle = c.band; g.lineWidth = 0.13 * r; g.beginPath(); g.moveTo(-0.98 * r, -0.66 * r); g.quadraticCurveTo(0.1 * r, -1.0 * r, 1.04 * r, -0.66 * r); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 0.03 * r; g.beginPath(); g.moveTo(-0.98 * r, -0.6 * r); g.quadraticCurveTo(0.1 * r, -0.93 * r, 1.04 * r, -0.6 * r); g.stroke();
    shine(g, r, [[-0.2, -0.9], [0.4, -0.94]], R);
  },
  neckWear(g, sk, p, c, R) {   // kimono collar crossing left over right
    const n = sk.neck;
    poly(g, [[n[0] - 10, n[1] - 2], [n[0] + 2, n[1] + 14], [n[0] + 10, n[1] - 2], [n[0] + 6, n[1] - 3], [n[0] + 2, n[1] + 8], [n[0] - 6, n[1] - 3]], R.mono || '#e8e4d8', R, 1.4);
  },
  torsoDetail(g, L, bw, c, R) {
    g.fillStyle = c.skin; g.beginPath(); g.moveTo(2 * bw, -L - 2); g.lineTo(10 * bw, -L - 2); g.lineTo(6 * bw, -L * 0.55); g.closePath(); g.fill();
    g.strokeStyle = '#e8e4d8'; g.lineWidth = 2; g.beginPath(); g.moveTo(-4 * bw, -L - 2); g.lineTo(6 * bw, -L * 0.5); g.lineTo(14 * bw, -L - 2); g.stroke();
    g.fillStyle = c.patch; g.fillRect(-14 * bw, -L * 0.6, 8 * bw, 7); g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 0.7; g.setLineDash([1.5, 1.5]); g.strokeRect(-14 * bw, -L * 0.6, 8 * bw, 7); g.setLineDash([]);
    g.fillStyle = c.belt; g.fillRect(-19 * bw, -8, 38 * bw, 8);
  },
  drawSkirt(g, sk, p, c, R) {   // hakama-like kimono skirt
    const h = sk.hip;
    poly(g, [[h[0] - 18, h[1] - 8], [h[0] + 16, h[1] - 8], [h[0] + 22, h[1] + 24], [h[0] - 24, h[1] + 24]], R.mono || c.top, R, 1.8);
    if (!R.mono) { g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = 1.2; for (const x of [-10, -2, 6]) { g.beginPath(); g.moveTo(h[0] + x, h[1] - 6); g.lineTo(h[0] + x * 1.3, h[1] + 23); g.stroke(); } }
  },
  weaponBack(g, sk, p, c, R) {
    const h = sk.hip;
    if (c.nito) { const a = Math.atan2(sk.bh[1] - sk.be[1], sk.bh[0] - sk.be[0]); ksSword(g, sk.bh[0], sk.bh[1], a, R, 0.72); }
    else ksSword(g, h[0] - 4, h[1] - 4, -0.25, R, 0.62, true);   // short sword sheathed at the hip
    ksSword(g, h[0] - 10, h[1] - 10, -0.2, R, 1.0, true);         // katana scabbard
  },
  weaponFront(g, sk, p, c, R) {
    if (c.sheathed) return;
    const a = Math.atan2(sk.fh[1] - sk.fe[1], sk.fh[0] - sk.fe[0]);
    ksSword(g, sk.fh[0], sk.fh[1], a, R, c.nito ? 0.9 : 1.08);
  },
};
makeChibi(KOSEI, { build: { arm: 1.08, leg: 1.0, torso: 1.06 }, colors: {} });
KOSEI.faceFn = koseiFace;
KOSEI.drawBoot = function (g, K, F, c, R, back, b) {   // straw sandals instead of the chunky boots
  limb(g, K, F, 8 * b, 6 * b, c.leg, R, back);
  const x = F[0], y = F[1];
  poly(g, [[x - 11, y + 2], [x + 15, y + 2], [x + 15, y + 6], [x - 11, y + 6]], R.mono || c.boot, R, 1.4);
  limb(g, [x - 3, y - 6], [x + 9, y], 4.5, 4, c.skin, R, back);
  if (!R.mono) { g.strokeStyle = '#6a4a2a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x + 8, y + 2); g.stroke(); }
};
const KS_PAL = {};
KOSEI.palette = F => {
  const arc = F.variant === 5 && typeof cosPal === 'function' ? cosPal(KOSEI) : null, sh = F.ksSheath ? 1 : 0;
  const key = (arc ? 'a' : '') + (F.nito ? 1 : 0) + sh;
  return KS_PAL[key] || (KS_PAL[key] = { ...(arc || KOSEI.colors), nito: F.nito ? 1 : 0, sheathed: sh });
};
KOSEI.initFighter = F => {
  F.ksOn = true; F.focus = 0; F.focusShow = 0; F.ksFlash = 0; F.mushinT = 0; F.nito = false; F.ksSheath = false; F.ksStats = { perfect: 0, counter: 0, punish: 0, sweet: 0, mushin: 0, whiff: 0 };
};
KOSEI.dmgBonus = F => (F.nito ? KS_CFG.nito.dmg : KS_CFG.itto.dmg);
KOSEI.walkMul = F => F.nito ? 1.08 : 1;
KOSEI.onDealDamage = (A, D, dmg) => {
  if (!A.ksOn || (BT && BT.cine)) return;
  if (D.ksWasRec) { D.ksWasRec = false; A.ksStats.punish++; ksGain(A, 1, 'PUNISH'); }
  const m = A.move; if (A.state === 'attack' && m && (A.moveKey === 'H' || A.moveKey === 'cH') && A.mf === m.st + m.act) { A.ksStats.sweet++; ksGain(A, 1, 'SWEET SPOT'); }
};
KOSEI.statePose = F => {
  if (F.state === 'defeat') return F.sf < 26 ? ['hit', 0.2] : ['defeat', 0.07];
  if (F.state === 'victory' && !F.cos) return ['sheathe', 0.12];
  if (F.state === 'intro' && !F.cos) return [F.sf < 50 ? 'sheathe' : 'stance', 0.1];
  if (F.state === 'dash') return ['dash', 0.4];
  if ((F.state === 'idle' || F.state === 'walk') && F.nito && !F.cos) return [F.state === 'walk' ? 'walk' : 'stance2', 0.2];
  return null;
};
KOSEI.tick = F => {
  const O = F.opp; if (!O) return;
  if (F.ksFlash > 0) F.ksFlash--;
  F.focusShow = lerp(F.focusShow, F.focus, 0.25);
  F.ksSheath = (F.state === 'victory' || F.state === 'intro') && !F.cos;
  // the foe is in the recovery of a missed attack → the next hit counts as a punish
  O.ksWasRec = O.state === 'attack' && !!O.move && O.mf > O.move.st + O.move.act && !O.connected;
  // own whiff of H or a damaging special → −1 focus
  if (F.state === 'attack' && F.move) { F.ksLastK = F.moveKey; F.ksLastConn = F.connected; F.ksLastM = F.move; }
  else if (F.ksLastK) { const m = F.ksLastM; if (!F.ksLastConn && (F.ksLastK === 'H' || (m.special && (m.dmg || 0) > 1))) { F.ksStats.whiff++; ksLose(F); } F.ksLastK = null; }
  if (BT && BT.phase === 'fight' && !BT.cine) {
    if (F.mushinT > 0) { F.mushinT--; if (F.mushinT === 0) F.focus = 0; if (F.T % 6 === 0 && !F.hidden) FX.p({ type: 'spark', x: F.x + rand(-24, 24), y: F.y - rand(20, 190), vx: 0, vy: -0.6, life: 22, size: 2, color: '#ffffff', add: true }); }
    if (F.nito) xpHaste(F, KS_CFG.nito.haste);
  }
};
KOSEI.introFx = F => { ksLeaves(F.x, F.y - 140, 10, 2); Sound.play('wind'); };
// ↓→SP2 WIND THROUGH GRASS: the cut that appears 20 frames after he passed through
EXTRA_PROJ.ksDelayCut = {
  rect(p) { const O = p.owner.opp; return O ? { x: O.x - 40, y: O.y - 200 * O.s, w: 80, h: 200 * O.s } : { x: p.x, y: p.y, w: 1, h: 1 }; },
  delay(p) { const O = p.owner.opp; if (O) { p.x = O.x; p.y = O.y - 110; } },
  update(p) { if (!p.fired) { p.fired = 1; const O = p.owner.opp; if (O) ksInk(O, -0.35, 260); Sound.play('slash'); FX.shakeIt(6); } },
  draw(g, p) {
    const O = p.owner.opp; if (!O) return;
    if (p.delay > 0) { const k = 1 - p.delay / p.delay0; g.save(); g.strokeStyle = `rgba(255,255,255,${0.25 + 0.5 * k})`; g.lineWidth = 1 + k * 2; g.beginPath(); g.moveTo(O.x - 50, O.y - 160); g.lineTo(O.x + 50, O.y - 60); g.stroke(); g.restore(); }
  },
};
KOSEI.moves = Object.assign(baseNormals({ dmg: 1.0, spd: 1, rng: 1.18 }), {
  sp1: {
    name: 'IAI DRAW', jp: '居合', desc: 'A draw-cut from the scabbard. ITTO: one long cut. NITO: two short cuts. HOLD SP1 to delay the draw (up to 40 f); a late release adds damage. Timing mind game.', special: 1, lvl: 4,
    poses: ['draw_w', 'draw'], st: 10, act: 3, rec: 22, cd: 100, dmg: 110, hs: 24, bs: 14, kb: 4, hb: { x: 10, y: -175, w: 160, h: 70 }, str: 3, sfx: 'slash',
    sw: { cx: 0, cy: -130, r: 110, a0: 1.4, a1: -0.4, color: '#ffffff' },
    onStart(F) { F.ksHold = 0; if (F.nito) F.startMove('iaiN', true); },
    tick(F, f) {
      if (f === 9 && F.input.held.sp1 && F.ksHold < KS_CFG.iaiHold && !F.cpuCtl) { F.ksHold++; F.mf = 8; if (F.ksHold % 6 === 0) FX.p({ type: 'spark', x: F.x + F.facing * 20, y: F.y - 110, vx: 0, vy: -0.5, life: 12, size: 2, color: '#ffffff', add: true }); }
      if (f === 10 && F.ksHold >= KS_CFG.iaiHold - 6) FX.wtext(F.x, F.y - 220, '— now.', { size: 16, color: KSW, stroke: KSK, life: 20 });
    },
    onHit(A, D) { ksInk(D, -0.15, 200); if (A.ksHold >= KS_CFG.iaiHold - 6) { A.ksHold = 0; D.hp = Math.max(0, D.hp - KS_CFG.iaiBonus * A.dmgMult); D.comboDmg += KS_CFG.iaiBonus * A.dmgMult; } },
  },
  sp1f: {
    name: 'STEP-IN CUT', jp: '踏み込み', desc: 'A quick step and a horizontal cut — his whiff-punish tool. Hitting a foe who is recovering from a miss gives +1 FOCUS.', special: 1, lvl: 4,
    poses: ['dash', 'cut'], st: 8, act: 4, rec: 18, cd: 120, dmg: 92, hs: 22, bs: 12, kb: 5, hb: { x: 10, y: -170, w: 120, h: 70 }, str: 2, vx: 13, sfx: 'slash',
    sw: { cx: 0, cy: -130, r: 100, a0: -0.9, a1: 0.7, color: '#ffffff' },
    onHit(A, D) { ksInk(D, 0.05, 180); },
  },
  counter: {
    name: 'BLADE CATCH', jp: '受け流し', desc: 'Parry stance (f3–22). Catches any melee or projectile and answers with a counter cut (+1 FOCUS). PERFECT PARRY in the first 4 frames: time slows down, a stronger cut and +2 FOCUS. Grabs beat it.', special: 1, lvl: 4,
    counter: 1, counterNoGrab: 1, poses: ['guard', 'guard'], st: 2, act: 20, rec: 22, cd: 140, sfx: 'block',
    onCounter(F, A, proj) {
      const perfect = F.mf - F.move.st <= KS_CFG.perfect;
      if (perfect) { F.ksStats.perfect++; ksGain(F, 2, 'PERFECT'); BT.slow = 30; FX.flashScreen('#ffffff', 8, 0.5); } else { F.ksStats.counter++; ksGain(F, 1, 'COUNTER'); }
      if (proj && Math.abs(A.x - F.x) > 230) return;
      F.startMove(perfect ? 'catchCutP' : 'catchCut', true);
    },
  },
  catchCut: {
    name: 'RETURN CUT', jp: '返し', followup: 1, lvl: 4.5, poses: ['cut_w', 'cut'], st: 3, act: 4, rec: 18, dmg: 96, hs: 30, bs: 14, kb: 6, kd: 1, hb: { x: 0, y: -190, w: 120, h: 130 }, str: 3, sfx: 'slash', shake: 6,
    onHit(A, D) { ksInk(D, 0.5, 220); },
  },
  sp2: {
    name: 'RISING MOON', jp: '昇月', desc: 'An upward cut, invulnerable above him in the first frames — his anti-air. In NITO it launches higher.', special: 1, lvl: 4,
    poses: ['rise_w', 'rise'], st: 6, act: 5, rec: 26, cd: 140, dmg: 96, hs: 28, bs: 12, kb: 2, launch: -13, hb: { x: -5, y: -250, w: 90, h: 200 }, invuln: [1, 8], str: 3, sfx: 'slash',
    sw: { cx: 10, cy: -150, r: 96, a0: 1.3, a1: -1.7, color: '#ffffff' },
    onStart(F) { if (F.nito) F.startMove('risingN', true); },
  },
  sp2f: {
    name: 'WIND THROUGH GRASS', jp: '草薙ぎ', desc: 'He dashes straight through the foe and sheathes his sword — the cut appears 20 frames later. Blockable normally; UNBLOCKABLE with FOCUS 3+ or in MUSHIN.', special: 1, lvl: 4,
    poses: ['draw_w', 'through'], st: 12, act: 1, rec: 30, cd: 200, sfx: 'whoosh', pass: 22, invuln: [12, 20],
    poseFn(F, f) { return f <= 12 ? 'draw_w' : f <= 30 ? 'through' : 'sheathe'; },
    tick(F, f, O) {
      if (f === 1) F.ksSide = Math.sign(O.x - F.x) || F.facing;
      if (f >= 12 && f <= 20) { F.vx = F.facing * 22; F.ctrlVel = true; F.afterimage = 8; if (f % 2) ksLeaves(F.x, F.y - 40, 1, 1); }
      if (f === 21) {
        F.vx = 0; const crossed = (Math.sign(O.x - F.x) || -F.ksSide) !== F.ksSide;
        if (crossed && Math.abs(O.x - F.x) < 260) {
          const ub = F.focus >= 3 || F.mushinT > 0;
          BT.spawn({ owner: F, kind: 'ksDelayCut', x: O.x, y: O.y - 110, vx: 0, w: 1, h: 1, delay: KS_CFG.delayCut, delay0: KS_CFG.delayCut, life: 8, hits: 1, persist: true,
            dmg: 140, hs: 32, bs: 16, kb: 4, kd: 1, str: 3, clash: 0, type: ub ? 'unblock' : 'mid', color: '#ffffff', srcKey: 'sp2f', projOnHit: true, onHit(A, D) { FX.flashScreen('#ffffff', 6, 0.3); } });
          if (ub) FX.wtext(O.x, O.y - 240, '風', { size: 30, color: '#ffffff', stroke: KSK, life: 30 });
        }
      }
    },
  },
  sp2d: {
    name: 'STANCE CHANGE', jp: '構え替え', desc: 'Switches between ITTO (one sword: longer, +8% damage) and NITO (two swords: faster, −10% damage). Cancels from normals on hit. Every special works differently in each stance.', special: 1, lvl: 4,
    poses: ['guard', 'stance2'], st: 6, act: 1, rec: 6, cd: 60, sfx: 'clack',
    onStart(F) { F.nito = !F.nito; FX.wtext(F.x, F.y - 220, F.nito ? '二刀 NITO' : '一刀 ITTO', { size: 20, color: KSW, stroke: KSK, life: 30 }); Sound.play('clack'); },
  },
  ult: {
    name: 'ONE STROKE, NO THOUGHT', jp: '一刀無念', desc: 'Ultimate. The world turns into an ink drawing and the wind stops. Close-ups: his eyes, the hand on the hilt, the grass. A long silence — then one cut, a white line across the screen. He sheathes; only then does the foe fall. In MUSHIN a second cut follows. A whiff is very punishable.', ult: 1, lvl: 6, cost: 100,
    poses: ['draw_w', 'draw'], st: 4, act: 4, rec: 60, dmg: 0.01, hs: 40, bs: 20, kb: 1, hb: { x: 0, y: -220, w: 170, h: 220 }, invuln: [0, 8], str: 3, sfx: 'slash',
    onHit(F, D) { D.hp = Math.min(D.maxHp, D.hp + (D.lastDmg || 0)); D.comboDmg -= D.lastDmg || 0; BT.startCine(F, D, CINE.kosei, { zoom: 1.3 }); return true; },
  },
});
(() => {
  const M = KOSEI.moves;
  // stance / perfect variants (own move objects, so two Koseis never share mutable state)
  M.iaiN = { ...M.sp1, name: 'IAI DRAW · NITO', followup: 1, special: 0, lvl: 4, cd: 0, hits: 2, interval: 4, act: 8, dmg: 62, hb: { x: 10, y: -175, w: 110, h: 70 }, onStart: null };
  M.catchCutP = { ...M.catchCut, name: 'PERFECT RETURN', dmg: 140, shake: 9 };
  M.risingN = { ...M.sp2, name: 'RISING MOON · NITO', followup: 1, special: 0, cd: 0, launch: -16, onStart: null };
  Object.assign(M.L, { name: 'Pommel Strike', poses: ['draw_w', 'cut'] });
  Object.assign(M.M, { name: 'Level Cut', poses: ['draw_w', 'cut'], sw: { cx: 0, cy: -140, r: 96, a0: -1.0, a1: 0.6, color: '#ffffff' } });
  Object.assign(M.H, { name: 'Overhead Cut', poses: ['cut_w', 'cut'], hb: { x: 10, y: -200, w: 120, h: 160 }, sw: { cx: -6, cy: -150, r: 110, a0: -2.2, a1: 0.4, color: '#ffffff' }, desc: 'Sweet spot on the last active frame: +1 FOCUS.' });
  Object.assign(M.cL, { name: 'Low Thrust' });
  Object.assign(M.cM, { name: 'Shin Cut', poses: ['crouch', 'sweep_cut'] });
  Object.assign(M.cH, { name: 'Grass Cutter', poses: ['crouch', 'sweep_cut'], sw: { cx: 0, cy: -40, r: 110, a0: Math.PI * 0.85, a1: 0.25, color: '#ffffff' } });
  Object.assign(M.jH, { name: 'Falling Cut' });
  Object.assign(M.LH, { name: 'Rising Cut', poses: ['rise_w', 'rise'] });
  Object.assign(M.FF, { name: 'Lunge Thrust', poses: ['dash', 'draw'] });
})();
addFollowup(KOSEI, 'L', { btn: 'sp2', move: 'sp2d', any: true, cond: F => F.state === 'attack' && F.connected && F.input.motion('dd', 22) });
KOSEI.moves.sp1.__ai = { reach: 260, kind: 'melee', anti: false, st: 10, low: false, over: false };
KOSEI.moves.sp1f.__ai = { reach: 300, kind: 'melee', anti: false, st: 8, low: false, over: false };
KOSEI.moves.sp2.__ai = { reach: 160, kind: 'melee', anti: true, st: 6, low: false, over: false };
KOSEI.moves.sp2f.__ai = { reach: 330, kind: 'melee', anti: false, st: 12, low: false, over: false };
KOSEI.moves.sp2d.__ai = { reach: 900, kind: 'buff', anti: false, st: 6, low: false, over: false };
KOSEI.moves.sp2d.cpuOk = F => Math.abs(F.opp.x - F.x) > 420 && F.T % 3 === 0;
KOSEI.combos = [
  { name: 'Overhead Cut', notation: 'L → M → H', seq: ['L', 'M', 'H'] },
  { name: 'Iai Draw', notation: 'L → M → H → SP1 (Iai Draw)', seq: ['L', 'M', 'H', 'sp1'] },
  { name: 'Rising Moon', notation: 'L → M → H → SP2 (Rising Moon)', seq: ['L', 'M', 'H', 'sp2'] },
  { name: 'One Stroke', notation: 'L → M → SP1+SP2 (Ultimate)', seq: ['L', 'M', 'ult'], meter: 1 },
];
KOSEI.applyTrial = (A, tr) => { if (tr && tr.meter) A.meter = 100; };
KOSEI.drawHand = (g, F, side, t) => {
  const mu = F.mushinT > 0;
  xpPanel(g, F, side, t, {
    col: mu ? '#ffffff' : '#9ab4e8', col2: '#ffffff', icon: '', flash: mu || F.ksFlash > 0,
    title: mu ? 'FOCUS · 無心 MUSHIN' : 'FOCUS · ' + (F.nito ? '二刀 NITO' : '一刀 ITTO'),
    sub: mu ? `${Math.ceil(F.mushinT / 60)} s · ↓→S2 unblockable · ult 2nd cut` : 'parry · counter · punish · sweet spot · whiff = −1',
    k: mu ? F.mushinT / KS_CFG.mushin : F.focusShow / KS_CFG.max, label: mu ? 'MUSHIN' : `FOCUS ${F.focus} / 5`,
    pips: [F.focus, KS_CFG.max, 'FOCUS'],
    badges: [['sp1', 'S1|IAI'], ['sp1f', '↓→S1|STEP-IN'], ['counter', '↓←S1|CATCH'], ['sp2', 'S2|RISING'], ['sp2f', '↓→S2|WIND'], ['sp2d', '↓↓S2|STANCE']],
  });
  const pw = 330, x0 = side > 0 ? 40 : W - 40 - pw, ix = side > 0 ? x0 + 33 : x0 + pw - 33, iy = 560 + 32;
  ksSword(g, ix - 26, iy + 12, -0.5, { mono: null }, 0.9, !mu);
};
KOSEI.howTo = {
  title: 'KOSEI',
  draw(g) {
    xpHowTo(g, 'KOSEI — THE WANDERING SWORD', '#9ab4e8', [
      ['FOCUS', 'Perfect parry +2, counter / whiff punish / H sweet spot +1, own whiff (H or special) −1. FOCUS 5 = MUSHIN for 10 s (+50 soul).'],
      ['SP1', 'Iai Draw — draw-cut. Hold SP1 to delay it (late release = more damage). NITO: two short cuts.'],
      ['↓→ SP1', 'Step-In Cut — quick step + cut, made for punishing misses.'],
      ['↓← SP1', 'Blade Catch — parry stance. First 4 frames = PERFECT (slow motion, stronger cut, +2).'],
      ['SP2', 'Rising Moon — invulnerable anti-air cut. Launches higher in NITO.'],
      ['↓→ SP2', 'Wind Through Grass — dash through, the cut lands 20 f later. Unblockable at FOCUS 3+.'],
      ['↓↓ SP2', 'Stance Change — ITTO (one sword, +8% dmg) / NITO (two swords, faster, −10%).'],
    ], 'Patience wins. Ultimate (SP1+SP2): ONE STROKE, NO THOUGHT — a second cut in MUSHIN. A whiffed ult is very punishable.');
  },
};
CHARS.push(KOSEI);
finalizeMoves(KOSEI);
