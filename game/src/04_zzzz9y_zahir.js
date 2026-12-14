// ============================ ZAHIR — THE DESERT SEER ============================
// Original technical counter / mix-up fighter (#32). A young desert warrior who sees a few seconds into the future.
// Look (original): messy dark hair, eyes that are blue from edge to edge, a dark weathered desert bodysuit with ribbing,
// tubes and straps, a dark hooded travel cloak, wrapped desert boots and a curved milk-white bone knife.
// Core loop (ZH_CFG): a READ = an enemy attack or projectile passes through him while his Foresight Step is invulnerable,
// a Commanding Voice that interrupts an attack, or a block while SEER'S PATH is active. A READ opens a 1.5 s window
// (Fang Strike hits twice and harder) and gives +1 VISION (perfect = +2, max 3). VISIONS add echo strikes to
// A THOUSAND FUTURES. During SEER'S PATH every evaded attack triggers an automatic FUTURE CUT. Deterministic.
const ZHB = '#4a9cff', ZHC = '#8fe0ff', ZHG = '#e2b25a', ZHK = '#0e1420';
const ZH_CFG = { max: 3, read: 90, readBonus: 1.35, perfect: 4, path: 360, autoDelay: 3 };
const ZH_STEPS = ['sp1'];
function zhSand(x, y, n, sp = 2.5) { for (let i = 0; i < n; i++) FX.p({ type: 'spark', x: x + rand(-24, 24), y: y + rand(-10, 10), vx: rand(-sp, sp), vy: -rand(0.5, sp * 1.4), life: rand(24, 46), size: rand(1.8, 3.2), color: i % 3 ? ZHG : '#f6d89a', add: false, grav: 0.08 }); }
function zhRipple(x, y, k = 1) { FX.ring(x, y, ZHB, 8, 90 * k, 16, 3, 0.45); FX.ring(x, y, ZHC, 4, 60 * k, 12, 2, 0.35); }
function zhSlash(D, ang, size = 160, col = ZHC) { const c = D.chestW(); FX.p({ type: 'slash', x: c[0], y: c[1], rot: ang, size, life: 12, color: col, add: true }); }
function zhKnife(g, x, y, a, R, len = 1) {   // curved bone knife: dark wrapped grip, small guard, milk-white curved blade
  g.save(); g.translate(x, y); g.rotate(a); g.scale(len, len);
  poly(g, [[-7, -2.6], [5, -2.6], [5, 2.6], [-7, 2.6]], R.mono || '#2a2018', R, 1.1);
  if (!R.mono) { g.strokeStyle = '#8a6a40'; g.lineWidth = 0.8; for (let i = -6; i < 5; i += 3) { g.beginPath(); g.moveTo(i, -2.6); g.lineTo(i + 2, 2.6); g.stroke(); } }
  poly(g, [[5, -4.2], [8, -4.2], [8, 4.2], [5, 4.2]], R.mono || '#6a5238', R, 1);
  g.beginPath(); g.moveTo(8, -2.6); g.quadraticCurveTo(22, -6.5, 36, -1.5); g.quadraticCurveTo(26, -1.4, 8, 2.6); g.closePath();
  g.fillStyle = R.mono || '#eee8d6'; g.fill(); g.lineWidth = 1.1; g.strokeStyle = OUTLINE; g.stroke();
  if (!R.mono) { g.strokeStyle = 'rgba(190,220,255,0.75)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(10, -1.6); g.quadraticCurveTo(22, -4.6, 33, -1.6); g.stroke(); }
  g.restore();
}
function zhEye(g, x, y, w, h, c, glow, far) {   // blue on blue: the white of the eye is blue too
  g.fillStyle = c.sclera || '#86b4ff'; g.beginPath(); g.ellipse(x, y, w, h, 0, 0, TAU); g.fill();
  const gr = g.createLinearGradient(0, y - h, 0, y + h); gr.addColorStop(0, '#0a1a5a'); gr.addColorStop(0.5, glow ? ZHC : c.eye); gr.addColorStop(1, '#bfe4ff');
  if (glow) { g.shadowColor = ZHC; g.shadowBlur = 12; }
  g.fillStyle = gr; g.beginPath(); g.ellipse(x + w * 0.06, y + h * 0.06, w * 0.84, h * 0.88, 0, 0, TAU); g.fill(); g.shadowBlur = 0;
  g.fillStyle = 'rgba(4,12,48,0.9)'; g.beginPath(); g.ellipse(x + w * 0.1, y + h * 0.02, w * 0.36, h * 0.4, 0, 0, TAU); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x - w * 0.3, y - h * 0.36, w * 0.3, h * 0.2, -0.3, 0, TAU); g.fill();
  g.beginPath(); g.arc(x + w * 0.4, y + h * 0.46, w * 0.14, 0, TAU); g.fill();
  g.strokeStyle = OUTLINE; g.lineCap = 'round'; g.lineWidth = Math.max(1.6, h * 0.24);
  g.beginPath(); g.moveTo(x - w * 1.12, y - h * 0.58); g.quadraticCurveTo(x, y - h * 1.22, x + w * 1.06, y - h * 0.66); g.stroke();
  if (!far) { g.lineWidth = Math.max(1, h * 0.1); g.beginPath(); g.moveTo(x - w * 0.9, y + h * 0.78); g.quadraticCurveTo(x, y + h * 1.0, x + w * 0.8, y + h * 0.8); g.stroke(); }   // heavy lower lid: calm, tired look
}
function zahirFace(g, r, c, o) {
  const e = o.expr || 'normal';
  if (e === 'hurt' || e === 'ko' || e === 'closed') { chibiFace(g, r, c, o); return; }
  const ex = 0.5 * r, ey = 0.25 * r, fx = 0.94 * r, glow = !!o.glow;
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  g.fillStyle = 'rgba(200,120,90,0.18)'; g.beginPath(); g.ellipse(0.34 * r, 0.56 * r, 0.14 * r, 0.06 * r, 0, 0, TAU); g.fill();   // sun-burnt cheek, no blush
  zhEye(g, fx, ey - 0.01 * r, 0.075 * r, 0.28 * r, c, glow, true);
  zhEye(g, ex, ey, 0.22 * r, 0.32 * r, c, glow, false);
  g.strokeStyle = c.brow || OUTLINE; g.lineWidth = 0.06 * r;
  g.beginPath(); g.moveTo(ex - 0.22 * r, ey - 0.44 * r); g.lineTo(ex + 0.24 * r, ey - 0.5 * r); g.stroke();   // straight, calm brow
  const mx = 0.72 * r, my = 0.72 * r; g.strokeStyle = OUTLINE; g.lineWidth = 0.045 * r;
  if (e === 'shout') { g.fillStyle = '#3a1418'; g.beginPath(); g.ellipse(mx, my, 0.08 * r, 0.09 * r, 0, 0, TAU); g.fill(); g.stroke(); }
  else { g.beginPath(); g.moveTo(mx - 0.06 * r, my); g.lineTo(mx + 0.06 * r, my - 0.005 * r); g.stroke(); }   // a flat, unreadable mouth
  g.restore();
}
function zhCloak(g, sk, c, R, o) {   // dark travel cloak behind the body, hem sways and is frayed
  const T = o.T || 0, sw = Math.sin(T * 0.055) * 4, sw2 = Math.sin(T * 0.055 + 1.2) * 6, n = sk.neck, h = sk.hip;
  const gnd = Math.max(sk.bf[1], sk.ff[1]) - 14;
  const pts = [[n[0] + 8, n[1] + 2], [n[0] - 20, n[1] + 6], [h[0] - 34 + sw2 * 0.5, h[1] - 4], [h[0] - 44 + sw2, gnd - 6], [h[0] - 34 + sw, gnd + 2], [h[0] - 26 + sw, gnd - 6], [h[0] - 16 + sw * 0.6, gnd + 4], [h[0] - 6 + sw * 0.4, gnd - 8], [h[0] + 4, h[1] + 6]];
  poly(g, pts, R.mono || c.cloak, R, 2.6);
  if (R.mono) return;
  g.strokeStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = 1.4;
  for (const k of [0.3, 0.55]) { g.beginPath(); g.moveTo(n[0] - 20 * k, n[1] + 10); g.quadraticCurveTo(h[0] - 40 * k + sw, h[1], h[0] - 40 * k + sw2 * k, gnd - 4); g.stroke(); }
  g.strokeStyle = c.sand; g.globalAlpha = 0.55; g.lineWidth = 1.4; g.beginPath(); g.moveTo(h[0] - 44 + sw2, gnd - 6); g.lineTo(h[0] - 34 + sw, gnd + 2); g.lineTo(h[0] - 26 + sw, gnd - 6); g.lineTo(h[0] - 16 + sw * 0.6, gnd + 4); g.lineTo(h[0] - 6 + sw * 0.4, gnd - 8); g.stroke(); g.globalAlpha = 1;   // sand-bleached hem
}
const ZAHIR = {
  id: 'zahir', name: 'ZAHIR', jp: 'ザヒール', title: 'The Desert Seer', titleJp: '砂の予見者',
  style: 'PRESCIENT COUNTER / MIX-UP', desc: 'A young desert warrior who sees a few seconds ahead. Dodge through attacks, read the foe, punish with a bone knife. Few ranged options. Hard to master.',
  stats: { power: 3, speed: 4, range: 2, defense: 3 },
  scale: 1.0, health: 1000, walk: 4.5, backWalk: 4.1, jumpV: -16.6, jumpX: 5.0, dashV: 15, backdashV: 12, backdashInv: 9, juggleMax: 6,
  voicePitch: 0.82, voiceRate: 0.86,
  colors: {
    skin: '#e8c4a4', hair: '#2a2220', hair2: '#1a1412', top: '#4e4a44', leg: '#423e38', boot: '#6a5640', foot: '#6a5640',
    uarm: '#4e4a44', farm: '#4e4a44', hand: '#3a3430', cuff: '#2e2a26', belt: '#5a4430', eye: '#2a6aff', eye2: '#0a1a5a', accent: ZHB, brow: '#2a2220',
    warm: '#423e38', sole: '#2a2420', pad: '#2a2420', cloak: '#3c3028', cloak2: '#5e4c3c', sand: ZHG, tube: '#7a766e', strap: '#6e5a40', sclera: '#86b4ff', male: 1,
  },
  afterColors: [ZHB, ZHC, '#2a5aff'],
  stance: { t: 0.18, hd: -0.02, fa1: 1.0, fa2: 1.9, ba1: 0.55, ba2: 1.7, fl1: 0.55, fl2: -0.1, bl1: -0.45, bl2: -0.35, hipH: 80 },
  poses: {
    walk: { wk: 0.75, t: 0.16, fa1: 1.0, fa2: 1.9, ba1: 0.55, ba2: 1.7 },
    dash: { t: 0.55, hd: -0.12, fa1: 0.5, fa2: 0.6, ba1: -0.4, ba2: 0.2, fl1: 0.95, fl2: 0.3, bl1: -0.65, bl2: -0.85, hipH: 72 },
    step: { t: -0.25, hd: 0.15, fa1: 0.6, fa2: 1.8, ba1: -0.5, ba2: 0.3, fl1: 0.15, fl2: 0.05, bl1: -0.8, bl2: -0.5, hipH: 78 },
    stab_w: { t: 0.2, hd: 0.0, fa1: 0.3, fa2: 2.5, ba1: 0.9, ba2: 1.8, fl1: 0.6, fl2: -0.15, bl1: -0.5, bl2: -0.4, hipH: 76 },
    stab: { t: 0.45, hd: -0.1, fa1: 1.55, fa2: 1.55, ba1: -0.3, ba2: 0.6, fl1: 1.0, fl2: 0.15, bl1: -0.7, bl2: -0.5, hipH: 72 },
    slash_w: { t: -0.1, hd: 0.08, fa1: 2.7, fa2: 3.2, ba1: 0.8, ba2: 1.6, fl1: 0.5, fl2: -0.05, bl1: -0.45, bl2: -0.3 },
    slash: { t: 0.5, hd: -0.12, fa1: 0.9, fa2: 0.5, ba1: 0.3, ba2: 0.9, fl1: 0.95, fl2: 0.05, bl1: -0.6, bl2: -0.4, hipH: 74 },
    low_slash: { t: 0.7, hd: -0.2, fa1: 0.7, fa2: 0.4, ba1: -0.2, ba2: 0.5, fl1: 1.35, fl2: -0.4, bl1: -0.3, bl2: -1.25, hipH: 54 },
    rise: { t: -0.25, hd: 0.3, fa1: 2.9, fa2: 3.05, ba1: 0.6, ba2: 1.4, fl1: 0.3, fl2: 0.05, bl1: -0.3, bl2: -0.1 },
    voice_w: { t: -0.15, hd: 0.2, fa1: 0.9, fa2: 1.2, ba1: 0.5, ba2: 1.7, fl1: 0.45, fl2: -0.05, bl1: -0.4, bl2: -0.3 },
    voice: { t: 0.15, hd: -0.12, fa1: 1.6, fa2: 1.6, ba1: 0.4, ba2: 1.6, fl1: 0.7, fl2: -0.05, bl1: -0.55, bl2: -0.35, hipH: 76 },
    path: { t: 0.02, hd: 0.28, fa1: 0.25, fa2: 1.4, ba1: 0.5, ba2: 2.7, fl1: 0.35, fl2: 0.0, bl1: -0.35, bl2: -0.2 },
    calm: { t: 0.04, hd: 0.14, fa1: 0.25, fa2: 0.5, ba1: 0.3, ba2: 0.9, fl1: 0.35, fl2: 0.0, bl1: -0.3, bl2: -0.15 },
    kneel: { t: 0.35, hd: 0.2, fa1: 0.4, fa2: 0.9, ba1: 0.2, ba2: 1.2, fl1: 1.35, fl2: -1.0, bl1: -0.1, bl2: -1.9, hipH: 46 },
    defeat: { ground: 0, hipH: 18, t: -0.3, hd: 0.36, fa1: 0.95, fa2: 1.85, ba1: -0.75, ba2: -0.55, fl1: 1.45, fl2: 1.3, bl1: 1.15, bl2: 2.4 },
    intro: { t: 0.04, hd: 0.14, fa1: 0.25, fa2: 0.5, ba1: 0.3, ba2: 0.9, fl1: 0.35, fl2: 0.0, bl1: -0.3, bl2: -0.15 },
    victory: { t: 0.04, hd: 0.14, fa1: 0.25, fa2: 0.5, ba1: 0.3, ba2: 0.9, fl1: 0.35, fl2: 0.0, bl1: -0.3, bl2: -0.15 },
  },
  intro: 'I have already seen how this ends.',
  wins: ['You moved exactly where I knew you would.', 'Every path led here.', 'The sand remembers. I only listened.'],
  ropes: [{ id: 'cloak', at: (sk, r) => headPt(sk, -r * 0.9, r * 1.05), n: 4, seg: 10, w0: 7, w1: 4, color: 'cloak2', grav: 0.32, wind: 0.6 }],
  hairBack(g, r, c, R) { polyR(g, r, [[0.4, -0.92], [-0.4, -1.14], [-1.1, -0.85], [-1.36, -0.2], [-1.28, 0.42], [-1.0, 0.7], [-0.72, 0.5], [-0.25, 0.34]], c.hair2, R); },
  hairFront(g, r, c, R) {
    skullHair(g, r, c, R);
    polyR(g, r, [[-0.7, -0.95], [0.05, -1.14], [0.8, -0.92], [1.14, -0.5], [1.06, -0.16], [0.9, -0.36], [0.82, -0.02], [0.62, -0.3], [0.48, 0.02], [0.32, -0.34], [0.1, -0.12], [0.0, -0.46], [-0.36, -0.44]], c.hair, R);
    polyR(g, r, [[-1.16, -0.5], [-1.42, -0.92], [-1.0, -0.86], [-0.96, -1.22], [-0.6, -0.96]], c.hair, R);
    shine(g, r, [[-0.25, -0.92], [0.35, -0.98]], R);
  },
  neckWear(g, sk, p, c, R) {   // hood bunched at the neck + the mouth filter hanging loose
    const n = sk.neck;
    poly(g, [[n[0] - 16, n[1] - 4], [n[0] - 4, n[1] - 9], [n[0] + 10, n[1] - 6], [n[0] + 14, n[1] + 4], [n[0] + 2, n[1] + 10], [n[0] - 14, n[1] + 6]], R.mono || c.cloak2, R, 1.6);
    if (R.mono) return;
    poly(g, [[n[0] + 2, n[1] + 2], [n[0] + 12, n[1] + 1], [n[0] + 13, n[1] + 8], [n[0] + 3, n[1] + 9]], c.tube, R, 1);
    g.strokeStyle = 'rgba(0,0,0,0.4)'; g.lineWidth = 0.8; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(n[0] + 4 + i * 3, n[1] + 3); g.lineTo(n[0] + 4 + i * 3, n[1] + 8); g.stroke(); }
  },
  torsoDetail(g, L, bw, c, R) {   // ribbed desert suit: chest plates, side tube, cross strap, utility belt
    g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 1.1;
    for (let i = 1; i < 6; i++) { const y = -L * (0.18 + i * 0.13); g.beginPath(); g.moveTo(-14 * bw, y); g.lineTo(14 * bw, y + 1); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(-10 * bw, -L * 0.92, 20 * bw, L * 0.3);
    g.strokeStyle = c.tube; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-15 * bw, -L * 0.9); g.quadraticCurveTo(-18 * bw, -L * 0.5, -12 * bw, -L * 0.1); g.stroke();
    g.strokeStyle = c.strap; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-12 * bw, -L - 1); g.lineTo(13 * bw, -L * 0.25); g.stroke();
    g.fillStyle = c.belt; g.fillRect(-19 * bw, -9, 38 * bw, 9);
    g.fillStyle = c.strap; for (const x of [-15, -6, 6]) g.fillRect(x * bw, -10, 7 * bw, 10);
    g.fillStyle = c.sand; g.fillRect(-2 * bw, -7, 4 * bw, 5);
  },
  weaponBack(g, sk, p, c, R, o) { zhCloak(g, sk, c, R, o || {}); },
  weaponFront(g, sk, p, c, R) {
    const a = Math.atan2(sk.fh[1] - sk.fe[1], sk.fh[0] - sk.fe[0]);
    zhKnife(g, sk.fh[0], sk.fh[1], a, R, 1.15);
  },
};
makeChibi(ZAHIR, { build: { arm: 1.04, leg: 1.0, torso: 1.06 }, colors: {} });
ZAHIR.faceFn = zahirFace;
ZAHIR.drawBoot = function (g, K, F, c, R, back, b) {   // cloth-wrapped desert boots
  limb(g, K, F, 8 * b, 7 * b, c.leg, R, back);
  const x = F[0], y = F[1];
  poly(g, [[x - 9, y - 12], [x + 6, y - 12], [x + 8, y - 3], [x + 17, y - 1], [x + 17, y + 5], [x - 11, y + 5]], R.mono || c.boot, R, 1.4);
  if (!R.mono) { g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 1.2; for (const k of [-9, -5]) { g.beginPath(); g.moveTo(x - 9, y + k); g.lineTo(x + 6, y + k - 2); g.stroke(); } g.fillStyle = c.sole; g.fillRect(x - 11, y + 3, 28, 3); }
};
ZAHIR.initFighter = F => {
  F.zhOn = true; F.visions = 0; F.visShow = 0; F.zhRead = 0; F.zhFlash = 0; F.pathT = 0; F.zhEvaded = false; F.zhAuto = 0; F.zhEmp = false; F.zhEchoes = [];
  F.zhStats = { reads: 0, perfect: 0, voice: 0, auto: 0, guards: 0 };
};
// READ: a defensive success. +1 VISION (+2 when perfect), opens the READ window, in SEER'S PATH queues the auto cut.
function zhRead(F, why, perfect) {
  if (!F.zhOn) return;
  F.zhRead = ZH_CFG.read; F.zhFlash = 12; F.zhStats.reads++; if (perfect) F.zhStats.perfect++;
  F.visions = Math.min(ZH_CFG.max, F.visions + (perfect ? 2 : 1));
  FX.wtext(F.x, F.y - 236 * F.s, (perfect ? 'PERFECT ' : '') + why + ' · VISION ' + F.visions, { size: perfect ? 20 : 16, color: ZHC, stroke: ZHK, life: 30, vy: -0.6 });
  zhRipple(F.x, F.y - 110, perfect ? 1.4 : 1); Sound.play(perfect ? 'perfect' : 'chime');
  if (perfect && BT) BT.slow = Math.max(BT.slow || 0, 16);
}
ZAHIR.dmgBonus = F => (F.zhEmp && F.state === 'attack' && F.move && F.move.zhEmpOk ? ZH_CFG.readBonus : 1);
ZAHIR.walkMul = F => (F.pathT > 0 ? 1.06 : 1);
ZAHIR.onGuard = (D, A, hd, o, perfect) => {   // a block during SEER'S PATH counts as a read
  if (D.pathT > 0 && !hd.ult && D.zhGuardT !== D.T) { D.zhGuardT = D.T; D.zhStats.guards++; zhRead(D, 'FORESEEN', perfect); }
  return null;
};
ZAHIR.statePose = F => {
  if (F.state === 'defeat') return F.sf < 26 ? ['hit', 0.2] : ['defeat', 0.07];
  if (F.state === 'victory' && !F.cos) return ['calm', 0.1];
  if (F.state === 'intro' && !F.cos) return [F.sf < 50 ? 'path' : 'stance', 0.1];
  if (F.state === 'dash') return ['dash', 0.4];
  return null;
};
function zhOverlap(a, b) { return a && b && a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
ZAHIR.tick = F => {
  const O = F.opp; if (!O) return;
  if (F.zhFlash > 0) F.zhFlash--;
  F.visShow = lerp(F.visShow, F.visions, 0.25);
  for (const e of F.zhEchoes) e.life--; if (F.zhEchoes.length) F.zhEchoes = F.zhEchoes.filter(e => e.life > 0);
  if (F.zhEmp && !(F.state === 'attack' && F.move && F.move.zhEmpOk)) F.zhEmp = false;
  if (!(F.state === 'attack' && ZH_STEPS.includes(F.moveKey))) { F.zhEvaded = false; F.zhAuto = 0; }
  if (BT && BT.phase === 'fight' && !BT.cine) {
    if (F.zhRead > 0) F.zhRead--;
    if (F.pathT > 0) {
      F.pathT--;
      if (F.T % 5 === 0 && !F.hidden) FX.p({ type: 'spark', x: F.x + rand(-30, 30), y: F.y - rand(20, 200), vx: 0, vy: -0.5, life: 24, size: 2, color: F.T % 10 ? ZHB : ZHC, add: true });
      if (F.T % 14 === 0 && !F.hidden && F.zhEchoes.length < 2) F.zhEchoes.push({ x: F.x + F.facing * (F.T % 28 ? 26 : -26), y: F.y, facing: F.facing, pose: F.pose, life: 14, max: 14, a: 0.22 });
    }
    // evade check: while a Foresight Step is invulnerable, an enemy hitbox or projectile that overlaps him is a READ
    if (F.state === 'attack' && ZH_STEPS.includes(F.moveKey) && F.invuln > 0 && !F.zhEvaded) {
      const hu0 = { x: F.x - 34 * F.s, y: F.y - 180 * F.s, w: 68 * F.s, h: 180 * F.s }, hu = hu0;
      let ev = O.state === 'attack' && O.hitActive && O.move && O.move.hb && (O.move.dmg || 0) > 0 && zhOverlap(O.hitbox(), hu);
      if (!ev) for (const p of BT.projs) if (p.owner === O && p.active() && !p.harmless && zhOverlap(p.rect(), hu)) { ev = true; break; }
      if (ev) {
        F.zhEvaded = true; F.zhEvF = F.mf;
        zhRead(F, 'READ', F.mf <= ZH_CFG.perfect + 1);
        if (F.pathT > 0) F.zhAuto = 1;
        F.afterimage = Math.max(F.afterimage, 10);
      }
    }
  }
};
ZAHIR.introFx = F => { zhSand(F.x, F.y - 20, 16, 2); Sound.play('wind'); };
ZAHIR.drawBehind = (g, F) => {   // SEER'S PATH: faint blue "possible futures" around him
  if (!F.zhEchoes.length) return;
  for (const e of F.zhEchoes) { g.globalAlpha = (e.a || 0.3) * (e.life / e.max); drawFigure(g, F.ch, e.pose || F.pose, e.x, e.y, e.facing, { mono: e.col || ZHB }); }
  g.globalAlpha = 1;
};
// directional step: forward slips through to the other side, back steps away, neutral sways in place
function zhStepTick(F, f, O, kind) {
  if (f === 1) { F.afterimage = 12; Sound.play('teleport', 0.6); zhSand(F.x, GROUND - 6, 6, 1.6); }
  if (kind === 'f' && f >= 2 && f <= 11) { F.vx = F.facing * 23; F.ctrlVel = true; }
  if (kind === 'b' && f >= 2 && f <= 10) { F.vx = -F.facing * 15; F.ctrlVel = true; }
  if (kind === 'n' && f >= 2 && f <= 8) { F.vx = -F.facing * (f < 5 ? 4 : -4); F.ctrlVel = true; }
  if (f % 3 === 0 && f <= 12) FX.p({ type: 'spark', x: F.x + rand(-20, 20), y: F.y - rand(40, 170), vx: -F.vx * 0.1, vy: 0, life: 14, size: 2, color: ZHC, add: true });
  if (f === 13) { F.vx = 0; if (kind === 'f' && Math.abs(O.x - F.x) > 4) F.facing = O.x > F.x ? 1 : -1; }
  // SEER'S PATH: an evaded attack answers itself
  if (F.zhAuto && f >= (F.zhEvF || 0) + ZH_CFG.autoDelay && O.state !== 'cine' && O.state !== 'grabbed' && Math.abs(O.x - F.x) < 340) {
    F.zhAuto = 0; F.zhStats.auto++;
    const bx = clamp(O.x - (O.facing || 1) * 70, 50, STAGE_W - 50); F.x = bx; F.facing = O.x > F.x ? 1 : -1; F.afterimage = 12;
    F.startMove('futureCut', true); return;
  }
}
ZAHIR.moves = Object.assign(baseNormals({ dmg: 1.0, spd: 0, rng: 1.05 }), {
  sp1: {
    name: 'FORESIGHT STEP', jp: '先見の歩', desc: 'A fast evasive step, invulnerable f1–14, with a blue afterimage. Hold → to slip through to the far side, ← to step back, nothing to sway in place. An attack that passes through him is a READ (+1 VISION, +2 if perfect in the first frames).', special: 1, lvl: 4,
    poses: ['step', 'step'], st: 1, act: 13, rec: 10, cd: 75, invuln: [1, 14], pass: 14, sfx: 'whoosh',
    poseFn(F, f) { return F.zhStepK === 'f' ? (f <= 12 ? 'dash' : 'stance') : 'step'; },
    onStart(F) { const d = F.input ? F.input.fwd : 0; F.zhStepK = d > 0 ? 'f' : d < 0 ? 'b' : 'n'; F.zhEvaded = false; F.zhAuto = 0; },
    tick(F, f, O) { zhStepTick(F, f, O, F.zhStepK || 'n'); },
  },
  sp1f: {
    name: 'FANG STRIKE', jp: '牙突', desc: 'A quick bone-knife thrust (5 f startup, short reach). Cancels into L or M on hit. After a READ it strikes twice and harder (+35%).', special: 1, lvl: 4, zhEmpOk: 1,
    poses: ['stab_w', 'stab'], st: 5, act: 3, rec: 15, cd: 55, dmg: 72, hs: 24, bs: 12, kb: 3, hb: { x: 10, y: -168, w: 96, h: 70 }, str: 2, vx: 6, sfx: 'slash',
    sw: { cx: 0, cy: -130, r: 80, a0: -0.4, a1: 0.25, color: ZHC },
    onStart(F) { if (F.zhRead > 0) { F.zhRead = 0; F.zhEmp = true; F.startMove('fangRead', true); F.zhEmp = true; FX.wtext(F.x, F.y - 220, '— foreseen.', { size: 16, color: ZHC, stroke: ZHK, life: 22 }); } },
    onHit(A, D) { zhSlash(D, 0.1, 150); },
  },
  counter: {
    name: 'COMMANDING VOICE', jp: '命令の声', desc: 'A short-range command (6 f). Stops the foe for a moment; vs an attack in startup it interrupts it (READ, longer stagger). No real damage, blockable, and a miss is very punishable.', special: 1, lvl: 4,
    poses: ['voice_w', 'voice'], st: 6, act: 4, rec: 28, cd: 150, dmg: 14, hs: 22, bs: 10, kb: 1.2, hb: { x: 0, y: -200, w: 150, h: 170 }, str: 1, sfx: null,
    tick(F, f) {
      if (f === 1) Sound.play('zhVoice');
      if (f === 6) { FX.ring(F.x + F.facing * 40, F.y - 140, ZHB, 10, 150, 14, 4, 0.55); FX.ring(F.x + F.facing * 40, F.y - 140, '#ffffff', 6, 110, 10, 2, 0.4); FX.wtext(F.x + F.facing * 60, F.y - 230, 'STOP.', { size: 26, color: '#ffffff', stroke: ZHB, life: 26 }); }
    },
    onHit(A, D) {
      if (A.zhOppAtk) { A.zhStats.voice++; D.hitstun += 16; zhRead(A, 'INTERRUPT', false); FX.wtext(D.x, D.y - 250 * D.s, '…!', { size: 30, color: ZHC, stroke: ZHK, life: 30 }); }
      D.vx *= 0.3; FX.flashScreen(ZHB, 4, 0.18);
    },
  },
  sp2: {
    name: "SEER'S PATH", jp: '予見の道', desc: 'He opens his sight for 6 s: a blue haze, faint copies of possible futures. Every evaded attack triggers an automatic FUTURE CUT, every block is a READ. No invulnerability. Long cooldown.', special: 1, lvl: 4,
    poses: ['path', 'path'], st: 8, act: 1, rec: 14, cd: 840, sfx: 'chime',
    onStart(F) { F.pathT = ZH_CFG.path; FX.wtext(F.x, F.y - 230, '予見 SEER\'S PATH', { size: 22, color: ZHC, stroke: ZHK, life: 40 }); zhRipple(F.x, F.y - 120, 1.6); FX.flashScreen(ZHB, 8, 0.22); Sound.play('bell'); },
  },
  sp2f: {
    name: 'SANDS OF JUDGMENT', jp: '砂の裁き', desc: 'Three quick knife cuts and a heavy finishing slash; sand erupts from the ground on impact. Knocks down, great combo ender. Very punishable when it misses.', special: 1, lvl: 4,
    poses: ['slash_w', 'slash'], st: 8, act: 20, rec: 30, cd: 170, dmg: 26, hits: 4, interval: 5, hs: 20, bs: 10, kb: 2, hb: { x: 0, y: -175, w: 110, h: 90 }, str: 2, sfx: 'slash',
    final: { dmg: 78, kb: 9, kd: 1, str: 3, shake: 8, hs: 30 },
    poseFn(F, f) { if (f <= 8) return 'slash_w'; if (f > 28) return 'stance'; if (f > 22) return 'low_slash'; return ((f - 8) >> 2) % 2 ? 'stab' : 'slash'; },
    tick(F, f) {
      if (f > 8 && f <= 23) { F.vx = F.facing * 3.2; F.ctrlVel = true; if ((f - 9) % 5 === 0) { Sound.play('slash', 0.8); FX.swoosh(F, { cx: 0, cy: -130, r: 84, a0: (f % 2 ? -0.9 : 0.8), a1: (f % 2 ? 0.6 : -0.6), color: ZHC }); } }
      if (f === 24) { zhSand(F.x + F.facing * 70, GROUND - 4, 26, 4); FX.dust(F.x + F.facing * 70, GROUND, 10); Sound.play('crush'); }
    },
    onHit(A, D) { if (A.hitCount >= 4) { zhSand(D.x, GROUND - 6, 30, 4.5); FX.shakeIt(7); zhSlash(D, 0.6, 220, '#ffe2a0'); } else zhSlash(D, A.hitCount % 2 ? -0.5 : 0.5, 140); },
  },
  sp2d: {
    name: 'A THOUSAND FUTURES', jp: '千の未来', desc: 'The world darkens. He lunges (12 f); on hit blue copies of himself strike from every side, then he lands the final cut. 3 strikes + 1 per VISION (uses all VISIONS). Long recovery on a miss.', special: 1, lvl: 5,
    poses: ['dash', 'stab'], st: 12, act: 46, rec: 34, cd: 600, dmg: 30, hits: 7, interval: 6, hs: 26, bs: 12, kb: 0.5, hb: { x: -30, y: -190, w: 150, h: 180 }, str: 2, sfx: 'teleport',
    final: { dmg: 70, kb: 8, kd: 1, str: 3, shake: 8, hs: 34 },
    poseFn(F, f) { if (f <= 12) return f < 6 ? 'path' : 'dash'; if (!F.connected || f > 12 + F.zhFut * 6 + 6) return f > 56 ? 'calm' : 'stab'; return ((f - 12) / 6 | 0) % 2 ? 'slash' : 'stab'; },
    onStart(F) { F.zhFut = 3 + F.visions; F.visions = 0; FX.darkTarget = 0.55; Sound.play('zhHush', 0.5); },
    tick(F, f, O) {
      if (f === 1) F.hitCount = 7 - F.zhFut;   // only the strikes that VISIONS paid for
      if (f >= 6 && f <= 12) { F.vx = F.facing * 14; F.ctrlVel = true; F.afterimage = 6; }
      const end = 12 + F.zhFut * 6;
      if (f > 12 && F.connected && f <= end && (f - 13) % 6 === 0 && O.state !== 'cine' && O.state !== 'grabbed') {
        const i = (f - 13) / 6, side = i % 2 ? 1 : -1;   // alternate sides, an echo lingers where he was
        F.zhEchoes.push({ x: F.x, y: F.y, facing: F.facing, pose: F.pose, life: 18, max: 18, a: 0.5, col: i % 2 ? ZHB : ZHC });
        F.x = clamp(O.x + side * 72, 40, STAGE_W - 40); F.facing = O.x > F.x ? 1 : -1; F.vx = 0; F.ctrlVel = true;
        O.hitstun = Math.max(O.hitstun, 12); O.vx = 0;
        if (O.y < GROUND - 1) O.vy = Math.min(O.vy, 0.5);
      }
      if (f > end + 4 && FX.darkTarget > 0) FX.darkTarget = 0;
      if (f === 18 && !F.connected) { FX.darkTarget = 0; F.mf = F.move.st + F.move.act; F.hitActive = false; }   // a miss goes straight into the long recovery
    },
    onHit(A, D) { if (A.hitCount >= 7) { zhSand(D.x, D.y - 40, 24, 4); zhSlash(D, -0.7, 240, '#ffffff'); FX.impactFrame(2); } else zhSlash(D, A.hitCount % 2 ? 0.7 : -0.7, 170); },
  },
  ult: {
    name: 'THE FUTURE IS MINE', jp: '未来は我が手に', desc: 'Ultimate. The world goes almost silent and his eyes burn blue. Copies of him close in from every direction, he appears behind the foe, a flurry of exact cuts — the last one raises a sandstorm that swallows the screen. When it clears, he stands calm, knife lowered.', ult: 1, lvl: 6, cost: 100,
    poses: ['stab_w', 'stab'], st: 5, act: 5, rec: 50, dmg: 0.01, hs: 40, bs: 20, kb: 1, hb: { x: 0, y: -220, w: 150, h: 220 }, invuln: [0, 10], str: 3, sfx: 'slash',
    onHit(F, D) { D.hp = Math.min(D.maxHp, D.hp + (D.lastDmg || 0)); D.comboDmg -= D.lastDmg || 0; BT.startCine(F, D, CINE.zahir, { zoom: 1.3 }); return true; },
  },
});
(() => {
  const M = ZAHIR.moves;
  M.fangRead = { ...M.sp1f, name: 'FANG STRIKE · READ', followup: 1, special: 0, cd: 0, hits: 2, interval: 4, act: 7, dmg: 64, hs: 28, str: 3, onStart: null, onHit(A, D) { zhSlash(D, A.hitCount % 2 ? 0.2 : -0.4, 180, '#ffffff'); } };
  M.futureCut = { name: 'FUTURE CUT', jp: '未来斬', followup: 1, lvl: 4.5, zhEmpOk: 1, poses: ['slash_w', 'slash'], st: 2, act: 4, rec: 16, dmg: 84, hs: 32, bs: 14, kb: 5, kd: 1, hb: { x: 0, y: -190, w: 120, h: 130 }, str: 3, sfx: 'slash', shake: 6,
    onStart(F) { FX.wtext(F.x, F.y - 240, '未来斬', { size: 24, color: ZHC, stroke: ZHK, life: 26 }); },
    onHit(A, D) { zhSlash(D, 0.5, 210, '#ffffff'); zhRipple(D.x, D.y - 110); } };
  Object.assign(M.L, { name: 'Palm Check', poses: ['jab_w', 'jab'] });
  Object.assign(M.M, { name: 'Reverse Cut', poses: ['stab_w', 'slash'], sw: { cx: 0, cy: -140, r: 86, a0: -1.0, a1: 0.5, color: ZHC } });
  Object.assign(M.H, { name: 'Drawing Slash', poses: ['slash_w', 'slash'], hb: { x: 10, y: -195, w: 104, h: 150 }, sw: { cx: -6, cy: -150, r: 100, a0: -2.2, a1: 0.4, color: ZHC } });
  Object.assign(M.cL, { name: 'Low Jab' });
  Object.assign(M.cM, { name: 'Hamstring Cut', poses: ['crouch', 'low_slash'] });
  Object.assign(M.cH, { name: 'Dune Sweep', poses: ['crouch', 'low_slash'], sw: { cx: 0, cy: -40, r: 100, a0: Math.PI * 0.85, a1: 0.25, color: ZHG } });
  Object.assign(M.jH, { name: 'Falling Fang' });
  Object.assign(M.LH, { name: 'Rising Fang', poses: ['rise', 'rise'] });
  Object.assign(M.FF, { name: 'Sand Lunge', poses: ['dash', 'stab'] });
})();
// Fang Strike chains back into L or M on hit (target combo), so knife pressure can loop once
for (const k of ['sp1f', 'fangRead']) {
  addFollowup(ZAHIR, k, { btn: 'light', move: 'L', window: 10, noMotion: true });
  addFollowup(ZAHIR, k, { btn: 'medium', move: 'M', window: 10, noMotion: true });
}
// the Voice remembers whether the foe was attacking when it was used (needed for the interrupt bonus)
{ const t0 = ZAHIR.tick; ZAHIR.tick = F => { t0(F); const O = F.opp; if (O && !(F.state === 'attack' && F.moveKey === 'counter' && F.connected)) F.zhOppAtk = O.state === 'attack' && !!O.move && O.mf <= O.move.st + O.move.act && !O.move.counter; }; }
ZAHIR.moves.sp1.__ai = { reach: 260, kind: 'melee', anti: false, st: 1, low: false, over: false };
ZAHIR.moves.sp1.cpuOk = F => { const O = F.opp; return O.state === 'attack' || (Math.abs(O.x - F.x) < 240 && F.T % 4 === 0); };
ZAHIR.moves.sp1f.__ai = { reach: 120, kind: 'melee', anti: false, st: 5, low: false, over: false };
ZAHIR.moves.counter.__ai = { reach: 150, kind: 'counter', anti: false, st: 6, low: false, over: false };
ZAHIR.moves.sp2.__ai = { reach: 900, kind: 'buff', anti: false, st: 8, low: false, over: false };
ZAHIR.moves.sp2.cpuOk = F => Math.abs(F.opp.x - F.x) > 360;
ZAHIR.moves.sp2f.__ai = { reach: 150, kind: 'melee', anti: false, st: 8, low: false, over: false };
ZAHIR.moves.sp2d.__ai = { reach: 200, kind: 'melee', anti: false, st: 12, low: false, over: false };
ZAHIR.combos = [
  { name: 'Drawing Slash', notation: 'L → M → H', seq: ['L', 'M', 'H'] },
  { name: 'Fang Strike', notation: 'L → M → H → ↓→SP1 (Fang Strike)', seq: ['L', 'M', 'H', 'sp1f'] },
  { name: 'Sands of Judgment', notation: 'L → M → H → ↓→SP2 (Sands of Judgment)', seq: ['L', 'M', 'H', 'sp2f'] },
  { name: 'The Future Is Mine', notation: 'L → M → SP1+SP2 (Ultimate)', seq: ['L', 'M', 'ult'], meter: 1 },
];
ZAHIR.applyTrial = (A, tr) => { if (tr && tr.meter) A.meter = 100; };
ZAHIR.drawHand = (g, F, side, t) => {
  const pa = F.pathT > 0;
  if (pa && !(BT && BT.cine)) {   // subtle blue haze at the screen edges while SEER'S PATH is open
    const k = Math.min(1, F.pathT / 30) * (0.75 + 0.25 * Math.sin(t * 0.08));
    const gr = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62); gr.addColorStop(0, 'rgba(40,110,255,0)'); gr.addColorStop(1, `rgba(40,110,255,${0.22 * k})`);
    g.save(); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore();
  }
  xpPanel(g, F, side, t, {
    col: pa ? ZHC : ZHB, col2: '#ffffff', icon: '', flash: F.zhFlash > 0 || F.zhRead > 0,
    title: pa ? "VISIONS · SEER'S PATH" : F.zhRead > 0 ? 'VISIONS · READ!' : 'VISIONS',
    sub: pa ? `${Math.ceil(F.pathT / 60)} s · evade = auto cut · block = read` : F.zhRead > 0 ? 'Fang Strike: 2 hits +35%' : 'evade with the step · interrupt · read',
    k: pa ? F.pathT / ZH_CFG.path : F.visShow / ZH_CFG.max, label: `VISION ${F.visions} / 3`,
    pips: [F.visions, ZH_CFG.max, 'VISION'],
    badges: [['sp1', 'S1|STEP'], ['sp1f', '↓→S1|FANG'], ['counter', '↓←S1|VOICE'], ['sp2', 'S2|PATH'], ['sp2f', '↓→S2|SANDS'], ['sp2d', '↓↓S2|FUTURES']],
  });
  const pw = 330, x0 = side > 0 ? 40 : W - 40 - pw, ix = side > 0 ? x0 + 33 : x0 + pw - 33, iy = 560 + 32;
  zhKnife(g, ix - 18, iy + 10, -0.6, { mono: null }, 0.95);
};
ZAHIR.howTo = {
  title: 'ZAHIR',
  draw(g) {
    xpHowTo(g, 'ZAHIR — THE DESERT SEER', ZHC, [
      ['READ', 'Evade an attack with the step, interrupt with the Voice, or block in Seer\'s Path → +1 VISION (perfect +2), Fang Strike empowered for 1.5 s.'],
      ['SP1', 'Foresight Step — invulnerable step. → slips through to the far side, ← steps back, neutral sways in place.'],
      ['↓→ SP1', 'Fang Strike — fast short thrust, cancels into L / M. After a READ: 2 hits, +35%.'],
      ['↓← SP1', 'Commanding Voice — short-range command, interrupts attacks in startup. Blockable, punishable.'],
      ['SP2', 'Seer\'s Path — 6 s: evaded attacks trigger an automatic Future Cut, blocks are READs.'],
      ['↓→ SP2', 'Sands of Judgment — 3 cuts + finisher with a sand eruption. Combo ender, punishable.'],
      ['↓↓ SP2', 'A Thousand Futures — lunge; copies strike from every side. 3 hits + 1 per VISION.'],
    ], 'Read, then punish. Ultimate (SP1+SP2): THE FUTURE IS MINE. Few ranged options — get in with the step.');
  },
};
CHARS.push(ZAHIR);
finalizeMoves(ZAHIR);
