// ============================ HIBI — THE PAPER BOY ============================
// Original form-changing fighter (#31). A boy cut out of paper, with marker lines for a face, who grows up during the fight.
// Look (original): a flat paper doll with creases and fold lines, a drawn-on face, notebook lines, tape. Four FORMS:
// CHILD (small, cap + orange tee) · TEEN (grey hoodie, hair over one eye) · ADULT (white shirt + tie, tired eyes) ·
// BROKEN (torn edges, tape over the head, scribbled eye). Forms change size (hurtbox), speed, damage, the normals'
// strength and EVERY special.
// Core loop (HB_CFG): DAYS 0-100 fill over time and from damage dealt / taken. At 100, ↓↓SP2 GROW UP moves to the next
// form (in BROKEN it instead PIECES HIM BACK TOGETHER into ADULT + a small heal). Under 30% HP he breaks automatically
// (once per round). ↓→SP2 MEMORY brings back the previous form for 5 s. Forms reset every round (also in tag / replays).
// Determinism: no gameplay randomness.
const HBP = '#f2ecdc', HBK = '#2a2622', HBR = '#d84a3a';
const HB_FORMS = ['CHILD', 'TEEN', 'ADULT', 'BROKEN'];
const HB_CFG = { max: 100, gain: 0.04, dealt: 0.05, taken: 0.08, memT: 300, broken: 0.3, heal: 0.06,
  size: [0.86, 0.95, 1.05, 1.0], dmg: [0.88, 1.0, 1.1, 1.18], haste: [0.15, 0.06, 0, 0.1], walk: [1.12, 1.04, 0.94, 0.9] };
function hbForm(F) { return F.hbMemT > 0 ? F.hbMemForm : F.hbForm; }
function hbSetForm(F, n, why) {
  if (n === F.hbForm) return;
  F.hbPrev = F.hbForm; F.hbForm = n; F.hbMemT = 0; F.days = 0; F.hbFlash = 20;
  F.hbStats.forms++;
  hbApply(F);
  FX.wtext(F.x, F.y - 250 * F.s, why || HB_FORMS[n], { size: 26, color: '#ffffff', stroke: HBK, life: 50 });
  hbPaper(F.x, F.y - 110, 18, 5); Sound.play(n === 3 ? 'shear' : 'cardFlick'); FX.flashScreen('#fffaf0', 6, 0.3);
}
function hbApply(F) { F.s = F.ch.scale * HB_CFG.size[hbForm(F)]; }
function hbPaper(x, y, n, sp = 3) { for (let i = 0; i < n; i++) FX.p({ type: 'petal', x: x + rand(-24, 24), y: y + rand(-40, 40), vx: rand(-sp, sp), vy: rand(-sp, 0.6), life: rand(30, 60), size: rand(4, 7), color: i % 3 ? HBP : '#d8d0bc', rot: rand(0, TAU), add: false }); }
function hbFace(g, r, c, o) {
  const e = o.expr || 'normal', f = c.form || 0, ex = 0.5 * r, fx = 0.92 * r, ey = 0.22 * r;
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = HBK; g.fillStyle = HBK;
  // the fold crease across the paper face
  g.strokeStyle = 'rgba(120,100,70,0.35)'; g.lineWidth = 0.025 * r; g.beginPath(); g.moveTo(0.1 * r, -0.9 * r); g.lineTo(0.35 * r, 0.95 * r); g.stroke();
  g.strokeStyle = HBK;
  if (e === 'hurt' || e === 'ko') {
    g.lineWidth = 0.06 * r; g.beginPath();
    for (const [x, s] of [[ex, 0.13], [fx, 0.07]]) { g.moveTo(x - s * r, ey - 0.12 * r); g.lineTo(x + s * r, ey + 0.12 * r); g.moveTo(x + s * r, ey - 0.12 * r); g.lineTo(x - s * r, ey + 0.12 * r); }
    g.moveTo(0.45 * r, 0.62 * r); g.lineTo(0.6 * r, 0.56 * r); g.lineTo(0.75 * r, 0.62 * r); g.lineTo(0.9 * r, 0.56 * r); g.stroke();
    g.restore(); return;
  }
  const shout = e === 'shout' || e === 'grin';
  if (f === 0) {   // CHILD: big round marker eyes, wide smile
    g.beginPath(); g.ellipse(ex, ey, 0.1 * r, 0.14 * r, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(fx, ey, 0.05 * r, 0.12 * r, 0, 0, TAU); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(ex + 0.03 * r, ey - 0.05 * r, 0.035 * r, 0, TAU); g.fill();
    g.lineWidth = 0.05 * r; g.beginPath(); g.moveTo(0.42 * r, 0.52 * r); g.quadraticCurveTo(0.66 * r, (shout ? 0.82 : 0.72) * r, 0.9 * r, 0.5 * r); g.stroke();
    g.fillStyle = 'rgba(240,120,110,0.45)'; g.beginPath(); g.ellipse(0.3 * r, 0.5 * r, 0.12 * r, 0.06 * r, 0, 0, TAU); g.fill();
  } else if (f === 1) {   // TEEN: flat half-lidded eyes, straight mouth
    g.lineWidth = 0.055 * r; g.beginPath(); g.moveTo(ex - 0.12 * r, ey - 0.02 * r); g.lineTo(ex + 0.12 * r, ey - 0.02 * r); g.moveTo(fx - 0.06 * r, ey - 0.02 * r); g.lineTo(fx + 0.06 * r, ey - 0.02 * r); g.stroke();
    g.beginPath(); g.arc(ex, ey + 0.02 * r, 0.06 * r, 0, Math.PI); g.fill(); g.beginPath(); g.arc(fx, ey + 0.02 * r, 0.04 * r, 0, Math.PI); g.fill();
    g.lineWidth = 0.045 * r; g.beginPath(); g.moveTo(0.55 * r, shout ? 0.6 * r : 0.62 * r); g.lineTo(0.85 * r, 0.6 * r); g.stroke();
  } else if (f === 2) {   // ADULT: tired eyes with bags, small flat mouth
    g.beginPath(); g.arc(ex, ey, 0.065 * r, 0, TAU); g.fill(); g.beginPath(); g.arc(fx, ey, 0.04 * r, 0, TAU); g.fill();
    g.lineWidth = 0.03 * r; g.beginPath(); g.moveTo(ex - 0.12 * r, ey + 0.13 * r); g.quadraticCurveTo(ex, ey + 0.19 * r, ex + 0.12 * r, ey + 0.13 * r); g.moveTo(fx - 0.06 * r, ey + 0.13 * r); g.lineTo(fx + 0.05 * r, ey + 0.13 * r); g.stroke();
    g.lineWidth = 0.05 * r; g.beginPath(); g.moveTo(ex - 0.14 * r, ey - 0.2 * r); g.lineTo(ex + 0.1 * r, ey - 0.16 * r); g.stroke();
    g.lineWidth = 0.04 * r; g.beginPath(); g.moveTo(0.58 * r, 0.62 * r); g.lineTo(0.8 * r, shout ? 0.66 * r : 0.62 * r); g.stroke();
  } else {   // BROKEN: one eye scribbled out, zig-zag mouth
    g.lineWidth = 0.03 * r; g.beginPath(); for (let i = 0; i < 9; i++) { const a = i * 2.4; g.lineTo(ex + Math.cos(a) * 0.14 * r, ey + Math.sin(a) * 0.15 * r); } g.stroke();
    g.beginPath(); g.arc(fx, ey, 0.045 * r, 0, TAU); g.fill();
    g.lineWidth = 0.04 * r; g.beginPath(); g.moveTo(0.45 * r, 0.6 * r); g.lineTo(0.55 * r, 0.54 * r); g.lineTo(0.65 * r, 0.62 * r); g.lineTo(0.75 * r, 0.54 * r); g.lineTo(0.88 * r, 0.6 * r); g.stroke();
  }
  g.restore();
}
const HIBI = {
  id: 'hibi', name: 'HIBI', jp: 'ヒビ', title: 'The Paper Boy', titleJp: '紙の少年',
  style: 'FORM CHANGER', desc: 'A paper boy who grows up mid-fight: CHILD, TEEN, ADULT — and BROKEN. Each form changes his size, speed and specials. Memory brings an old self back.',
  stats: { power: 3, speed: 4, range: 3, defense: 3 },
  scale: 1.0, health: 1000, walk: 4.4, backWalk: 4.0, jumpV: -16.5, jumpX: 4.8, dashV: 14, backdashV: 11, backdashInv: 8, juggleMax: 6,
  voicePitch: 1.15, voiceRate: 1.0,
  colors: {
    skin: HBP, hair: '#3a3430', hair2: '#2a2420', top: '#f0a040', leg: '#4a6ab0', boot: '#e8e4d8', foot: '#e8e4d8', uarm: HBP, farm: HBP, hand: HBP, cuff: '#f0a040',
    belt: null, eye: HBK, eye2: HBK, accent: '#ffb860', brow: HBK, warm: '#4a6ab0', sole: '#8a8478', pad: '#8a8478', cap: HBR, tie: '#a03030', tape: 'rgba(230,220,170,0.85)', form: 0, sz: 0.86, male: 1,
  },
  afterColors: [HBP, '#d8d0bc', '#ffffff'],
  stance: { t: 0.1, hd: -0.04, fa1: 0.7, fa2: 2.0, ba1: 0.3, ba2: 1.7, fl1: 0.42, fl2: 0.1, bl1: -0.32, bl2: -0.12 },
  poses: {
    slump: { t: 0.35, hd: 0.35, fa1: 0.15, fa2: 0.3, ba1: -0.1, ba2: 0.15, fl1: 0.35, fl2: 0.25, bl1: -0.3, bl2: -0.05, hipH: 80 },
    throw_w: { t: -0.15, hd: 0.05, fa1: -0.6, fa2: 1.8, ba1: 1.3, ba2: 1.6, fl1: 0.3, fl2: 0.05, bl1: -0.5, bl2: -0.2 },
    throw: { t: 0.35, hd: -0.1, fa1: 1.7, fa2: 1.55, ba1: -0.4, ba2: 0.5, fl1: 0.8, fl2: 0.05, bl1: -0.6, bl2: -0.3 },
    rush: { t: 0.6, hd: -0.15, fa1: 1.5, fa2: 1.2, ba1: 1.1, ba2: 1.4, fl1: 1.0, fl2: 0.3, bl1: -0.7, bl2: -0.9, hipH: 74 },
    swing_w: { t: -0.3, hd: 0.1, fa1: -1.2, fa2: -0.6, ba1: -0.9, ba2: -0.3, fl1: 0.5, fl2: 0.05, bl1: -0.5, bl2: -0.2 },
    swing: { t: 0.5, hd: -0.15, fa1: 1.6, fa2: 1.4, ba1: 1.3, ba2: 1.3, fl1: 0.9, fl2: 0.05, bl1: -0.6, bl2: -0.35 },
    tear: { t: 0.4, hd: -0.2, fa1: 1.4, fa2: 0.9, ba1: 2.2, ba2: 2.6, fl1: 0.8, fl2: 0.2, bl1: -0.6, bl2: -0.3 },
    hop: { ground: 0, hipH: 110, t: -0.1, hd: -0.2, fa1: 2.7, fa2: 2.9, ba1: 2.4, ba2: 2.8, fl1: 1.2, fl2: 1.3, bl1: 0.4, bl2: 1.4 },
    upper_w: { t: 0.45, hd: -0.2, fa1: 0.4, fa2: 0.6, ba1: 0.5, ba2: 0.4, fl1: 0.9, fl2: -0.3, bl1: -0.4, bl2: -0.6, hipH: 66 },
    upper: { t: -0.2, hd: 0.25, fa1: 2.9, fa2: 2.7, ba1: 0.4, ba2: 1.2, fl1: 0.3, fl2: 0.05, bl1: -0.3, bl2: -0.1 },
    guard: { t: 0.0, hd: 0.08, fa1: 2.2, fa2: 2.8, ba1: 2.0, ba2: 2.7, fl1: 0.42, fl2: 0.0, bl1: -0.42, bl2: -0.2 },
    remember: { t: 0.15, hd: 0.3, fa1: 0.9, fa2: 2.6, ba1: 0.8, ba2: 2.6, fl1: 0.35, fl2: 0.05, bl1: -0.3, bl2: -0.1 },
    grow: { t: -0.25, hd: -0.3, fa1: 2.8, fa2: 2.6, ba1: -1.3, ba2: -0.9, fl1: 0.3, fl2: 0.0, bl1: -0.35, bl2: -0.1 },
    defeat: { ground: 0, hipH: 18, t: -0.3, hd: 0.36, fa1: 0.95, fa2: 1.85, ba1: -0.75, ba2: -0.55, fl1: 1.45, fl2: 1.3, bl1: 1.15, bl2: 2.4 },
    intro: { t: 0.15, hd: 0.3, fa1: 0.9, fa2: 2.6, ba1: 0.8, ba2: 2.6, fl1: 0.35, fl2: 0.05, bl1: -0.3, bl2: -0.1 },
    victory: { t: -0.25, hd: -0.3, fa1: 2.8, fa2: 2.6, ba1: -1.3, ba2: -0.9, fl1: 0.3, fl2: 0.0, bl1: -0.35, bl2: -0.1 },
  },
  intro: '...Is it my turn already?',
  wins: ['I grew up a little.', 'Paper tears. It doesn\'t mean it\'s over.', 'I\'ll speak for myself now.'],
  hairBack(g, r, c, R) {
    const f = c.form;
    if (f === 1 && !R.mono) polyR(g, r, [[-0.9, 0.3], [-1.45, 0.4], [-1.55, 1.05], [-0.8, 1.2], [-0.4, 0.8]], c.top, R);   // the hood hanging behind the neck
    polyR(g, r, f === 1 ? [[0.3, -0.95], [-0.5, -1.12], [-1.15, -0.7], [-1.3, 0.05], [-1.0, 0.55], [-0.4, 0.3]] : [[0.3, -0.95], [-0.5, -1.08], [-1.1, -0.68], [-1.18, 0.0], [-0.85, 0.3], [-0.3, 0.2]], c.hair2, R);
  },
  hairFront(g, r, c, R) {
    const f = c.form;
    skullHair(g, r, c, R);
    if (f === 0) {   // CHILD: round bowl cut + little red cap
      polyR(g, r, [[-0.75, -0.9], [0.1, -1.08], [0.82, -0.86], [1.08, -0.5], [0.9, -0.34], [0.5, -0.4], [0.1, -0.36], [-0.4, -0.5]], c.hair, R);
      polyR(g, r, [[-1.05, -0.62], [-0.85, -1.08], [-0.1, -1.28], [0.7, -1.08], [1.0, -0.72], [1.5, -0.66], [1.48, -0.52], [0.9, -0.55], [-0.2, -0.7]], c.cap, R);
    } else if (f === 1) {   // TEEN: long messy fringe over one eye
      polyR(g, r, [[-0.7, -0.95], [0.1, -1.12], [0.9, -0.9], [1.15, -0.4], [1.08, 0.08], [0.86, -0.12], [0.72, 0.18], [0.56, -0.2], [0.3, -0.1], [0.1, -0.44], [-0.4, -0.5]], c.hair, R);
    } else if (f === 2) {   // ADULT: neat side part
      polyR(g, r, [[-0.75, -0.95], [0.15, -1.1], [0.88, -0.86], [1.06, -0.5], [0.92, -0.44], [0.6, -0.66], [0.2, -0.58], [-0.4, -0.52]], c.hair, R);
      if (!R.mono) { g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 0.04 * r; g.beginPath(); g.moveTo(0.1 * r, -1.08 * r); g.lineTo(0.3 * r, -0.62 * r); g.stroke(); }
    } else {   // BROKEN: torn hair with a missing chunk + tape across the head
      polyR(g, r, [[-0.75, -0.95], [-0.2, -1.1], [0.1, -0.78], [0.35, -1.06], [0.9, -0.88], [1.1, -0.4], [0.86, -0.3], [0.6, -0.5], [0.3, -0.3], [-0.1, -0.5]], c.hair, R);
    }
    if (R.mono) return;
    if (f === 3) { g.save(); g.rotate(-0.5); g.fillStyle = c.tape; g.fillRect(-0.3 * r, -0.6 * r, 1.4 * r, 0.26 * r); g.strokeStyle = 'rgba(150,140,100,0.6)'; g.lineWidth = 1; g.strokeRect(-0.3 * r, -0.6 * r, 1.4 * r, 0.26 * r); g.restore(); }
    shine(g, r, [[-0.2, -0.9], [0.3, -0.95]], R);
  },
  neckWear(g, sk, p, c, R) {
    if (c.form !== 2) return;
    const n = sk.neck;   // ADULT: collar + tie
    poly(g, [[n[0] - 8, n[1] - 2], [n[0], n[1] + 6], [n[0] + 8, n[1] - 2]], R.mono || '#ffffff', R, 1.4);
    poly(g, [[n[0] - 2.5, n[1] + 3], [n[0] + 2.5, n[1] + 3], [n[0] + 4, n[1] + 22], [n[0], n[1] + 27], [n[0] - 4, n[1] + 22]], R.mono || c.tie, R, 1.4);
  },
  torsoDetail(g, L, bw, c, R) {
    const f = c.form;
    g.strokeStyle = 'rgba(90,120,170,0.18)'; g.lineWidth = 1; for (let y = -L; y < 4; y += 7) { g.beginPath(); g.moveTo(-20 * bw, y); g.lineTo(20 * bw, y); g.stroke(); }   // notebook lines
    g.strokeStyle = 'rgba(110,90,60,0.35)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-16 * bw, -L); g.lineTo(14 * bw, 4); g.stroke();   // fold crease
    if (f === 0) { g.fillStyle = '#ffffff'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 3 : 7; g.lineTo(3 * bw + Math.cos(a) * rr, -L * 0.55 + Math.sin(a) * rr); } g.closePath(); g.fill(); }   // star on the tee
    if (f === 1) { g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-10 * bw, -L * 0.3); g.lineTo(10 * bw, -L * 0.3); g.lineTo(12 * bw, -6); g.lineTo(-12 * bw, -6); g.closePath(); g.stroke(); }   // hoodie pocket
    if (f === 3) {
      g.fillStyle = '#1a1814'; g.beginPath(); g.moveTo(-20 * bw, -L * 0.4); for (let i = 0; i < 6; i++) g.lineTo(-20 * bw + 6 + i * 4, -L * 0.4 + (i % 2 ? 7 : -3)); g.lineTo(-20 * bw, -L * 0.1); g.closePath(); g.fill();   // torn hole
      g.fillStyle = c.tape; g.save(); g.rotate(0.6); g.fillRect(-6, -L * 0.8, 22, 7); g.restore();
    }
  },
  drawSkirt(g, sk, p, c, R) {
    if (c.form === 0) chibiShorts(g, sk, c, R, c.leg, 0.45, 3);
  },
};
makeChibi(HIBI, { build: { arm: 1.0, leg: 1.0, torso: 1.04 }, colors: {} });
HIBI.faceFn = hbFace;
const HB_RAW = Object.create(HIBI); HB_RAW.drawCustom = null;
HIBI.drawCustom = (g, ch, p, x, y, facing, o) => {   // forms have different sizes: the palette carries the size
  const c = o.pal || ch.colors;
  drawFigure(g, HB_RAW, p, x, y, facing, { ...o, scale: (o.scale || 1) * (c.sz || 1) });
};
const HB_LOOK = [
  { top: '#f0a040', cuff: '#f0a040', leg: '#4a6ab0', uarm: '#f0a040', farm: HBP, boot: '#e8e4d8', foot: '#e8e4d8' },
  { top: '#5a6a7a', cuff: '#4a5868', leg: '#2a3040', uarm: '#5a6a7a', farm: '#5a6a7a', boot: '#e8e8f0', foot: '#e8e8f0', warm: '#5a6a7a' },
  { top: '#f0ece0', cuff: '#f0ece0', leg: '#3a3a48', uarm: '#f0ece0', farm: '#f0ece0', boot: '#2a2420', foot: '#2a2420', warm: '#4a3a30' },
  { top: '#8a8478', cuff: '#6a6458', leg: '#3a3630', uarm: '#8a8478', farm: '#6a6458', boot: '#4a4440', foot: '#4a4440', warm: '#6a6458', skin: '#e2dac6', hand: '#e2dac6' },
];
const HB_PAL = {};
HIBI.palette = F => {
  const arc = F.variant === 5 && typeof cosPal === 'function' ? cosPal(HIBI) : null, f = hbForm(F);
  const key = (arc ? 'a' : '') + f;
  return HB_PAL[key] || (HB_PAL[key] = { ...(arc || HIBI.colors), ...(arc ? {} : HB_LOOK[f]), form: f, sz: HB_CFG.size[f] });
};
HIBI.initFighter = F => {
  F.hbOn = true; F.hbForm = 0; F.hbPrev = null; F.hbMemT = 0; F.hbMemForm = 0; F.days = 0; F.daysShow = 0; F.hbFlash = 0; F.hbBroke = false;
  F.hbStats = { forms: 0, memories: 0, broke: 0, mended: 0 };
  hbApply(F);
};
HIBI.dmgBonus = F => HB_CFG.dmg[hbForm(F)];
HIBI.walkMul = F => HB_CFG.walk[hbForm(F)];
HIBI.onDealDamage = (A, D, dmg) => { if (!A.hbOn || (BT && BT.cine)) return; A.days = Math.min(HB_CFG.max, A.days + dmg * HB_CFG.dealt); };
HIBI.statePose = F => {
  if (F.state === 'defeat') return F.sf < 26 ? ['hit', 0.2] : ['defeat', 0.07];
  if (F.state === 'victory' && !F.cos) return ['grow', 0.12];
  if (F.state === 'intro' && !F.cos) return [F.sf < 50 ? 'remember' : 'stance', 0.1];
  if (F.state === 'idle' && hbForm(F) === 3 && !F.cos) return ['slump', 0.15];
  return null;
};
HIBI.tick = F => {
  const O = F.opp; if (!O) return;
  if (F.hbFlash > 0) F.hbFlash--;
  F.daysShow = lerp(F.daysShow, F.days, 0.2);
  // damage taken → DAYS
  if (F.hbHp == null) F.hbHp = F.hp;
  if (F.hp < F.hbHp && !(BT && BT.cine)) F.days = Math.min(HB_CFG.max, F.days + (F.hbHp - F.hp) * HB_CFG.taken);
  F.hbHp = F.hp;
  if (BT && BT.phase === 'fight' && !BT.cine) {
    F.days = Math.min(HB_CFG.max, F.days + HB_CFG.gain);
    if (F.hbMemT > 0) { F.hbMemT--; if (F.hbMemT === 0) { hbApply(F); hbPaper(F.x, F.y - 110, 8, 2); FX.wtext(F.x, F.y - 220, '...back to now', { size: 14, color: '#d8d0bc', stroke: HBK, life: 24 }); } }
    // under 30% HP he breaks (once per round)
    if (!F.hbBroke && F.hbForm !== 3 && F.hp > 0 && F.hp < F.maxHp * HB_CFG.broken && F.state !== 'attack') { F.hbBroke = true; F.hbStats.broke++; hbSetForm(F, 3, 'BROKEN'); }
    xpHaste(F, HB_CFG.haste[hbForm(F)]);
  }
};
HIBI.introFx = F => { hbPaper(F.x, F.y - 140, 12, 2); Sound.play('cardFlick'); };
// ------------------------------- projectiles -------------------------------
function hbPlaneDraw(g, x, y, ang, s, col) {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
  g.fillStyle = col; g.strokeStyle = HBK; g.lineWidth = 1.6; g.beginPath(); g.moveTo(18, 0); g.lineTo(-14, -9); g.lineTo(-8, 0); g.lineTo(-14, 9); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.moveTo(18, 0); g.lineTo(-8, 0); g.stroke();
  g.restore();
}
EXTRA_PROJ.hbPlane = {
  update(p) {
    if (p.wob) { p.vy = Math.sin(p.t * 0.12) * p.wob; }
    if (p.t % 4 === 0) FX.p({ type: 'spark', x: p.x, y: p.y, vx: -p.vx * 0.05, vy: 0, life: 10, size: 1.6, color: '#ffffff', add: true });
  },
  draw(g, p) { hbPlaneDraw(g, p.x, p.y, Math.atan2(p.vy, p.vx), p.sc || 1.2, p.col || HBP); },
};
EXTRA_PROJ.hbBall = {   // BROKEN: a crumpled paper ball that bounces low along the floor
  update(p) { if (p.y > GROUND - 14) { p.y = GROUND - 14; p.vy = -Math.abs(p.vy) * 0.6 - 2; } },
  draw(g, p) {
    g.save(); g.translate(p.x, p.y); g.rotate(p.t * 0.3);
    g.fillStyle = '#d8d0bc'; g.strokeStyle = HBK; g.lineWidth = 1.8; g.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, rr = i % 2 ? 11 : 15; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-8, -4); g.lineTo(3, 2); g.lineTo(-2, 8); g.moveTo(4, -9); g.lineTo(6, 0); g.stroke();
    g.restore();
  },
};
// ---------------------------------- moves ----------------------------------
// each special forwards to its form variant (own move objects, so two Hibis never share mutable state)
const hbFwd = base => F => { const f = hbForm(F); if (f) F.startMove(base + f, true); };
HIBI.moves = Object.assign(baseNormals({ dmg: 0.98, spd: 0, rng: 1.0 }), {
  sp1: {
    name: 'PAPER PLANE', jp: '紙飛行機', desc: 'Throws paper. CHILD: a slow wobbling plane. TEEN: one fast plane. ADULT: three planes in a spread. BROKEN: a crumpled ball that bounces low along the floor.', special: 1, lvl: 4,
    poses: ['throw_w', 'throw'], st: 12, act: 1, rec: 20, cd: 70, sfx: 'whoosh',
    spawn: { f: 12, fn(F) {
      const f = hbForm(F), h = F.handW('f'), x = h[0] + F.facing * 14, y = F.y - 130 * F.s, o = { owner: F, x, y, hits: 1, hs: 20, bs: 12, kb: 5, str: 2, clash: 1, color: HBP, life: 120 };
      if (f === 0) BT.spawn({ ...o, kind: 'hbPlane', vx: F.facing * 6, w: 40, h: 26, wob: 2.4, dmg: 52, sc: 1.3 });
      else if (f === 1) BT.spawn({ ...o, kind: 'hbPlane', vx: F.facing * 13, w: 40, h: 24, dmg: 60 });
      else if (f === 2) for (const vy of [-2.2, 0, 2.2]) BT.spawn({ ...o, kind: 'hbPlane', vx: F.facing * 10, vy, w: 34, h: 22, dmg: 32, str: 1, col: '#ffffff', sc: 1.0 });
      else BT.spawn({ ...o, kind: 'hbBall', y: F.y - 60, vx: F.facing * 8, vy: -2, grav: 0.5, w: 30, h: 30, dmg: 64, type: 'low' });
    } },
  },
  sp1f: {
    name: 'GROWING PAINS', jp: '成長痛', desc: 'A rushing attack that changes with the form. CHILD: a flurry of little crayon swipes. TEEN: a schoolbag swing. ADULT: a heavy briefcase blow (knockdown). BROKEN: two tearing strikes that patch him up a little.', special: 1, lvl: 4,
    poses: ['rush', 'swing'], st: 8, act: 12, rec: 16, cd: 100, dmg: 24, hits: 3, interval: 4, hs: 14, bs: 8, kb: 2, vx: 9, hb: { x: 0, y: -150, w: 90, h: 80 }, str: 1, sfx: 'swish',
    onStart: hbFwd('sp1f'),
  },
  counter: {
    name: 'FOLD', jp: '折り', desc: 'Guard stance (f3–20): the hit only folds the paper, then he snaps back with a strike. Stronger in BROKEN. Grabs beat it.', special: 1, lvl: 4,
    counter: 1, counterNoGrab: 1, poses: ['guard', 'guard'], st: 2, act: 18, rec: 22, cd: 140, sfx: 'block',
    onCounter(F, A, proj) { hbPaper(F.x, F.y - 110, 8, 3); Sound.play('cardFlick'); if (proj && Math.abs(A.x - F.x) > 230) return; F.startMove(hbForm(F) === 3 ? 'snapBackB' : 'snapBack', true); },
  },
  snapBack: { name: 'SNAP BACK', jp: '反り返し', followup: 1, lvl: 4.5, poses: ['swing_w', 'swing'], st: 3, act: 4, rec: 18, dmg: 86, hs: 28, bs: 12, kb: 7, kd: 1, hb: { x: 0, y: -180, w: 110, h: 120 }, str: 3, sfx: 'slap', shake: 6, onHit(A, D) { hbPaper(D.x, D.y - 110, 6, 3); } },
  sp2: {
    name: 'RISING PAGE', jp: '昇る頁', desc: 'Anti-air, invulnerable above him at the start. CHILD: a hopping headbutt. TEEN: an uppercut. ADULT: an umbrella upswing with long reach. BROKEN: paper spikes burst out of the floor in front of him.', special: 1, lvl: 4,
    poses: ['upper_w', 'hop'], st: 5, act: 6, rec: 24, cd: 130, dmg: 78, hs: 26, bs: 12, kb: 2, launch: -12, vy: -8, hb: { x: -5, y: -230, w: 80, h: 190 }, invuln: [1, 8], str: 3, sfx: 'jump',
    onStart: hbFwd('sp2'),
  },
  sp2f: {
    name: 'MEMORY', jp: '記憶', desc: 'He remembers who he was: the PREVIOUS form comes back for 5 seconds (size, speed and specials), then he returns to now. Needs a previous form.', special: 1, lvl: 4,
    poses: ['remember', 'remember'], st: 12, act: 1, rec: 10, cd: 480, sfx: 'chime',
    onStart(F) {
      if (F.hbPrev == null || F.hbMemT > 0) { FX.wtext(F.x, F.y - 220, F.hbPrev == null ? 'no memories yet' : '...', { size: 14, color: '#d8d0bc', stroke: HBK, life: 24 }); F.cd.sp2f = 30; return; }
      F.hbMemForm = F.hbPrev; F.hbMemT = HB_CFG.memT; F.hbStats.memories++; hbApply(F);
      FX.wtext(F.x, F.y - 240, 'MEMORY · ' + HB_FORMS[F.hbPrev], { size: 20, color: '#ffffff', stroke: HBK, life: 40 }); hbPaper(F.x, F.y - 110, 14, 3); FX.flashScreen('#fff4d8', 6, 0.3);
    },
  },
  sp2d: {
    name: 'GROW UP', jp: '成長', desc: 'With 100 DAYS: he grows into the next form (CHILD → TEEN → ADULT). In BROKEN it instead pieces him back together into ADULT and heals 6% HP. Cancels from normals on hit.', special: 1, lvl: 4,
    poses: ['grow', 'grow'], st: 10, act: 1, rec: 10, cd: 60, sfx: 'cardFlick',
    onStart(F) {
      if (F.days < HB_CFG.max) { FX.wtext(F.x, F.y - 220, `not yet · DAYS ${Math.floor(F.days)}`, { size: 14, color: '#d8d0bc', stroke: HBK, life: 24 }); return; }
      if (F.hbForm === 3) { F.hbStats.mended++; F.hp = Math.min(F.maxHp, F.hp + F.maxHp * HB_CFG.heal); hbSetForm(F, 2, 'PIECED TOGETHER'); }
      else hbSetForm(F, F.hbForm + 1);
    },
  },
  ult: {
    name: 'THE INNER VOICE', jp: '内なる声', desc: 'Ultimate. Everything turns into a grey photocopy. A huge smiling face with a paper crown — the voice in his head — looms over the foe and talks and talks, while sheets of paper cut them. Then Hibi tears the face in half.', ult: 1, lvl: 6, cost: 100,
    poses: ['throw_w', 'throw'], st: 6, act: 5, rec: 50, dmg: 0.01, hs: 40, bs: 20, kb: 1, hb: { x: 0, y: -220, w: 230, h: 220 }, invuln: [0, 10], str: 3, sfx: 'cardFlick',
    onHit(F, D) { D.hp = Math.min(D.maxHp, D.hp + (D.lastDmg || 0)); D.comboDmg -= D.lastDmg || 0; BT.startCine(F, D, CINE.hibi, { zoom: 1.3 }); return true; },
  },
});
(() => {
  const M = HIBI.moves, v = (base, o) => ({ ...base, followup: 1, special: 0, cd: 0, onStart: null, ...o });
  // GROWING PAINS
  M.sp1f1 = v(M.sp1f, { name: 'BAG SWING', poses: ['swing_w', 'swing'], st: 10, act: 5, hits: 1, interval: 0, dmg: 82, kb: 7, vx: 7, hb: { x: 5, y: -170, w: 110, h: 90 }, str: 2, sfx: 'whoosh' });
  M.sp1f2 = v(M.sp1f, { name: 'BRIEFCASE', poses: ['swing_w', 'swing'], st: 14, act: 5, hits: 1, interval: 0, dmg: 104, kb: 6, kd: 1, vx: 6, hb: { x: 5, y: -180, w: 115, h: 110 }, str: 3, shake: 7, sfx: 'panClang' });
  M.sp1f3 = v(M.sp1f, { name: 'TEAR', poses: ['rush', 'tear'], st: 8, act: 8, hits: 2, interval: 5, dmg: 44, kb: 4, vx: 10, hb: { x: 0, y: -170, w: 100, h: 100 }, str: 2, sfx: 'shear',
    onHit(A, D) { A.hp = Math.min(A.maxHp, A.hp + 8); A.hbHp = A.hp; hbPaper(D.x, D.y - 110, 5, 3); } });
  // RISING PAGE
  M.sp21 = v(M.sp2, { name: 'UPPERCUT', poses: ['upper_w', 'upper'], vy: 0, dmg: 88, launch: -13, hb: { x: 0, y: -240, w: 80, h: 200 }, sfx: 'whoosh' });
  M.sp22 = v(M.sp2, { name: 'UMBRELLA', poses: ['upper_w', 'upper'], vy: 0, st: 7, dmg: 92, launch: -11, hb: { x: 0, y: -280, w: 120, h: 250 }, sfx: 'whoosh' });
  M.sp23 = v(M.sp2, { name: 'PAPER SPIKES', poses: ['tear', 'tear'], vy: 0, st: 8, dmg: 98, launch: -12, hb: { x: 30, y: -200, w: 120, h: 200 }, invuln: [1, 6], sfx: 'shear',
    tick(F, f) { if (f === 8) for (let i = 0; i < 4; i++) FX.p({ type: 'slash', x: F.x + F.facing * (50 + i * 30), y: GROUND - 40, rot: -1.5 + i * 0.1, size: 120, life: 12, color: '#ffffff', add: true }); } });
  M.snapBackB = { ...M.snapBack, name: 'SNAP BACK · BROKEN', dmg: 118, shake: 9 };
  Object.assign(M.L, { name: 'Paper Jab' });
  Object.assign(M.M, { name: 'Fold Kick' });
  Object.assign(M.H, { name: 'Crumple Hook' });
  Object.assign(M.LH, { name: 'Rising Page', poses: ['upper_w', 'upper'] });
})();
addFollowup(HIBI, 'L', { btn: 'sp2', move: 'sp2d', any: true, cond: F => F.state === 'attack' && F.connected && F.days >= HB_CFG.max && F.input.motion('dd', 22) });
HIBI.moves.sp1.__ai = { reach: 900, kind: 'proj', anti: false, st: 12, low: false, over: false };
HIBI.moves.sp1f.__ai = { reach: 260, kind: 'melee', anti: false, st: 8, low: false, over: false };
HIBI.moves.counter.__ai = { reach: 160, kind: 'counter', anti: false, st: 2, low: false, over: false };
HIBI.moves.sp2.__ai = { reach: 150, kind: 'melee', anti: true, st: 5, low: false, over: false };
HIBI.moves.sp2f.__ai = { reach: 900, kind: 'buff', anti: false, st: 12, low: false, over: false };
HIBI.moves.sp2f.cpuOk = F => F.hbPrev != null && F.hbMemT === 0 && (F.hbForm === 3 || F.hbPrev === 2);
HIBI.moves.sp2d.__ai = { reach: 900, kind: 'buff', anti: false, st: 10, low: false, over: false };
HIBI.moves.sp2d.cpuOk = F => F.days >= HB_CFG.max && Math.abs(F.opp.x - F.x) > 300;
HIBI.combos = [
  { name: 'Crumple Hook', notation: 'L → M → H', seq: ['L', 'M', 'H'] },
  { name: 'Paper Plane', notation: 'L → M → H → SP1 (Paper Plane)', seq: ['L', 'M', 'H', 'sp1'] },
  { name: 'Rising Page', notation: 'L → M → H → SP2 (Rising Page)', seq: ['L', 'M', 'H', 'sp2'] },
  { name: 'The Inner Voice', notation: 'L → M → SP1+SP2 (Ultimate)', seq: ['L', 'M', 'ult'], meter: 1 },
];
HIBI.applyTrial = (A, tr) => { if (tr && tr.meter) A.meter = 100; };
HIBI.drawHand = (g, F, side, t) => {
  const f = hbForm(F), mem = F.hbMemT > 0, ready = F.days >= HB_CFG.max;
  xpPanel(g, F, side, t, {
    col: f === 3 ? '#b8b0a0' : '#ffb860', col2: '#ffffff', icon: '', flash: F.hbFlash > 0 || ready,
    title: 'DAYS · ' + HB_FORMS[f] + (mem ? ' (MEMORY)' : ''),
    sub: mem ? `memory ${Math.ceil(F.hbMemT / 60)} s` : ready ? (F.hbForm === 3 ? '↓↓S2: piece yourself together' : '↓↓S2: GROW UP') : 'time · hits dealt · hits taken',
    k: mem ? F.hbMemT / HB_CFG.memT : F.daysShow / HB_CFG.max, label: mem ? 'MEMORY' : ready ? 'READY' : `DAYS ${Math.floor(F.days)}`,
    pips: [F.hbForm + 1, 4, 'FORM'],
    badges: [['sp1', 'S1|PLANE'], ['sp1f', '↓→S1|PAINS'], ['counter', '↓←S1|FOLD'], ['sp2', 'S2|RISING'], ['sp2f', '↓→S2|MEMORY'], ['sp2d', '↓↓S2|GROW']],
  });
  const pw = 330, x0 = side > 0 ? 40 : W - 40 - pw, ix = side > 0 ? x0 + 33 : x0 + pw - 33, iy = 560 + 32;
  hbPlaneDraw(g, ix - 10, iy + 4, -0.3, 1.2, f === 3 ? '#d8d0bc' : HBP);
};
HIBI.howTo = {
  title: 'HIBI',
  draw(g) {
    xpHowTo(g, 'HIBI — THE PAPER BOY', '#ffb860', [
      ['FORMS', 'CHILD (small, fast) → TEEN → ADULT (big, strong) → BROKEN (under 30% HP, hardest hits). Every special changes with the form.'],
      ['DAYS', 'Fill over time and from hits dealt / taken. At 100: ↓↓SP2 GROW UP (in BROKEN: piece yourself together, +6% HP).'],
      ['SP1', 'Paper Plane — wobbly / fast / triple / crumpled ball (low).'],
      ['↓→ SP1', 'Growing Pains — crayon flurry / bag swing / briefcase / tearing strikes.'],
      ['↓← SP1', 'Fold — guard stance, snaps back on hit.'],
      ['SP2', 'Rising Page — invulnerable anti-air, different in every form.'],
      ['↓→ SP2', 'Memory — your previous form comes back for 5 s.'],
    ], 'Forms reset every round. Ultimate (SP1+SP2): THE INNER VOICE.');
  },
};
CHARS.push(HIBI);
finalizeMoves(HIBI);
