// ============================ ENJI — THE UNDYING FLAME ============================
// Original bruiser / pressure fighter (#28). A young man who has been burning for years and cannot die. Not a fire
// mage: he punches with burning fists. Look (original): ash-grey spiky hair with flame tips, charred bandages on both
// arms, a torn red scarf, glowing scar lines across the chest, small permanent flames on shoulders and fists.
// Core loop (EN_CFG) BURNING WILL: HEAT 0-100 from dealing/taking damage and self-damaging specials; HEAT raises his
// damage (+0-25 %) and at 70+ his H gets 1 hit of armor. He REGENERATES slowly while not being hit, but only up to the
// SCAR line: 30 % of every hit he takes is lost for good (max 25 % of max HP). Under 25 % HP: I WON'T DIE (regen x2,
// self-damage specials cost nothing but give no HEAT). Determinism: fixed numbers only, no gameplay randomness.
const ENR = '#ff5a1e', ENY = '#ffc23a', ENK = '#1a1210', ENA = '#8a8480';
const EN_CFG = {
  heat: { max: 100, dealt: 0.07, taken: 0.05, decayWait: 150, decay: 0.06, dmg: 0.2, armor: 70 },
  regen: { wait: 90, perF: 0.045, low: 0.25 }, scar: { k: 0.3, max: 0.25 },
  rush: { cost: 33, heat: 20 }, burn: { t: 360, every: 15, dmg: 4 }, growth: { t: 90, heal: 66 },
};
function enLow(F) { return F.hp <= F.maxHp * EN_CFG.regen.low; }
function enHeat(F, amt) { if (!F.enOn || amt <= 0) return; const b = F.heat; F.heat = Math.min(EN_CFG.heat.max, F.heat + amt); F.enIdle = 0; if (b < EN_CFG.heat.armor && F.heat >= EN_CFG.heat.armor) FX.wtext(F.x, F.y - 236 * F.s, 'BURNING!', { size: 20, color: ENY, stroke: ENR, life: 30 }); }
function enCap(F) { return F.maxHp - F.scar; }
function enFlame(x, y, n, sp = 2, big = 1) { for (let i = 0; i < n; i++) FX.p({ type: 'ember', x: x + rand(-8, 8) * big, y: y + rand(-8, 8) * big, vx: rand(-sp, sp) * 0.5, vy: -rand(1, 2.5) * big, life: rand(14, 26), size: rand(3, 5.5) * big, color: i % 3 ? ENR : ENY, add: true }); }
// a stylised flame tongue (body space), k = flicker phase
function enTongue(g, x, y, s, k, a = 1) {
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s);
  const w = Math.sin(k) * 2;
  g.fillStyle = ENR; g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(-8, -10, -2 + w, -22); g.quadraticCurveTo(1, -12, 3, -16 + w * 0.5); g.quadraticCurveTo(8, -8, 6, 0); g.closePath(); g.fill();
  g.fillStyle = ENY; g.beginPath(); g.moveTo(-3, 0); g.quadraticCurveTo(-4, -7, 0 + w * 0.6, -13); g.quadraticCurveTo(4, -6, 3, 0); g.closePath(); g.fill();
  g.restore();
}
function enjiFace(g, r, c, o) {
  chibiFace(g, r, c, o);
  const e = o.expr || 'normal';
  if (e === 'hurt' || e === 'ko') return;
  g.save(); g.strokeStyle = OUTLINE; g.lineCap = 'round'; g.lineWidth = 0.07 * r;   // heavy, determined brows
  g.beginPath(); g.moveTo(0.3 * r, -0.2 * r); g.lineTo(0.72 * r, -0.08 * r); g.stroke();
  g.strokeStyle = 'rgba(120,30,20,0.6)'; g.lineWidth = 0.04 * r; g.beginPath(); g.moveTo(0.18 * r, 0.42 * r); g.lineTo(0.36 * r, 0.62 * r); g.moveTo(0.24 * r, 0.4 * r); g.lineTo(0.3 * r, 0.5 * r); g.stroke();   // burn scar on the cheek
  g.restore();
}
const ENJI = {
  id: 'enji', name: 'ENJI', jp: 'エンジ', title: 'The Undying Flame', titleJp: '不死の炎',
  style: 'BRUISER / PRESSURE', desc: 'A young man who has burned for years and cannot die. He fights with burning fists, heals while he burns — but every wound leaves a scar he can not heal past. Spends his own health for HEAT, and HEAT makes him hit harder.',
  stats: { power: 5, speed: 2, range: 2, defense: 4 },
  scale: 1.0, health: 1100, walk: 4.0, backWalk: 3.6, jumpV: -16.5, jumpX: 4.8, dashV: 13, backdashV: 10, backdashInv: 6, juggleMax: 6,
  voicePitch: 0.82, voiceRate: 0.92,
  colors: {
    skin: '#f2d2bf', hair: '#8a8480', hair2: '#5e5854', top: '#3a2a24', leg: '#2c2420', boot: '#2a1e1a', foot: '#2a1e1a',
    uarm: '#e8dccc', farm: '#e8dccc', hand: '#f2d2bf', cuff: '#4a3a30', belt: '#5a3a24', eye: '#ff8a2a', eye2: '#5a1a08', accent: ENR, brow: '#5e5854',
    warm: '#3a2c26', sole: '#140c0a', pad: '#5a2a18', scarf: '#c8241a', scarf2: '#8a1810', scarLine: ENY, coat: '#4a3a32', coat2: '#2e2420', male: 1,
    heat: 0,
  },
  afterColors: [ENR, ENY, '#ffffff'],
  stance: { t: 0.2, hd: -0.05, fa1: 1.25, fa2: 2.55, ba1: 0.95, ba2: 2.75, fl1: 0.5, fl2: -0.05, bl1: -0.4, bl2: -0.35, hipH: 84 },
  poses: {
    walk: { wk: 0.9, t: 0.24, fa1: 1.2, fa2: 2.5, ba1: 0.9, ba2: 2.7 },
    dash: { t: 0.55, hd: -0.2, fa1: 1.4, fa2: 2.2, ba1: -0.4, ba2: 0.2, fl1: 0.95, fl2: 0.3, bl1: -0.6, bl2: -0.8, hipH: 76 },
    punch_w: { t: -0.1, hd: 0.05, fa1: 0.2, fa2: 2.4, ba1: 1.3, ba2: 2.4, fl1: 0.4, fl2: 0.05, bl1: -0.45, bl2: -0.25 },
    punch: { t: 0.45, hd: -0.1, fa1: 1.62, fa2: 1.62, ba1: 0.1, ba2: 1.1, fl1: 0.85, fl2: 0.05, bl1: -0.6, bl2: -0.35 },
    hammer_w: { t: -0.25, hd: 0.2, fa1: 3.0, fa2: 3.4, ba1: 2.8, ba2: 3.3, fl1: 0.4, fl2: 0.05, bl1: -0.4, bl2: -0.2 },
    hammer: { t: 0.7, hd: -0.2, fa1: 1.2, fa2: 0.9, ba1: 1.1, ba2: 0.8, fl1: 0.9, fl2: -0.3, bl1: -0.6, bl2: -0.6, hipH: 72 },
    upper_w: { t: 0.4, hd: -0.2, fa1: 0.4, fa2: 1.2, ba1: 1.0, ba2: 2.4, fl1: 0.9, fl2: -0.4, bl1: -0.4, bl2: -0.6, hipH: 70 },
    upper: { t: -0.2, hd: 0.3, fa1: 2.9, fa2: 3.0, ba1: 0.6, ba2: 1.6, fl1: 0.3, fl2: 0.05, bl1: -0.3, bl2: -0.1 },
    rush1: { t: 0.5, fa1: 1.6, fa2: 1.6, ba1: 0.9, ba2: 2.6, fl1: 0.8, bl1: -0.6 },
    rush2: { t: 0.5, fa1: 0.9, fa2: 2.6, ba1: 1.6, ba2: 1.6, fl1: 0.8, bl1: -0.6 },
    leap: { base: 'jump', t: -0.3, fa1: 2.8, fa2: 3.3, ba1: 2.6, ba2: 3.2, fl1: 0.9, fl2: -0.6, bl1: 0.3, bl2: -0.5 },
    stomp: { t: 0.5, hd: 0.2, fa1: 0.8, fa2: 0.5, ba1: 0.6, ba2: 0.4, fl1: 1.3, fl2: -0.6, bl1: -0.4, bl2: -0.9, hipH: 62 },
    grab: { t: 0.35, fa1: 1.7, fa2: 1.9, ba1: 1.5, ba2: 1.8, fl1: 0.6, bl1: -0.5 },
    kneel: { t: 0.5, hd: 0.5, fa1: 0.6, fa2: 1.2, ba1: 0.3, ba2: 0.9, fl1: 1.5, fl2: -0.2, bl1: 0.0, bl2: -1.6, hipH: 50 },
    roar: { t: -0.3, hd: 0.45, fa1: 0.7, fa2: 1.0, ba1: 0.6, ba2: 0.9, fl1: 0.55, fl2: 0.05, bl1: -0.5, bl2: -0.2 },
    hug: { t: 0.3, hd: 0.1, fa1: 1.9, fa2: 2.6, ba1: 1.8, ba2: 2.6, fl1: 0.5, bl1: -0.4 },
    defeat: { ground: 0, hipH: 18, t: -0.3, hd: 0.36, fa1: 0.95, fa2: 1.85, ba1: -0.75, ba2: -0.55, fl1: 1.45, fl2: 1.3, bl1: 1.15, bl2: 2.4 },
    intro: { t: -0.3, hd: 0.45, fa1: 0.7, fa2: 1.0, ba1: 0.6, ba2: 0.9, fl1: 0.55, fl2: 0.05, bl1: -0.5, bl2: -0.2 },
    victory: { t: 0.05, hd: 0.0, fa1: 2.9, fa2: 3.0, ba1: 0.6, ba2: 1.6, fl1: 0.4, fl2: 0.05, bl1: -0.4, bl2: -0.2 },
  },
  intro: 'I can\'t die. So I\'ll keep burning.',
  wins: ['Still breathing. Still burning.', 'You hit hard. It didn\'t matter.', 'Pain is just fuel.'],
  ropes: [{ id: 'scarf', at: sk => [sk.neck[0] - 6, sk.neck[1] + 4], n: 6, seg: 10, w0: 9, w1: 5, color: 'scarf', grav: 0.25, wind: 0.8 }],
  hairBack(g, r, c, R) { polyR(g, r, [[0.4, -0.9], [-0.3, -1.25], [-1.0, -0.95], [-1.4, -0.4], [-1.32, 0.3], [-1.05, 0.6], [-0.5, 0.4], [0.1, 0.2]], c.hair2, R); },
  hairFront(g, r, c, R, o) {
    skullHair(g, r, c, R);
    // big spiky ash-grey hair
    polyR(g, r, [[-1.2, -0.3], [-1.5, -0.9], [-0.9, -0.85], [-1.0, -1.45], [-0.4, -1.1], [-0.15, -1.6], [0.2, -1.12], [0.65, -1.4], [0.72, -0.95], [1.25, -0.9], [1.05, -0.5], [1.18, -0.1], [0.9, -0.3], [0.7, 0.0], [0.5, -0.35], [0.2, -0.2], [-0.1, -0.5]], c.hair, R);
    if (R.mono) return;
    shine(g, r, [[-0.2, -1.0], [0.4, -1.0]], R);
    const T = (o && o.T) || 0, hk = c.heat || 0;   // flame tips on the spikes
    for (const [x, y, i] of [[-0.15, -1.58, 0], [0.65, -1.38, 1], [-1.0, -1.42, 2]]) enTongue(g, x * r, y * r, 0.028 * r * (0.7 + hk * 0.6), T * 0.3 + i * 2, 0.75 + 0.25 * hk);
  },
  neckWear(g, sk, p, c, R) {
    const n = sk.neck;
    poly(g, [[n[0] - 12, n[1] - 2], [n[0] + 10, n[1] - 4], [n[0] + 12, n[1] + 7], [n[0] - 12, n[1] + 8]], R.mono || c.scarf, R, 1.8);
    if (!R.mono) { g.strokeStyle = c.scarf2; g.lineWidth = 1.2; g.beginPath(); g.moveTo(n[0] - 10, n[1] + 3); g.lineTo(n[0] + 10, n[1] + 2); g.stroke(); }
  },
  torsoDetail(g, L, bw, c, R, o) {
    // open tattered coat over a bare, scarred chest
    g.fillStyle = c.skin; g.beginPath(); g.moveTo(-2 * bw, -L - 2); g.lineTo(14 * bw, -L - 2); g.lineTo(12 * bw, 2); g.lineTo(0, 2); g.closePath(); g.fill();
    g.fillStyle = c.coat; g.fillRect(-20 * bw, -L - 4, 17 * bw, L + 10);
    g.strokeStyle = c.coat2; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-4 * bw, -L); g.lineTo(-3 * bw, 6); g.stroke();
    const hk = c.heat || 0, T = (o && o.T) || 0;
    g.save(); if (hk > 0.05) { g.globalCompositeOperation = 'lighter'; g.shadowColor = ENR; g.shadowBlur = FX.hq ? 6 * hk : 0; }
    g.strokeStyle = hk > 0.05 ? `rgba(255,${150 + 80 * hk},60,${0.4 + 0.6 * hk * (0.8 + 0.2 * Math.sin(T * 0.2))})` : 'rgba(150,60,40,0.55)'; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(2 * bw, -L * 0.85); g.lineTo(8 * bw, -L * 0.6); g.lineTo(4 * bw, -L * 0.4); g.lineTo(11 * bw, -L * 0.18); g.moveTo(10 * bw, -L * 0.8); g.lineTo(6 * bw, -L * 0.62); g.stroke();
    g.restore();
    g.fillStyle = c.belt; g.fillRect(-20 * bw, -4, 34 * bw, 5);
  },
  shoulderOver(g, sk, p, c, R) {   // charred bandage wraps on the arms
    if (R.mono) return;
    const wrap = (A, B, n) => { for (let i = 1; i < n; i++) { const P = lerpP(A, B, i / n), a = Math.atan2(B[1] - A[1], B[0] - A[0]) + Math.PI / 2 + 0.3; g.strokeStyle = i % 2 ? 'rgba(80,50,40,0.5)' : 'rgba(255,255,255,0.35)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(P[0] - Math.cos(a) * 6, P[1] - Math.sin(a) * 6); g.lineTo(P[0] + Math.cos(a) * 6, P[1] + Math.sin(a) * 6); g.stroke(); } };
    wrap(sk.sF, sk.fe, 4); wrap(sk.fe, sk.fh, 4);
  },
  drawSkirt(g, sk, p, c, R, o) {   // tattered coat tails
    const h = sk.hip, fl = Math.sin((((o && o.T) || 0)) * 0.1) * 2;
    poly(g, [[h[0] - 16, h[1] - 8], [h[0] - 4, h[1] - 8], [h[0] - 2, h[1] + 20 + fl], [h[0] - 8, h[1] + 14], [h[0] - 13, h[1] + 24 + fl], [h[0] - 20, h[1] + 12]], R.mono || c.coat, R, 1.8);
  },
  weaponFront(g, sk, p, c, R, o) {
    if (R.mono) return;
    const T = (o && o.T) || 0, hk = c.heat || 0;
    enTongue(g, sk.fh[0], sk.fh[1] - 2, 0.8 + hk * 0.6, T * 0.35, 0.85);
    enTongue(g, sk.sF[0] - 2, sk.sF[1] - 4, 0.5 + hk * 0.4, T * 0.3 + 1, 0.7);
  },
  weaponBack(g, sk, p, c, R, o) { if (R.mono) return; const T = (o && o.T) || 0; enTongue(g, sk.bh[0], sk.bh[1] - 2, 0.7 + (c.heat || 0) * 0.5, T * 0.33 + 2, 0.8); },
};
makeChibi(ENJI, { build: { arm: 1.16, leg: 1.04, torso: 1.12 }, colors: {} });
ENJI.faceFn = enjiFace;
const EN_PAL = {};
ENJI.palette = F => {
  const arc = F.variant === 5 && typeof cosPal === 'function' ? cosPal(ENJI) : null;
  const hk = Math.round((F.heat || 0) / 25) / 4, key = (arc ? 'a' : '') + hk;
  return EN_PAL[key] || (EN_PAL[key] = { ...(arc || ENJI.colors), heat: hk });
};
ENJI.initFighter = F => {
  F.enOn = true; F.heat = 0; F.heatShow = 0; F.scar = 0; F.enIdle = 0; F.enHurtT = 999; F.enHp = F.hp; F.enStats = { healed: 0, self: 0, burns: 0 };
};
ENJI.dmgBonus = F => 1 + EN_CFG.heat.dmg * (F.heat || 0) / EN_CFG.heat.max;
ENJI.armorHits = (F, m) => (F.heat >= EN_CFG.heat.armor && (F.moveKey === 'H' || F.moveKey === 'FF')) ? 1 : 0;
ENJI.armorBuff = (F, m) => F.heat >= EN_CFG.heat.armor && (F.moveKey === 'H' || F.moveKey === 'FF');
ENJI.onDealDamage = (A, D, dmg) => { if (!BT || !BT.cine) enHeat(A, dmg * EN_CFG.heat.dealt); };
ENJI.statePose = F => {
  if (F.state === 'defeat') return F.sf < 26 ? ['hit', 0.2] : ['defeat', 0.07];
  if (F.state === 'victory' && !F.cos) return ['victory', 0.12];
  if (F.state === 'intro' && !F.cos) return [F.sf < 50 ? 'roar' : 'stance', 0.12];
  if (F.state === 'dash') return ['dash', 0.4];
  return null;
};
ENJI.tick = F => {
  const O = F.opp; if (!O) return;
  const H = EN_CFG.heat, G = EN_CFG.regen, live = BT && BT.phase === 'fight' && !F.ko && !BT.cine;
  F.heatShow = lerp(F.heatShow, F.heat, 0.2);
  // damage taken since last frame → scar + heat
  if (F.hp < F.enHp - 0.01) {
    const d = F.enHp - F.hp;
    if (!F.enSelf) { F.scar = Math.min(F.maxHp * EN_CFG.scar.max, F.scar + d * EN_CFG.scar.k); F.enHurtT = 0; if (live) enHeat(F, d * H.taken); }
    F.enSelf = false;
  }
  if (!live) { F.enHp = F.hp; return; }
  F.enHurtT++; F.enIdle++;
  // regeneration up to the scar line
  if (F.enHurtT > G.wait && F.hp < enCap(F)) { const k = enLow(F) ? 2 : 1, h = Math.min(enCap(F) - F.hp, G.perF * k); F.hp += h; F.enStats.healed += h; if (F.T % 30 === 0 && !F.hidden) FX.p({ type: 'spark', x: F.x + rand(-20, 20), y: F.y - rand(40, 180), vx: 0, vy: -1, life: 20, size: 2.4, color: '#ffd08a', add: true }); }
  if (F.enIdle > H.decayWait) F.heat = Math.max(0, F.heat - H.decay);
  if (!F.hidden && F.T % (F.heat > 50 ? 3 : 6) === 0) { const s = F.handW('f'); FX.p({ type: 'ember', x: s[0] + rand(-6, 6), y: s[1] - 4, vx: rand(-0.4, 0.4), vy: -rand(1, 2), life: 16, size: 3, color: F.T % 2 ? ENR : ENY, add: true }); }
  // the burn he put on the foe
  if (O.enBurnT > 0) { O.enBurnT--; if (O.enBurnT % EN_CFG.burn.every === 0 && !O.ko) { O.hp = Math.max(1, O.hp - EN_CFG.burn.dmg); F.stats.dmg += EN_CFG.burn.dmg; } if (O.enBurnT % 4 === 0 && !O.hidden) enFlame(O.x + rand(-20, 20), O.y - rand(30, 170), 1, 1, 0.8); }
  F.enHp = F.hp;
};
function enSelfHit(F, amt) {   // self-damage (never lethal); under 25 % HP it costs nothing and gives no heat
  if (enLow(F)) return false;
  F.enSelf = true; F.hp = Math.max(1, F.hp - amt); F.enStats.self += amt; enFlame(F.x, F.y - 120, 8, 2, 1.2); return true;
}
ENJI.introFx = F => { enFlame(F.x, F.y - 120, 20, 3, 1.4); Sound.play('fire'); };
// ---------------------------------- moves ----------------------------------
ENJI.moves = Object.assign(baseNormals({ dmg: 1.04, spd: 1, rng: 0.95 }), {
  sp1: {
    name: 'FIRE PUNCH', jp: '炎拳', desc: 'His signature: a straight burning punch with a step forward. Big knockback, splats the foe against the wall.', special: 1, lvl: 4,
    poses: ['punch_w', 'punch'], st: 12, act: 4, rec: 20, cd: 90, dmg: 120, hs: 26, bs: 16, kb: 13, hb: { x: 10, y: -175, w: 96, h: 60 }, str: 3, shake: 8, sfx: 'fire',
    tick(F, f) { if (f <= 14) { F.vx = F.facing * (f < 10 ? 3 : 9); F.ctrlVel = true; } if (f === 12) { const h = F.handW('f'); enFlame(h[0], h[1], 10, 3, 1.2); } },
    onHit(A, D) { D.canSplat = true; const c = D.chestW(); enFlame(c[0], c[1], 14, 4, 1.3); },
  },
  sp1f: {
    name: 'EMBER RUSH', jp: '燼の連打', desc: 'Four burning punches while walking forward, the last one launches. Costs 3% HP, gives +20 HEAT. Under 25% HP: free, but no HEAT.', special: 1, lvl: 4,
    poses: ['rush1', 'rush2'], st: 10, act: 16, rec: 18, cd: 150, dmg: 32, hits: 4, interval: 4, hs: 18, bs: 10, kb: 1.5, hb: { x: 5, y: -175, w: 92, h: 70 }, str: 2, sfx: 'fire',
    final: { dmg: 46, launch: -11, kb: 3, hs: 30, str: 3 },
    poseFn(F, f) { return f <= 10 ? 'punch_w' : f <= 26 ? ((f >> 2) % 2 ? 'rush1' : 'rush2') : 'stance'; },
    onStart(F) { if (enSelfHit(F, EN_CFG.rush.cost)) enHeat(F, EN_CFG.rush.heat); },
    tick(F, f) { if (f > 10 && f <= 26) { F.vx = F.facing * 3.5; F.ctrlVel = true; if (f % 4 === 0) { const h = F.handW(f % 8 ? 'f' : 'b'); enFlame(h[0], h[1], 3, 2); } } },
  },
  counter: {
    name: 'BURN THROUGH', jp: '焼き通し', desc: 'He walks straight through a hit (1 hit of armor, he takes the damage) and answers with a heavy burning hook.', special: 1, lvl: 4,
    poses: ['hammer_w', 'punch'], st: 16, act: 5, rec: 24, cd: 200, dmg: 110, hs: 28, bs: 16, kb: 9, hb: { x: 8, y: -180, w: 92, h: 70 }, str: 3, armor: [1, 21], armorHits: 1, shake: 7, sfx: 'fire',
    tick(F, f) { if (f <= 16) { F.vx = F.facing * 2.5; F.ctrlVel = true; } if (f % 4 === 0 && f < 18) enFlame(F.x, F.y - 120, 2, 2, 1.1); },
  },
  sp2: {
    name: 'PILLAR LEAP', jp: '火柱跳び', desc: 'He blasts himself into the air on a pillar of fire and lands as a burning stomp (overhead). His tool against zoners.', special: 1, lvl: 4,
    poses: ['leap', 'stomp'], st: 26, act: 6, rec: 24, cd: 160, dmg: 120, type: 'overhead', hs: 26, bs: 16, kb: 6, hb: { x: -50, y: -140, w: 150, h: 140 }, str: 3, shake: 9, sfx: 'fire',
    poseFn(F, f) { return f <= 22 ? 'leap' : f <= 40 ? 'stomp' : 'stance'; },
    tick(F, f, O) {
      if (f === 1) { F.enX0 = F.x; F.enTx = clamp(F.x + F.facing * clamp(Math.abs(O.x - F.x) - 30, 140, 320), 55, STAGE_W - 55); enFlame(F.x, GROUND - 10, 18, 3, 1.4); FX.shakeIt(4); }
      if (f <= 26) { const k = f / 26; F.x = lerp(F.enX0, F.enTx, k); F.y = GROUND - Math.sin(k * Math.PI) * 220; F.vx = 0; F.ctrlVel = true; if (f % 2) enFlame(F.x, F.y - 20, 2, 1); }
      if (f === 26) { F.y = GROUND; FX.dust(F.x, GROUND, 14); FX.ring(F.x, GROUND - 6, ENR, 10, 130, 16, 5, 0.25); enFlame(F.x, GROUND - 10, 16, 4, 1.4); }
      if (f > 26) F.y = GROUND;
    },
  },
  sp2f: {
    name: 'IGNITION GRAB', jp: '点火掴み', desc: 'Command grab: he grabs the foe and sets them on fire. Unblockable. The foe BURNS for 6 s (small damage over time).', special: 1, lvl: 4,
    poses: ['grab', 'grab'], st: 7, act: 4, rec: 30, cd: 240, dmg: 1, type: 'unblock', grab: 1, hb: { x: 0, y: -175, w: 80, h: 170 }, str: 3, sfx: 'grab',
    tick(F, f) { if (f >= 2 && f <= 9) { F.vx = F.facing * 6; F.ctrlVel = true; } },
    onHit(F, D) { BT.startCine(F, D, CINE.enjiGrab, { zoom: 1.4 }); return true; },
  },
  sp2d: {
    name: 'REGROWTH', jp: '再生', desc: 'He kneels and lets the fire rebuild him: x6 regeneration for 1.5 s (up to the SCAR line). Very vulnerable — any hit stops it.', special: 1, lvl: 4,
    poses: ['kneel', 'kneel'], st: 10, act: 1, rec: 92, cd: 420, sfx: 'fire',
    poseFn(F, f) { return f < 98 ? 'kneel' : 'stance'; },
    tick(F, f) {
      if (f > 10 && f <= 100) { const h = Math.min(enCap(F) - F.hp, EN_CFG.growth.heal / 90); if (h > 0) { F.hp += h; F.enStats.healed += h; F.enHp = F.hp; } if (f % 3 === 0) enFlame(F.x + rand(-26, 26), F.y - rand(20, 150), 2, 1, 1.2); }
      if (f === 11) FX.wtext(F.x, F.y - 220, 'REGROWTH', { size: 18, color: ENY, stroke: ENR, life: 26 });
    },
  },
  ult: {
    name: 'ETERNAL PYRE', jp: '永劫の火葬', desc: 'Ultimate. He stands in a giant flame and walks through three hits as his skin burns away and grows back, wraps the foe in the fire and ends it with a final Fire Punch that sends a pillar of flame into the sky. Costs him 5% HP. Damage once at the end.', ult: 1, lvl: 6, cost: 100,
    poses: ['roar', 'punch'], st: 8, act: 8, rec: 34, dmg: 0.01, hs: 40, bs: 20, kb: 1, hb: { x: 0, y: -220, w: 170, h: 220 }, invuln: [0, 14], str: 3, vx: 6, sfx: 'fire',
    onHit(F, D) { D.hp = Math.min(D.maxHp, D.hp + (D.lastDmg || 0)); D.comboDmg -= D.lastDmg || 0; BT.startCine(F, D, CINE.enji, { zoom: 1.3 }); return true; },
  },
});
(() => {
  const M = ENJI.moves;
  Object.assign(M.L, { name: 'Burning Jab', poses: ['punch_w', 'punch'], sw: { cx: 0, cy: -150, r: 56, a0: -0.3, a1: 0.3, color: ENR } });
  Object.assign(M.M, { name: 'Hook', poses: ['punch_w', 'punch'], hb: { x: 10, y: -170, w: 84, h: 50 }, sw: { cx: 0, cy: -150, r: 74, a0: -1.0, a1: 0.5, color: ENR } });
  Object.assign(M.H, { name: 'Hammer Fist', poses: ['hammer_w', 'hammer'], hb: { x: 10, y: -170, w: 92, h: 150 }, sw: { cx: -6, cy: -150, r: 96, a0: -2.0, a1: 0.3, color: ENY } });
  Object.assign(M.cL, { name: 'Low Fist' });
  Object.assign(M.cM, { name: 'Rising Hook', type: 'mid', poses: ['upper_w', 'upper'], hb: { x: 5, y: -200, w: 70, h: 150 } });
  Object.assign(M.cH, { name: 'Ash Sweep' });
  Object.assign(M.jH, { name: 'Flame Knee' });
  Object.assign(M.LH, { name: 'Pyre Uppercut', poses: ['upper_w', 'upper'] });
  Object.assign(M.FF, { name: 'Burning Charge', poses: ['dash', 'punch'] });
})();
ENJI.moves.sp1.__ai = { reach: 200, kind: 'melee', anti: false, st: 12, low: false, over: false };
ENJI.moves.sp1f.__ai = { reach: 220, kind: 'melee', anti: false, st: 10, low: false, over: false };
ENJI.moves.counter.__ai = { reach: 180, kind: 'melee', anti: false, st: 16, low: false, over: false };
ENJI.moves.sp2.__ai = { reach: 420, kind: 'melee', anti: false, st: 26, low: false, over: true };
ENJI.moves.sp2d.__ai = { reach: 900, kind: 'buff', anti: false, st: 10, low: false, over: false };
ENJI.moves.sp2d.cpuOk = F => Math.abs(F.opp.x - F.x) > 500 && F.hp < enCap(F) - 50;
ENJI.moves.sp2.cpuOk = F => Math.abs(F.opp.x - F.x) > 250;
ENJI.combos = [
  { name: 'Hammer Fist', notation: 'L → M → H', seq: ['L', 'M', 'H'] },
  { name: 'Fire Punch', notation: 'L → M → H → SP1 (Fire Punch)', seq: ['L', 'M', 'H', 'sp1'] },
  { name: 'Ember Rush', notation: 'L → M → H → ↓→SP1 (Ember Rush)', seq: ['L', 'M', 'H', 'sp1f'] },
  { name: 'Eternal Pyre', notation: 'L → M → SP1+SP2 (Ultimate)', seq: ['L', 'M', 'ult'], meter: 1 },
];
ENJI.applyTrial = (A, tr) => { if (tr && tr.meter) A.meter = 100; };
ENJI.drawHand = (g, F, side, t) => {
  const hot = F.heat >= EN_CFG.heat.armor, low = enLow(F);
  xpPanel(g, F, side, t, {
    col: hot ? ENY : ENR, col2: '#ffffff', icon: '', flash: hot,
    title: low ? 'BURNING WILL · I WON\'T DIE' : hot ? 'BURNING WILL · BURNING!' : 'BURNING WILL',
    sub: `熱 · +${Math.round(EN_CFG.heat.dmg * F.heat)}% dmg${hot ? ' · H armor' : ''} · scar −${Math.round(F.scar)} HP`,
    k: F.heatShow / EN_CFG.heat.max, label: `HEAT ${Math.floor(F.heat)}`, marks: [EN_CFG.heat.armor / 100],
    badges: [['sp1', 'S1|FIRE PUNCH'], ['sp1f', '↓→S1|RUSH −3%'], ['counter', '↓←S1|BURN THRU'], ['sp2', 'S2|LEAP'], ['sp2f', '↓→S2|IGNITE'], ['sp2d', '↓↓S2|REGROW']],
  });
  const pw = 330, x0 = side > 0 ? 40 : W - 40 - pw, ix = side > 0 ? x0 + 33 : x0 + pw - 33, iy = 560 + 40;
  enTongue(g, ix, iy, 1.3 + F.heat / 100, t * 0.3, 1);
};
// scar line on his own health bar is shown as text in the panel (keeps the HUD untouched)
ENJI.howTo = {
  title: 'ENJI',
  draw(g) {
    xpHowTo(g, 'ENJI — THE UNDYING FLAME', ENR, [
      ['BURNING WILL', 'HEAT (dealing/taking hits, self-damage) = up to +25% damage; 70+ = armor on H. Regenerates when not hit, but only up to the SCAR (30% of every hit is lost for good, max 25%).'],
      ['SP1', 'Fire Punch — straight burning punch, big knockback, wall splat.'],
      ['↓→ SP1', 'Ember Rush — 4 punches walking forward, launches. Costs 3% HP, +20 HEAT.'],
      ['↓← SP1', 'Burn Through — walks through one hit (armor) and hooks back.'],
      ['SP2', 'Pillar Leap — fire-jump forward, lands as an overhead stomp.'],
      ['↓→ SP2', 'Ignition Grab — command grab, the foe burns for 6 s.'],
      ['↓↓ SP2', 'Regrowth — kneel and heal fast (up to the scar). Any hit stops it.'],
    ], 'Under 25% HP: I WON\'T DIE — regeneration x2, Ember Rush costs nothing. Ultimate (SP1+SP2): ETERNAL PYRE.');
  },
};
CHARS.push(ENJI);
finalizeMoves(ENJI);
