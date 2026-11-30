// ============================ TSUBAKI — THE LAUGHING BAT ============================
// Original rushdown / assassin (#27). A cocky, grinning close-range fighter with two tanto knives on a chain.
// Look (original): silver-white wolf cut, red bat-wing hair clip, black high-collar jacket with torn bat-wing coat
// tails, red eyes, one fang when she grins.
// Core loop (TB_CFG): landed hits + walking forward build BLOODLUST (0-100). 50+ = HUNGER (free Second Bite follow-up,
// small damage bonus). 100 = FRENZY for 5 s (faster attacks, LAUGHING MOUNT becomes the LAST LAUGH execution), then 0.
// Weakness: no real long-range tool except Chain Hook (long cooldown). Determinism: no gameplay randomness.
const TBR = '#e8233a', TBK = '#141018', TBS = '#e9ecf4', TBG = '#9aa2b4';
const TB_CFG = {
  bl: { max: 100, hunger: 50, walk: 0.035, decayWait: 120, decay: 0.0085, hitLoss: 15, gainK: 0.085, gainMax: 9 },
  frenzy: { t: 300, haste: 0.25, dmg: 1.15 }, hungerDmg: 1.06,
  hook: { range: 400, pull: 150 },
  mount: { hit: 42, exec: 210 },
};
function tbHunger(F) { return F.bl >= TB_CFG.bl.hunger || F.frenzyT > 0; }
function tbGain(F, amt, x, y) {
  if (!F.tbOn || F.ko || F.frenzyT > 0 || amt <= 0) return;
  const C = TB_CFG.bl, b = F.bl; F.bl = Math.min(C.max, F.bl + amt);
  if (b < C.hunger && F.bl >= C.hunger) FX.wtext(F.x, F.y - 236 * F.s, 'HUNGER', { size: 20, color: TBR, stroke: TBK, life: 30 });
  if (F.bl >= C.max) tbFrenzy(F);
  F.blFlash = 8;
  if (x !== undefined) for (let i = 0; i < 3; i++) FX.p({ type: 'spark', x, y, vx: (F.x - x) * 0.03 + rand(-1, 1), vy: rand(-2.5, -0.5), life: 18, size: 2.6, color: TBR, add: true });
}
function tbFrenzy(F) {
  F.frenzyT = TB_CFG.frenzy.t; F.bl = TB_CFG.bl.max; F.tbStats.frenzy++;
  FX.wtext(F.x, F.y - 250 * F.s, 'FRENZY!!', { size: 34, color: '#ffffff', stroke: TBR, life: 46 });
  FX.ring(F.x, F.y - 110, TBR, 12, 160, 18, 6, 0.4); Sound.play('bats'); Sound.play('charge', 0.6); FX.shakeIt(5);
  for (let i = 0; i < 10; i++) FX.p({ type: 'bat', x: F.x, y: F.y - 120, vx: rand(-6, 6), vy: rand(-6, -1), life: rand(30, 50), size: rand(8, 12), color: TBK, add: false });
}
// ---------------------------------- drawing helpers ----------------------------------
function tbKnife(g, x, y, a, R, s = 1, hot = false) {   // tanto: wrapped grip, small guard, single-edged blade
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
  poly(g, [[-4, -2.4], [6, -2.4], [6, 2.4], [-4, 2.4]], R.mono || '#2a1c22', R, 1.2);
  if (!R.mono) { g.strokeStyle = TBR; g.lineWidth = 1; for (let i = -2; i < 6; i += 3) { g.beginPath(); g.moveTo(i, -2.4); g.lineTo(i + 2, 2.4); g.stroke(); } }
  poly(g, [[6, -4], [8, -4], [8, 4], [6, 4]], R.mono || '#c8a060', R, 1);
  poly(g, [[8, -2.6], [26, -2.2], [31, 0.4], [26, 2.6], [8, 2.6]], R.mono || TBS, R, 1.2);
  if (!R.mono) { g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(9, -1.4); g.lineTo(26, -1.2); g.stroke();
    if (hot) { g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,60,80,0.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(9, 0); g.lineTo(30, 0.3); g.stroke(); } }
  g.restore();
}
function tbBat(g, x, y, s, col, flap = 0) {   // small bat silhouette (clip, panel, fx)
  g.save(); g.translate(x, y); g.scale(s, s * (0.75 + 0.25 * Math.cos(flap))); g.fillStyle = col; g.beginPath();
  g.moveTo(0, -2); g.quadraticCurveTo(-4, -6, -12, -5); g.quadraticCurveTo(-9, -2, -10, 1); g.quadraticCurveTo(-7, 0, -5, 3); g.quadraticCurveTo(-3, 1, 0, 4);
  g.quadraticCurveTo(3, 1, 5, 3); g.quadraticCurveTo(7, 0, 10, 1); g.quadraticCurveTo(9, -2, 12, -5); g.quadraticCurveTo(4, -6, 0, -2); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(-2, -3); g.lineTo(-2.6, -6.4); g.lineTo(-0.6, -3.6); g.lineTo(0.6, -3.6); g.lineTo(2.6, -6.4); g.lineTo(2, -3); g.fill();
  g.restore();
}
function tbBatFx(x, y, n, sp = 4) { for (let i = 0; i < n; i++) FX.p({ type: 'bat', x: x + rand(-14, 14), y: y + rand(-20, 20), vx: rand(-sp, sp), vy: rand(-sp, sp * 0.3) - 1, life: rand(22, 40), size: rand(7, 11), color: i % 3 ? TBK : '#3a1020', add: false }); }
function tbCut(D, ang, size = 150) { const c = D.chestW(); FX.p({ type: 'slash', x: c[0], y: c[1], rot: ang, size, life: 10, color: TBR, add: true }); }
function tbFace(g, r, c, o) {
  const e = o.expr || 'normal';
  chibiFace(g, r, c, { ...o, expr: e === 'normal' ? 'normal' : e });
  if (e === 'hurt' || e === 'ko') return;
  g.save(); g.lineCap = 'round';
  // the grin: wide smirk + one fang (replaces the tiny default mouth)
  const mx = 0.72 * r, my = 0.72 * r;
  g.fillStyle = c.skin; g.beginPath(); g.ellipse(mx, my, 0.12 * r, 0.06 * r, 0, 0, TAU); g.fill();
  g.strokeStyle = OUTLINE; g.lineWidth = 0.05 * r; g.beginPath(); g.moveTo(mx - 0.15 * r, my - 0.04 * r); g.quadraticCurveTo(mx, my + 0.1 * r, mx + 0.16 * r, my - 0.06 * r); g.stroke();
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(mx + 0.02 * r, my + 0.03 * r); g.lineTo(mx + 0.06 * r, my + 0.13 * r); g.lineTo(mx + 0.09 * r, my + 0.02 * r); g.closePath(); g.fill(); g.lineWidth = 0.025 * r; g.stroke();
  if (o.glow || c.frenzy) {   // frenzy: red glint in the eyes
    g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,40,60,0.75)';
    g.beginPath(); g.arc(0.52 * r, 0.22 * r, 0.09 * r, 0, TAU); g.fill(); g.beginPath(); g.arc(0.95 * r, 0.22 * r, 0.04 * r, 0, TAU); g.fill();
  }
  g.restore();
}
// ---------------------------------- the fighter ----------------------------------
const TSUBAKI = {
  id: 'tsubaki', name: 'TSUBAKI', jp: 'ツバキ', title: 'The Laughing Bat', titleJp: '笑う蝙蝠',
  style: 'RUSHDOWN / ASSASSIN', desc: 'A cocky, grinning killer with two tanto knives on a chain. She lives up close: every hit feeds her BLOODLUST, at 50 she gets HUNGRY (extra follow-ups) and at 100 she goes into a short FRENZY. Weak at long range.',
  stats: { power: 3, speed: 5, range: 1, defense: 2 },
  scale: 1.0, health: 950, walk: 5.0, backWalk: 4.3, jumpV: -17.5, jumpX: 5.8, dashV: 16, backdashV: 11, backdashInv: 8, juggleMax: 6,
  voicePitch: 1.25, voiceRate: 1.08,
  colors: {
    skin: '#fbe7dd', hair: '#e4e7f0', hair2: '#b8bdcc', top: '#2e2836', leg: '#221c26', boot: '#1c1820', foot: '#1c1820',
    uarm: '#302a38', farm: '#302a38', hand: '#fbe7dd', cuff: TBR, belt: TBR, eye: '#e8233a', eye2: '#3a0610', accent: TBR, brow: '#c8ccd8',
    warm: '#2a2430', sole: '#100c12', pad: '#3a1020', shirt: '#2a1620', jacket: '#2e2836', jacket2: '#4a4252', tail: '#141016', tail2: '#2a2230', clip: TBR,
    frenzy: 0, hot: 0, male: 0,
  },
  afterColors: [TBR, TBK, '#ff7a8a'],
  stance: { t: 0.28, hd: -0.1, fa1: 1.0, fa2: 1.9, ba1: 0.7, ba2: 2.4, fl1: 0.62, fl2: -0.2, bl1: -0.42, bl2: -0.5, hipH: 80 },
  poses: {
    walk: { wk: 1, t: 0.32, fa1: 1.0, fa2: 1.8, ba1: 0.6, ba2: 2.3 },
    dash: { t: 0.6, hd: -0.3, fa1: -0.4, fa2: -0.2, ba1: -0.7, ba2: -0.4, fl1: 1.0, fl2: 0.3, bl1: -0.6, bl2: -0.8, hipH: 74 },
    stab_w: { t: 0.1, fa1: 0.4, fa2: 2.6, ba1: 0.9, ba2: 2.2, fl1: 0.5, bl1: -0.4 },
    stab: { t: 0.42, hd: -0.12, fa1: 1.6, fa2: 1.6, ba1: 0.2, ba2: 1.0, fl1: 0.8, fl2: 0.1, bl1: -0.55, bl2: -0.3 },
    cross_w: { t: 0.0, hd: 0.1, fa1: 2.6, fa2: 3.4, ba1: 2.3, ba2: 3.0, fl1: 0.4, bl1: -0.4 },
    cross: { t: 0.5, hd: -0.1, fa1: 1.2, fa2: 0.9, ba1: 1.4, ba2: 1.0, fl1: 0.85, fl2: 0.1, bl1: -0.6, bl2: -0.3 },
    whip_w: { t: -0.15, hd: 0.1, fa1: 2.9, fa2: 3.6, ba1: 0.4, ba2: 1.4, fl1: 0.3, bl1: -0.3 },
    whip: { t: 0.35, hd: -0.05, fa1: 1.5, fa2: 1.5, ba1: -0.4, ba2: 0.4, fl1: 0.75, fl2: 0.1, bl1: -0.5, bl2: -0.2 },
    rend: { t: 0.75, hd: -0.35, fa1: 1.6, fa2: 1.5, ba1: -0.9, ba2: -0.6, fl1: 1.2, fl2: 0.5, bl1: -0.75, bl2: -1.0, hipH: 66 },
    parry: { t: -0.05, hd: 0.15, fa1: 2.2, fa2: 3.2, ba1: 1.8, ba2: 2.9, fl1: 0.3, fl2: 0.05, bl1: -0.3, bl2: -0.2 },
    leap: { base: 'jump', t: -0.4, fa1: 2.8, fa2: 3.0, ba1: 2.6, ba2: 2.9, fl1: 0.2, fl2: 0.6, bl1: -0.1, bl2: 0.8 },
    dive: { base: 'jump', t: 1.0, hd: 0.4, fa1: 1.9, fa2: 1.7, ba1: 1.7, ba2: 1.4, fl1: -0.4, fl2: 0.4, bl1: -0.7, bl2: -0.2 },
    mount: { t: 0.9, hd: 0.5, fa1: 1.1, fa2: 0.5, ba1: 2.6, ba2: 3.2, fl1: 1.5, fl2: -0.9, bl1: 1.1, bl2: -1.3, hipH: 70 },
    laugh: { t: -0.2, hd: 0.3, fa1: 0.3, fa2: 1.9, ba1: 2.5, ba2: 3.6, fl1: 0.25, fl2: 0.05, bl1: -0.2, bl2: -0.15 },
    hookthrow: { t: 0.3, hd: -0.1, fa1: 1.7, fa2: 1.75, ba1: 0.4, ba2: 1.3, fl1: 0.7, fl2: 0.1, bl1: -0.5, bl2: -0.2 },
    hookpull: { t: -0.2, hd: 0.1, fa1: 0.6, fa2: 1.0, ba1: 0.5, ba2: 1.3, fl1: 0.35, fl2: 0.05, bl1: -0.5, bl2: -0.3 },
    defeat: { ground: 0, hipH: 16, t: -0.3, hd: 0.36, fa1: 0.95, fa2: 1.85, ba1: -0.75, ba2: -0.55, fl1: 1.45, fl2: 1.3, bl1: 1.15, bl2: 2.4 },
    intro: { t: -0.2, hd: 0.3, fa1: 0.3, fa2: 1.9, ba1: 2.5, ba2: 3.6, fl1: 0.25, fl2: 0.05, bl1: -0.2, bl2: -0.15 },
    victory: { t: 0.1, hd: 0.2, fa1: 2.9, fa2: 3.5, ba1: 0.4, ba2: 2.4, fl1: 0.3, fl2: 0.05, bl1: -0.3, bl2: -0.2 },
  },
  intro: 'Oh? You look fun to break.',
  wins: ['Too slow. Way too slow.', 'Ahaha! You actually thought you had a chance?', 'Come back when you can make me bleed.'],
  hairBack(g, r, c, R) {
    polyR(g, r, [[0.5, -0.9], [-0.2, -1.2], [-0.95, -0.95], [-1.3, -0.3], [-1.38, 0.5], [-1.2, 1.0], [-1.0, 0.7], [-0.9, 1.25], [-0.6, 0.85], [-0.4, 1.15], [-0.2, 0.6], [0.1, 0.3]], c.hair2, R);
  },
  hairFront(g, r, c, R) {
    skullHair(g, r, c, R);
    // shaggy wolf-cut bangs with spiky tips
    polyR(g, r, [[-0.5, -1.0], [0.2, -1.16], [0.9, -0.9], [1.2, -0.4], [1.14, -0.1], [0.96, -0.34], [0.9, 0.05], [0.72, -0.3], [0.56, 0.0], [0.42, -0.36], [0.22, -0.1], [0.1, -0.44], [-0.2, -0.3]], c.hair, R);
    polyR(g, r, [[-0.3, -0.5], [0.08, -0.3], [0.04, 0.5], [-0.12, 0.95], [-0.3, 0.6], [-0.42, 0.1]], c.hair, R);
    polyR(g, r, [[-1.0, -0.8], [-0.6, -1.32], [-0.3, -0.98]], c.hair, R);   // a spike sticking up at the back
    if (R.mono) return;
    shine(g, r, [[-0.1, -0.9], [0.5, -0.96]], R);
    tbBat(g, 0.15 * r, -0.95 * r, 0.06 * r, c.clip);   // red bat-wing hair clip
  },
  neckWear(g, sk, p, c, R) {   // tall stiff collar
    const n = sk.neck;
    poly(g, [[n[0] - 10, n[1] + 6], [n[0] - 12, n[1] - 9], [n[0] - 2, n[1] - 5], [n[0] + 8, n[1] - 9], [n[0] + 9, n[1] + 6]], R.mono || c.jacket, R, 1.8);
    if (!R.mono) { g.strokeStyle = TBR; g.lineWidth = 1.2; g.beginPath(); g.moveTo(n[0] - 11, n[1] - 7); g.lineTo(n[0] - 2, n[1] - 3); g.lineTo(n[0] + 7, n[1] - 7); g.stroke(); }
  },
  torsoDetail(g, L, bw, c, R) {
    g.fillStyle = c.shirt; g.beginPath(); g.moveTo(0, -L - 2); g.lineTo(12 * bw, -L - 2); g.lineTo(7 * bw, -L * 0.45); g.closePath(); g.fill();
    g.strokeStyle = c.jacket2; g.lineWidth = 1.3; g.beginPath(); g.moveTo(2 * bw, -L); g.lineTo(-1 * bw, 4); g.stroke();
    g.fillStyle = TBR; for (const y of [0.7, 0.45, 0.2]) { g.beginPath(); g.arc(-2 * bw, -L * y, 1.3, 0, TAU); g.fill(); }
    g.fillStyle = c.belt; g.fillRect(-18 * bw, -5, 36 * bw, 4);
  },
  drawSkirt(g, sk, p, c, R, o) {   // torn bat-wing coat tails behind the hips
    const h = sk.hip, T = (o && o.T) || 0, fl = Math.sin(T * 0.12) * 2;
    const tail = (dx, len, col) => poly(g, [[h[0] - 4, h[1] - 8], [h[0] - 16, h[1] - 6], [h[0] - 22 + dx, h[1] + len * 0.6 + fl], [h[0] - 15 + dx, h[1] + len * 0.45], [h[0] - 12 + dx, h[1] + len + fl], [h[0] - 6 + dx, h[1] + len * 0.55], [h[0] + 2, h[1] + len * 0.7 + fl * 0.5], [h[0] + 4, h[1] - 6]], R.mono || col, R, 1.8);
    tail(-6, 30, c.tail2); tail(0, 24, c.tail);
  },
  weaponBack(g, sk, p, c, R) {
    const a = Math.atan2(sk.bh[1] - sk.be[1], sk.bh[0] - sk.be[0]);
    tbKnife(g, sk.bh[0], sk.bh[1], a, R, 0.95, !!c.hot);
  },
  weaponFront(g, sk, p, c, R) {
    const a = Math.atan2(sk.fh[1] - sk.fe[1], sk.fh[0] - sk.fe[0]);
    tbKnife(g, sk.fh[0], sk.fh[1], a, R, 1, !!c.hot);
    if (!R.mono && c.chain) {   // the chain between both grips
      g.strokeStyle = TBG; g.lineWidth = 1.4; g.setLineDash([2.5, 2]); g.beginPath(); g.moveTo(sk.fh[0], sk.fh[1]); g.quadraticCurveTo((sk.fh[0] + sk.bh[0]) / 2, Math.max(sk.fh[1], sk.bh[1]) + 18, sk.bh[0], sk.bh[1]); g.stroke(); g.setLineDash([]);
    }
  },
};
makeChibi(TSUBAKI, { build: { arm: 1.08, leg: 1.02, torso: 1.02 }, colors: {} });
TSUBAKI.faceFn = tbFace;
// state → look (draw-only)
const TB_PAL = {};
TSUBAKI.palette = F => {
  const arc = F.variant === 5 && typeof cosPal === 'function' ? cosPal(TSUBAKI) : null;
  const key = (arc ? 'a' : '') + (F.frenzyT > 0 ? 1 : 0) + (F.tbHot ? 1 : 0) + (F.tbChain ? 1 : 0);
  return TB_PAL[key] || (TB_PAL[key] = { ...(arc || TSUBAKI.colors), frenzy: F.frenzyT > 0 ? 1 : 0, hot: F.tbHot ? 1 : 0, chain: F.tbChain ? 1 : 0 });
};
TSUBAKI.initFighter = F => {
  F.tbOn = true; F.bl = 0; F.blShow = 0; F.blFlash = 0; F.frenzyT = 0; F.tbIdle = 0; F.tbHp = F.hp; F.tbHot = false; F.tbChain = true;
  F.tbStats = { frenzy: 0, exec: 0, parry: 0, hook: 0 };
};
TSUBAKI.dmgBonus = F => F.frenzyT > 0 ? TB_CFG.frenzy.dmg : (F.bl >= TB_CFG.bl.hunger && F.move && F.move.special ? TB_CFG.hungerDmg : 1);
TSUBAKI.onDealDamage = (A, D, dmg) => {
  if (!A.tbOn) return;
  A.tbIdle = 0;
  if (BT && BT.cine) return;   // no gain from the ultimate script
  const C = TB_CFG.bl, c = D.chestW(); tbGain(A, Math.min(C.gainMax, 2 + dmg * C.gainK), c[0], c[1]);
};
TSUBAKI.statePose = F => {
  if (F.state === 'defeat') return F.sf < 26 ? ['hit', 0.2] : ['defeat', 0.07];
  if (F.state === 'victory' && !F.cos) return ['victory', 0.12];
  if (F.state === 'intro' && !F.cos) return [F.sf < 50 ? 'laugh' : 'stance', 0.12];
  if (F.state === 'dash') return ['dash', 0.4];
  return null;
};
TSUBAKI.idlePose = F => { const k = F.T % 420; return k > 300 && k < 330 ? 'laugh' : null; };
TSUBAKI.walkMul = F => F.frenzyT > 0 ? 1.15 : 1;
TSUBAKI.tick = F => {
  const O = F.opp; if (!O) return;
  const C = TB_CFG.bl, live = BT && BT.phase === 'fight' && !F.ko && !BT.cine;
  F.tbHot = F.state === 'attack' && !!F.move && F.mf <= (F.move.st || 0) + (F.move.act || 0) + 3;
  F.tbChain = !(F.state === 'attack' && F.moveKey === 'sp1f');
  if (F.blFlash > 0) F.blFlash--;
  F.blShow = lerp(F.blShow, F.bl, 0.25);
  if (F.hp < F.tbHp - 0.5 && live) { F.bl = F.frenzyT > 0 ? F.bl : Math.max(0, F.bl - C.hitLoss); }
  F.tbHp = F.hp;
  if (!live) return;
  if (F.frenzyT > 0) {
    F.frenzyT--; xpHaste(F, TB_CFG.frenzy.haste); F.bl = C.max * F.frenzyT / TB_CFG.frenzy.t;
    if (F.T % 5 === 0 && !F.hidden) FX.p({ type: 'ember', x: F.x + rand(-26, 26), y: F.y - rand(40, 190), vx: 0, vy: -1.2, life: 18, size: 3, color: TBR, add: true });
    if (F.frenzyT === 0) { F.bl = 0; FX.wtext(F.x, F.y - 230 * F.s, 'calm...', { size: 16, color: '#ffd0d6', stroke: TBK, life: 26 }); }
    return;
  }
  if (F.state === 'walk' && F.input.fwd > 0) tbGain(F, C.walk);
  F.tbIdle++;
  if (F.tbIdle > C.decayWait) F.bl = Math.max(0, F.bl - C.decay * 60 / 60);
};
TSUBAKI.introFx = F => { FX.wtext(F.x, F.y - 250, 'ahahaha!', { size: 20, color: TBR, stroke: TBK, life: 50, vy: -0.3 }); tbBatFx(F.x, F.y - 160, 8); Sound.play('bats'); };

// ---------------------------------- projectiles ----------------------------------
// ↓→SP1 CHAIN HOOK: one knife flies out on the chain; on hit the foe is yanked in
EXTRA_PROJ.tbHook = {
  update(p) { const F = p.owner, h = F.handW('f'); p.hx = h[0]; p.hy = h[1]; if (p.t >= p.out && !p.back) { p.back = 1; p.vx = -p.vx; } if (p.back && Math.abs(p.x - F.x) < 40) p.dead = true; },
  draw(g, p) {
    const F = p.owner, hx = p.hx ?? F.x, hy = p.hy ?? p.y;
    g.save(); g.strokeStyle = TBG; g.lineWidth = 2; g.setLineDash([3, 2.5]); g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo((hx + p.x) / 2, Math.max(hy, p.y) + 10, p.x, p.y); g.stroke(); g.setLineDash([]); g.restore();
    tbKnife(g, p.x, p.y, p.vx > 0 ? 0 : Math.PI, { mono: null }, 1.3, true);
  },
};
// ---------------------------------- moves ----------------------------------
TSUBAKI.moves = Object.assign(baseNormals({ dmg: 0.96, spd: -1, rng: 0.92 }), {
  sp1: {
    name: 'WING REND', jp: '翼裂き', desc: 'A blinding dash-cut straight through the foe (she ends up on the other side). With HUNGER (50+ Bloodlust) press SP1 again on hit for SECOND BITE.', special: 1, lvl: 4,
    poses: ['dash', 'rend'], st: 8, act: 7, rec: 18, cd: 90, dmg: 88, hs: 24, bs: 12, kb: 2, hb: { x: -50, y: -170, w: 140, h: 120 }, str: 2, pass: 16, sfx: 'slash',
    sw: { cx: 0, cy: -120, r: 90, a0: -0.6, a1: 0.6, color: TBR },
    tick(F, f) { F.vx = F.facing * (f <= 8 ? 3 : f <= 15 ? 19 : 0); F.ctrlVel = f <= 15; if (f > 8 && f < 16) F.afterimage = Math.max(F.afterimage, 6); if (f === 9) tbBatFx(F.x, F.y - 110, 3, 2); },
    onHit(A, D) { tbCut(D, -0.3); },
  },
  secondBite: {
    name: 'SECOND BITE', jp: '二噛み', desc: 'HUNGER follow-up after Wing Rend: she spins around and slashes back the way she came (launches).', followup: 1, lvl: 4.5,
    poses: ['cross_w', 'cross'], st: 6, act: 5, rec: 22, dmg: 70, hs: 30, bs: 12, kb: 3, launch: -11, hb: { x: -20, y: -190, w: 110, h: 150 }, str: 3, vx: -6, sfx: 'slash',
    sw: { cx: 0, cy: -130, r: 92, a0: 0.8, a1: -1.4, color: TBR },
    onStart(F) { F.facing = F.opp.x > F.x ? 1 : -1; },
    onHit(A, D) { tbCut(D, 0.7, 170); },
  },
  sp1f: {
    name: 'CHAIN HOOK', jp: '鎖鉤', desc: 'She hurls one knife on its chain (400 px). On hit the foe is yanked right in front of her — her only long-range tool. Long cooldown.', special: 1, lvl: 4,
    poses: ['hookthrow', 'hookpull'], st: 14, act: 1, rec: 22, cd: 180, sfx: 'whoosh',
    poseFn(F, f) { return f <= 22 ? 'hookthrow' : f <= 34 ? 'hookpull' : 'stance'; },
    spawn: { f: 14, fn(F) {
      const h = F.handW('f');
      BT.spawn({ owner: F, kind: 'tbHook', x: h[0] + F.facing * 20, y: F.y - 140 * F.s, vx: F.facing * 26, w: 50, h: 26, life: 32, out: 15, hits: 1, dmg: 52, hs: 34, bs: 10, kb: 0, str: 2, clash: 1, color: TBG,
        projOnHit: true, onHit(A, D) {
          this.dead = true; A.tbStats.hook++;
          const to = clamp(A.x + A.facing * 90, 55, STAGE_W - 55); D.x = lerp(D.x, to, 0.85); D.vx = 0; D.hitstun = Math.max(D.hitstun, 34);
          FX.wtext(D.x, D.y - 220 * D.s, 'GOT YOU', { size: 20, color: '#ffffff', stroke: TBR, life: 26 }); Sound.play('grab');
        } });
      Sound.play('kunai');
    } },
  },
  counter: {
    name: 'GRINNING PARRY', jp: '嗤い受け', desc: 'She opens her arms with a grin (counter window f4–21). Melee or projectile in the window: she slips past and cuts the throat for big damage and +20 Bloodlust. Grabs and unblockables beat it; a whiff is very punishable.', special: 1, lvl: 4,
    counter: 1, counterNoGrab: 1, poses: ['parry', 'parry'], st: 3, act: 18, rec: 20, cd: 150, sfx: 'whoosh',
    tick(F, f) { if (f === 2) FX.wtext(F.x + F.facing * 30, F.y - 226, 'come here~', { size: 16, color: '#ffd0d6', stroke: TBK, life: 26 }); },
    onCounter(F, A, proj) {
      F.tbStats.parry++; tbGain(F, 20);
      if (proj && Math.abs(A.x - F.x) > 240) return;   // far projectile: just slips it
      F.x = clamp(A.x - F.facing * 0 + (A.x > F.x ? -70 : 70), 55, STAGE_W - 55); F.afterimage = 10;
      F.startMove('parryCut', true);
    },
  },
  parryCut: {
    name: 'THROAT LINE', jp: '喉裂', followup: 1, lvl: 4.5, poses: ['cross_w', 'cross'], st: 3, act: 4, rec: 18, dmg: 120, hs: 34, bs: 14, kb: 7, kd: 1, hb: { x: -10, y: -200, w: 110, h: 120 }, str: 3, sfx: 'slash', shake: 7,
    onHit(A, D) { tbCut(D, 0.1, 200); FX.flashScreen('#ff2040', 6, 0.3); },
  },
  sp2: {
    name: 'CEILING DROP', jp: '天井落とし', desc: 'She leaps out of sight and drops down on the foe from above (overhead). Hold ← or → during the leap to land in front of or behind them.', special: 1, lvl: 4,
    poses: ['leap', 'dive'], st: 30, act: 8, rec: 20, cd: 160, dmg: 104, type: 'overhead', hs: 26, bs: 16, kb: 4, hb: { x: -30, y: -190, w: 110, h: 190 }, str: 3, sfx: 'whoosh', shake: 6,
    poseFn(F, f) { return f <= 12 ? 'leap' : f <= 38 ? 'dive' : 'crouch'; },
    tick(F, f, O) {
      if (f === 1) { F.tbSide = 0; FX.dust(F.x, GROUND, 8); }
      if (f <= 12) { F.y = GROUND - f * 26; F.vx = 0; F.ctrlVel = true; if (F.input.fwd > 0) F.tbSide = 1; else if (F.input.fwd < 0) F.tbSide = -1; }
      if (f === 12) { F.hidden = true; tbBatFx(F.x, F.y + 40, 5, 3); }
      if (f > 12 && f < 22) { if (F.input.fwd > 0) F.tbSide = 1; else if (F.input.fwd < 0) F.tbSide = -1; }
      if (f === 22) {   // reappear above the foe (deterministic: from inputs only)
        const side = F.tbSide === 1 ? 1 : F.tbSide === -1 ? -1 : 0, dirToO = Math.sign(O.x - F.x) || F.facing;
        F.x = clamp(O.x + dirToO * side * 50 - dirToO * 30, 55, STAGE_W - 55); F.y = GROUND - 300; F.hidden = false; F.facing = O.x > F.x ? 1 : O.x < F.x ? -1 : F.facing;
        FX.wtext(F.x, F.y - 40, '!', { size: 30, color: '#ffffff', stroke: TBR, life: 16 });
      }
      if (f > 22 && f <= 38) { F.y = Math.min(GROUND, F.y + 25); F.vx = 0; F.ctrlVel = true; if (F.y >= GROUND && !F.tbLand) { F.tbLand = 1; FX.dust(F.x, GROUND, 10); FX.shakeIt(4); Sound.play('land'); } }
      if (f === 23) F.tbLand = 0;
      if (f > 38) { F.y = GROUND; F.onGround = true; }
    },
    onHit(A, D) { tbCut(D, 1.4, 170); },
  },
  sp2f: {
    name: 'BAT SWARM STEP', jp: '蝙蝠渡り', desc: 'She bursts into a swarm of bats and reforms right behind the foe (no damage). A pure mix-up tool: block the right way!', special: 1, lvl: 4,
    poses: ['dash', 'stance'], st: 10, act: 1, rec: 14, cd: 140, sfx: 'bats', invuln: [3, 20], pass: 22,
    tick(F, f, O) {
      if (f === 3) { F.hidden = true; tbBatFx(F.x, F.y - 120, 12, 5); }
      if (f > 3 && f < 10 && f % 2) tbBatFx(lerp(F.x, O.x, (f - 3) / 7), F.y - 130, 2, 2);
      if (f === 10) {
        const side = Math.sign(O.x - F.x) || F.facing; let x = O.x + side * 80; if (x < 60 || x > STAGE_W - 60) x = O.x - side * 80;
        F.x = clamp(x, 55, STAGE_W - 55); F.hidden = false; F.facing = O.x > F.x ? 1 : -1; F.afterimage = 8; tbBatFx(F.x, F.y - 120, 8, 3);
      }
    },
  },
  sp2d: {
    name: 'LAUGHING MOUNT', jp: '嗤い乗り', desc: 'Command grab: she pounces onto the foe\'s shoulders and stabs four times. Unblockable. In FRENZY it becomes the LAST LAUGH execution (huge damage, ends the frenzy).', special: 1, lvl: 4,
    poses: ['dash', 'mount'], st: 6, act: 4, rec: 30, cd: 240, dmg: 1, type: 'unblock', grab: 1, hb: { x: 0, y: -170, w: 80, h: 166 }, str: 3, sfx: 'grab',
    tick(F, f) { if (f >= 2 && f <= 9) { F.vx = F.facing * 9; F.ctrlVel = true; } },
    onHit(F, D) { BT.startCine(F, D, CINE.tsubakiMount, { zoom: 1.4 }); return true; },
  },
  ult: {
    name: 'BAT OUT OF HELL', jp: '地獄の蝙蝠', desc: 'Ultimate. The lights die, only her red eyes and grin remain — six blinding dashes cut through the foe in the dark, the chain binds them, and she drops from above for the final crossing cut. Damage is dealt once at the end.', ult: 1, lvl: 6, cost: 100,
    poses: ['laugh', 'rend'], st: 6, act: 8, rec: 34, dmg: 0.01, hs: 40, bs: 20, kb: 1, hb: { x: 0, y: -220, w: 170, h: 220 }, invuln: [0, 14], str: 3, vx: 10, sfx: 'bats',
    onHit(F, D) { D.hp = Math.min(D.maxHp, D.hp + (D.lastDmg || 0)); D.comboDmg -= D.lastDmg || 0; BT.startCine(F, D, CINE.tsubaki, { zoom: 1.3 }); return true; },
  },
});
addFollowup(TSUBAKI, 'sp1', { btn: 'sp1', move: 'secondBite', noMotion: true, cond: F => tbHunger(F) });
(() => {
  const M = TSUBAKI.moves;
  Object.assign(M.L, { name: 'Quick Stab', poses: ['stab_w', 'stab'], st: 4, sw: { cx: 0, cy: -140, r: 56, a0: -0.3, a1: 0.3, color: TBR } });
  Object.assign(M.M, { name: 'Twin Cut', poses: ['cross_w', 'cross'], hits: 2, interval: 3, dmg: 30, act: 5, sw: { cx: 0, cy: -130, r: 70, a0: -1.0, a1: 0.6, color: TBR } });
  Object.assign(M.H, { name: 'Chain Lash', poses: ['whip_w', 'whip'], hb: { x: 15, y: -180, w: 118, h: 54 }, sw: { cx: -6, cy: -150, r: 110, a0: -1.6, a1: 0.4, color: TBG } });
  Object.assign(M.cL, { name: 'Shin Kick' });
  Object.assign(M.cM, { name: 'Slide Cut', vx: 7 });
  Object.assign(M.cH, { name: 'Low Chain Sweep', sw: { cx: 0, cy: -40, r: 100, a0: Math.PI * 0.85, a1: 0.25, color: TBG } });
  Object.assign(M.jH, { name: 'Crash Kick' });
  Object.assign(M.LH, { name: 'Rising Fang' });
  Object.assign(M.FF, { name: 'Bat Lunge', poses: ['dash', 'stab'] });
})();
// CPU hints
TSUBAKI.moves.sp1.__ai = { reach: 260, kind: 'melee', anti: false, st: 8, low: false, over: false };
TSUBAKI.moves.sp1f.__ai = { reach: 400, kind: 'proj', anti: false, st: 14, low: false, over: false };
TSUBAKI.moves.sp2.__ai = { reach: 500, kind: 'melee', anti: false, st: 30, low: false, over: true };
TSUBAKI.moves.sp2f.__ai = { reach: 600, kind: 'buff', anti: false, st: 10, low: false, over: false };
TSUBAKI.moves.sp2f.cpuOk = F => Math.abs(F.opp.x - F.x) > 220 && Math.abs(F.opp.x - F.x) < 600;
TSUBAKI.moves.sp1f.cpuOk = F => Math.abs(F.opp.x - F.x) > 200;
TSUBAKI.combos = [
  { name: 'Chain Lash', notation: 'L → M → H', seq: ['L', 'M', 'H'] },
  { name: 'Wing Rend', notation: 'L → M → H → SP1 (Wing Rend)', seq: ['L', 'M', 'H', 'sp1'] },
  { name: 'Second Bite', notation: 'L → M → H → SP1 → SP1 (needs HUNGER)', seq: ['L', 'M', 'H', 'sp1', 'secondBite'], pre: 'hunger' },
  { name: 'Bat Out of Hell', notation: 'L → M → SP1+SP2 (Ultimate)', seq: ['L', 'M', 'ult'], meter: 1 },
];
TSUBAKI.applyTrial = (A, tr) => { if (tr && tr.pre === 'hunger') A.bl = 60; if (tr && tr.meter) A.meter = 100; };
// ---------------------------------- HUD + how-to ----------------------------------
TSUBAKI.drawHand = (g, F, side, t) => {
  const fz = F.frenzyT > 0, hu = F.bl >= TB_CFG.bl.hunger;
  xpPanel(g, F, side, t, {
    col: fz ? '#ff4a5a' : TBR, col2: '#ffffff', icon: '', flash: fz || F.blFlash > 0,
    title: fz ? 'BLOODLUST · FRENZY!' : hu ? 'BLOODLUST · HUNGER' : 'BLOODLUST',
    sub: fz ? '狂乱 · faster · ↓↓S2 = LAST LAUGH' : hu ? '飢え · S1 → S1 Second Bite · +6% specials' : '血欲 · hit her way in · decays when idle',
    k: F.blShow / TB_CFG.bl.max, label: fz ? `FRENZY ${Math.ceil(F.frenzyT / 60)}s` : `BLOOD ${Math.floor(F.bl)}`, marks: [0.5],
    badges: [['sp1', 'S1|WING REND'], ['sp1f', '↓→S1|CHAIN'], ['counter', '↓←S1|PARRY'], ['sp2', 'S2|DROP'], ['sp2f', '↓→S2|BAT STEP'], ['sp2d', '↓↓S2|MOUNT']],
  });
  const pw = 330, x0 = side > 0 ? 40 : W - 40 - pw, ix = side > 0 ? x0 + 33 : x0 + pw - 33, iy = 560 + 32;
  g.save(); tbBat(g, ix, iy, 1.7, fz ? '#ffffff' : TBK, t * 0.3); g.restore();
};
TSUBAKI.howTo = {
  title: 'TSUBAKI',
  draw(g) {
    xpHowTo(g, 'TSUBAKI — THE LAUGHING BAT', TBR, [
      ['BLOODLUST', 'Landed hits and walking forward fill it; it drains when she stops hitting and drops when she gets hit. 50+ = HUNGER, 100 = FRENZY (5 s).'],
      ['SP1', 'Wing Rend — dash-cut through the foe (side switch). HUNGER: SP1 again = Second Bite (launch).'],
      ['↓→ SP1', 'Chain Hook — throws a knife on its chain and yanks the foe in. Her only long-range tool.'],
      ['↓← SP1', 'Grinning Parry — counter stance; a read = throat cut + 20 Bloodlust. Loses to grabs.'],
      ['SP2', 'Ceiling Drop — leaps out of sight and drops on the foe (overhead). Hold ← / → to pick the side.'],
      ['↓→ SP2', 'Bat Swarm Step — bursts into bats and reforms behind the foe.'],
      ['↓↓ SP2', 'Laughing Mount — command grab, 4 stabs. In FRENZY: LAST LAUGH execution.'],
    ], 'Stay in their face. FRENZY makes her faster and stronger for 5 s. Ultimate (SP1+SP2): BAT OUT OF HELL.');
  },
};
CHARS.push(TSUBAKI);
finalizeMoves(TSUBAKI);
