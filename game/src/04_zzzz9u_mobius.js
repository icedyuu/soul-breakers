// ============================ MOBIUS — THE DREAM JESTER ============================
// Original trickster / zoner (#30). A floating porcelain harlequin from a dream that never ends.
// Look (original): white porcelain mask with spiral eyes and a painted smile (a hairline crack on one cheek), a two-pointed
// violet/turquoise hood, a white ruff, a checkered diamond tunic with very long sleeves, a twisted Möbius ring floating
// above the head, and a smoke tail instead of legs (he never touches the ground).
// Core loop (MB_CFG): WEIRD 0-100 from his special hits and from placing rifts. RIFTS (↓→SP1) are visible portals, max 3:
// a foe who touches one gets zapped; foe attacks or projectiles destroy them. Fold Space teleports to the newest rift,
// Big Weird Bang (↓↓SP2) blows all of them up. At 100 WEIRD → UPSIDE DOWN for 6 s: the world tilts (visual only) and
// rifts deal double damage. The foe's controls are NEVER inverted. Determinism: no gameplay randomness.
const MBV = '#7a4ad8', MBT = '#2ad0c0', MBP = '#f4f0ec', MBK = '#1a1026';
const MB_CFG = { max: 100, upside: 360, gainHit: 6, gainRift: 5, rifts: 3, riftLife: 900, riftDmg: 44, bangDmg: 70, frameDelay: 45 };
function mbGain(F, n) {
  if (!F.mbOn || n <= 0 || F.mbUpT > 0) return;
  F.weird = Math.min(MB_CFG.max, F.weird + n);
  if (F.weird >= MB_CFG.max) {
    F.weird = 0; F.mbUpT = MB_CFG.upside; F.mbStats.upside++;
    FX.wtext(F.x, F.y - 250 * F.s, 'UPSIDE DOWN', { size: 30, color: '#ffffff', stroke: MBV, life: 60 }); Sound.play('glitch'); FX.flashScreen('#b89aff', 8, 0.35);
    FX.ring(F.x, F.y - 110, MBT, 10, 220, 22, 4, 0.4);
  }
}
function mbConfetti(x, y, n, sp = 4) { for (let i = 0; i < n; i++) FX.p({ type: 'spark', x: x + rand(-14, 14), y: y + rand(-14, 14), vx: rand(-sp, sp), vy: rand(-sp, sp * 0.4), life: rand(16, 34), size: rand(2, 4), color: i % 3 === 0 ? MBT : i % 3 === 1 ? MBV : '#ffffff', add: true }); }
function mbShards(x, y, n) { for (let i = 0; i < n; i++) FX.p({ type: 'petal', x: x + rand(-20, 20), y: y + rand(-60, 60), vx: rand(-4, 4), vy: rand(-5, 1), life: rand(24, 44), size: rand(3, 6), color: i % 2 ? MBP : '#d8d0e8', rot: rand(0, TAU), add: false }); }
function mbRifts(F) { return (F.mbRifts || []).filter(p => !p.dead && !p.harmless); }
// spiral (used by eyes, rifts and the HUD)
function mbSpiral(g, x, y, r, turns, rot, col, lw) {
  g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath();
  const N = 28 * turns;
  for (let i = 0; i <= N; i++) { const k = i / N, a = rot + k * turns * TAU, rr = r * k; const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; i ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.stroke(); g.restore();
}
// the twisted Möbius ring: a band whose width flips sign once around the loop
function mbRing(g, x, y, R, T, col1, col2) {
  g.save(); g.translate(x, y);
  const N = 40;
  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * TAU + T * 0.04, a1 = ((i + 1) / N) * TAU + T * 0.04, w0 = Math.cos(a0 / 2) * 0.35 * R, w1 = Math.cos(a1 / 2) * 0.35 * R;
    const p = (a, w) => [Math.cos(a) * (R + w * 0.3), Math.sin(a) * (R * 0.32) + w * 0.5];
    const A = p(a0, w0), B = p(a1, w1), C = p(a1, -w1), D = p(a0, -w0);
    g.fillStyle = w0 > 0 ? col1 : col2; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.lineTo(C[0], C[1]); g.lineTo(D[0], D[1]); g.closePath(); g.fill();
  }
  g.restore();
}
function mobiusFace(g, r, c, o) {
  const e = o.expr || 'normal', T = o.T || 0, ex = 0.5 * r, fx = 0.92 * r, ey = 0.22 * r;
  g.save(); g.lineCap = 'round';
  if (e === 'hurt' || e === 'ko') {
    g.strokeStyle = MBK; g.lineWidth = 0.07 * r; g.beginPath();
    for (const [x, s] of [[ex, 0.15], [fx, 0.08]]) { g.moveTo(x - s * r, ey - 0.13 * r); g.lineTo(x + s * r, ey + 0.13 * r); g.moveTo(x + s * r, ey - 0.13 * r); g.lineTo(x - s * r, ey + 0.13 * r); }
    g.stroke();
    g.beginPath(); g.moveTo(0.4 * r, 0.62 * r); g.quadraticCurveTo(0.65 * r, 0.52 * r, 0.9 * r, 0.62 * r); g.stroke();   // the painted smile cracks into a frown
  } else {
    // spiral eyes (black sockets, turning spirals)
    g.fillStyle = MBK; g.beginPath(); g.ellipse(ex, ey, 0.19 * r, 0.21 * r, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(fx, ey - 0.02 * r, 0.09 * r, 0.18 * r, 0, 0, TAU); g.fill();
    mbSpiral(g, ex, ey, 0.17 * r, 2, T * 0.12, c.eye, 0.035 * r);
    mbSpiral(g, fx, ey - 0.02 * r, 0.08 * r, 1.5, T * 0.12, c.eye, 0.03 * r);
    // painted wide smile
    g.strokeStyle = MBK; g.lineWidth = 0.06 * r; g.beginPath(); g.moveTo(0.3 * r, 0.52 * r); g.quadraticCurveTo(0.62 * r, (e === 'shout' || e === 'grin' ? 0.92 : 0.8) * r, 0.96 * r, 0.5 * r); g.stroke();
    g.fillStyle = c.accent; g.beginPath(); g.moveTo(0.3 * r, 0.52 * r); g.lineTo(0.24 * r, 0.44 * r); g.lineTo(0.34 * r, 0.46 * r); g.fill();
  }
  // harlequin diamond painted under the big eye + a tear-shaped teal drop
  g.fillStyle = c.paint; g.beginPath(); g.moveTo(ex, 0.44 * r); g.lineTo(ex + 0.07 * r, 0.56 * r); g.lineTo(ex, 0.68 * r); g.lineTo(ex - 0.07 * r, 0.56 * r); g.closePath(); g.fill();
  // hairline crack on the porcelain
  g.strokeStyle = 'rgba(60,40,80,0.55)'; g.lineWidth = 0.022 * r; g.beginPath(); g.moveTo(0.78 * r, -0.5 * r); g.lineTo(0.7 * r, -0.28 * r); g.lineTo(0.8 * r, -0.16 * r); g.lineTo(0.74 * r, 0.0); g.stroke();
  g.restore();
}
const MOBIUS = {
  id: 'mobius', name: 'MOBIUS', jp: 'メビウス', title: 'The Dream Jester', titleJp: '夢の道化',
  style: 'TRICKSTER / ZONER', desc: 'A porcelain harlequin who floats out of a dream that never ends. Opens rifts in the air, folds space, sends attacks that arrive late — and laughs about it. Fragile up close.',
  stats: { power: 3, speed: 3, range: 5, defense: 1 },
  scale: 1.0, health: 900, walk: 3.9, backWalk: 3.9, jumpV: -16.5, jumpX: 4.6, dashV: 13, backdashV: 12, backdashInv: 10, juggleMax: 6,
  voicePitch: 1.25, voiceRate: 1.08, noEar: true,
  colors: {
    skin: MBP, hair: MBV, hair2: MBT, top: MBV, leg: '#4a3a72', boot: '#4a3a72', foot: '#4a3a72',
    uarm: MBV, farm: MBT, hand: '#ffffff', cuff: '#ffffff', belt: null, eye: MBT, eye2: MBK, accent: '#b89aff', brow: MBK,
    warm: '#4a3a72', sole: MBK, pad: MBK, check: MBT, smoke: '#6a5a9a', smoke2: '#b8a8e8', paint: MBT, ring: '#d8d0f0', ring2: MBT, ruff: '#ffffff', male: 1,
  },
  afterColors: [MBT, MBV, '#ffffff'],
  stance: { t: 0.06, hd: -0.06, fa1: 1.0, fa2: 2.1, ba1: 0.55, ba2: 1.9, fl1: 0.25, fl2: 0.15, bl1: -0.15, bl2: 0.05 },
  poses: {
    walk: { t: 0.18, hd: -0.05, fa1: 1.1, fa2: 2.0, ba1: 0.3, ba2: 1.6, fl1: 0.4, fl2: 0.2, bl1: 0.0, bl2: 0.1 },
    dash: { t: 0.55, hd: -0.15, fa1: 0.1, fa2: 0.4, ba1: -0.3, ba2: 0.2, fl1: 0.9, fl2: 0.3, bl1: 0.6, bl2: 0.2 },
    cast_w: { t: -0.1, hd: 0.1, fa1: -0.5, fa2: 1.4, ba1: 1.2, ba2: 1.8, fl1: 0.2, fl2: 0.1, bl1: -0.2, bl2: 0.0 },
    cast: { t: 0.3, hd: -0.1, fa1: 1.6, fa2: 1.55, ba1: -0.3, ba2: 0.6, fl1: 0.5, fl2: 0.2, bl1: -0.1, bl2: 0.0 },
    point: { t: 0.1, hd: -0.2, fa1: 2.25, fa2: 2.15, ba1: 0.2, ba2: 2.4, fl1: 0.3, fl2: 0.1, bl1: -0.1, bl2: 0.0 },
    mirror: { t: -0.05, hd: 0.1, fa1: 2.1, fa2: 2.9, ba1: 1.9, ba2: 2.9, fl1: 0.15, fl2: 0.05, bl1: -0.15, bl2: 0.0 },
    fold: { t: 0.7, hd: 0.35, fa1: 3.0, fa2: 3.1, ba1: 2.8, ba2: 3.0, fl1: 1.2, fl2: 0.5, bl1: 0.8, bl2: 0.3 },
    frame_w: { t: 0.0, hd: 0.0, fa1: 1.4, fa2: 2.8, ba1: 1.3, ba2: 0.5, fl1: 0.2, fl2: 0.1, bl1: -0.15, bl2: 0.0 },
    frame: { t: 0.15, hd: -0.1, fa1: 1.75, fa2: 2.6, ba1: 1.45, ba2: 0.3, fl1: 0.3, fl2: 0.1, bl1: -0.1, bl2: 0.0 },
    bang_w: { t: 0.3, hd: 0.25, fa1: 1.0, fa2: 3.0, ba1: 0.9, ba2: 3.0, fl1: 0.6, fl2: 0.4, bl1: 0.3, bl2: 0.2 },
    bang: { t: -0.3, hd: -0.3, fa1: 2.6, fa2: 2.3, ba1: -1.6, ba2: -1.2, fl1: 0.1, fl2: 0.0, bl1: -0.4, bl2: -0.2 },
    laugh: { t: -0.22, hd: -0.32, fa1: 0.4, fa2: 2.7, ba1: 0.3, ba2: 2.5, fl1: 0.25, fl2: 0.1, bl1: -0.2, bl2: 0.0 },
    lash: { t: -0.3, hd: 0.15, fa1: 0.6, fa2: 1.6, ba1: 1.4, ba2: 2.0, fl1: 1.7, fl2: 0.1, bl1: 0.5, bl2: 0.2 },
    bow: { t: 0.55, hd: 0.3, fa1: 1.25, fa2: 0.9, ba1: -0.7, ba2: -0.3, fl1: 0.3, fl2: 0.1, bl1: -0.1, bl2: 0.0 },
    defeat: { ground: 0, hipH: 18, t: -0.3, hd: 0.36, fa1: 0.95, fa2: 1.85, ba1: -0.75, ba2: -0.55, fl1: 1.45, fl2: 1.3, bl1: 1.15, bl2: 2.4 },
    intro: { t: 0.55, hd: 0.3, fa1: 1.25, fa2: 0.9, ba1: -0.7, ba2: -0.3, fl1: 0.3, fl2: 0.1, bl1: -0.1, bl2: 0.0 },
    victory: { t: -0.22, hd: -0.32, fa1: 0.4, fa2: 2.7, ba1: 0.3, ba2: 2.5, fl1: 0.25, fl2: 0.1, bl1: -0.2, bl2: 0.0 },
  },
  intro: 'Shh... you are dreaming. Let\'s make it a nightmare!',
  wins: ['Wake up? Oh no. Not yet.', 'Everything is upside down. Including you!', 'Hee hee... again! Again!'],
  ropes: [
    { id: 'tipF', at: (sk, r) => headPt(sk, r * 0.6, -r * 1.5), n: 4, seg: 7, w0: 5, w1: 2, color: 'hair2', grav: 0.35, wind: 0.6 },
    { id: 'tipB', at: (sk, r) => headPt(sk, -r * 0.9, -r * 1.3), n: 4, seg: 8, w0: 5, w1: 2, color: 'hair', grav: 0.35, wind: 0.8 },
  ],
  hairBack(g, r, c, R) {
    // the hood behind the mask
    polyR(g, r, [[0.2, -1.0], [-0.6, -1.08], [-1.15, -0.55], [-1.22, 0.3], [-0.9, 0.85], [-0.3, 0.9], [0.0, 0.4]], c.hair, R);
  },
  hairFront(g, r, c, R, o) {
    // hood: two points (the floppy tips are the ropes), split violet | turquoise
    polyR(g, r, [[-1.12, -0.42], [-0.9, -1.0], [-0.4, -1.32], [-0.05, -1.08], [-0.15, -0.72], [-0.7, -0.6]], c.hair, R);
    polyR(g, r, [[-0.15, -0.72], [-0.05, -1.08], [0.45, -1.45], [0.95, -0.95], [1.06, -0.5], [0.4, -0.66]], c.hair2, R);
    if (R.mono) return;
    g.strokeStyle = '#ffffff'; g.lineWidth = 0.08 * r; g.beginPath(); g.moveTo(-1.1 * r, -0.44 * r); g.quadraticCurveTo(0, -0.82 * r, 1.05 * r, -0.5 * r); g.stroke();   // white hood rim
    // the floating Möbius ring
    const T = o.T || 0, y = -1.95 * r + Math.sin(T * 0.07) * 0.08 * r;
    g.save(); g.globalAlpha = 0.95; mbRing(g, 0.05 * r, y, 0.62 * r, T, c.ring, c.ring2); g.restore();
  },
  neckWear(g, sk, p, c, R) {   // white ruff collar (pleated)
    const n = sk.neck;
    for (let i = -2; i <= 2; i++) circ(g, n[0] + i * 5.5, n[1] + 1 + Math.abs(i) * 1.2, 5, R.mono || c.ruff, R);
  },
  torsoDetail(g, L, bw, c, R) {   // checkered diamonds (turquoise on violet)
    g.fillStyle = c.check;
    const s = 9;
    for (let y = -L - 8, j = 0; y < 10; y += s, j++) for (let x = -20 * bw + (j % 2) * s; x < 20 * bw; x += s * 2) { g.beginPath(); g.moveTo(x, y - s / 2); g.lineTo(x + s / 2, y); g.lineTo(x, y + s / 2); g.lineTo(x - s / 2, y); g.closePath(); g.fill(); }
    g.fillStyle = '#ffffff'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(2 * bw, -L * 0.75 + i * L * 0.26, 2.4, 0, TAU); g.fill(); }   // pom buttons
  },
  drawSkirt(g, sk, p, c, R, o) {
    // smoke tail instead of legs: two wisps that follow the (invisible) legs, plus a zig-zag tunic hem
    const h = sk.hip, T = o.T || 0, mono = R.mono;
    const wisp = (K, Fp, w, col, a) => {
      const mx = (h[0] + K[0]) / 2, my = (h[1] + K[1]) / 2, ex = Fp[0] + Math.sin(T * 0.12 + a) * 5, ey = Fp[1] + 8;
      const nx = -(ey - h[1]), ny = ex - h[0], L = Math.hypot(nx, ny) || 1, ux = nx / L, uy = ny / L;
      g.beginPath(); g.moveTo(h[0] + ux * w, h[1] + uy * w);
      g.quadraticCurveTo(K[0] + ux * w * 0.8, K[1] + uy * w * 0.8, ex + ux * 2, ey + uy * 2);
      g.quadraticCurveTo(ex + 6 * Math.sin(T * 0.2 + a), ey + 6, ex - ux * 2, ey - uy * 2);
      g.quadraticCurveTo(K[0] - ux * w * 0.8, K[1] - uy * w * 0.8, h[0] - ux * w, h[1] - uy * w); g.closePath();
      if (!mono) { g.strokeStyle = OUTLINE; g.lineWidth = 3; g.stroke(); }
      g.fillStyle = mono || col; g.fill();
      if (!mono) { g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.arc(mx + Math.sin(T * 0.1 + a) * 3, my, w * 0.45, 0, TAU); g.fill(); }
    };
    wisp(sk.bk, sk.bf, 13, c.smoke, 1.3);
    wisp(sk.fk, sk.ff, 16, c.smoke2, 0);
    const pts = [[h[0] - 19, h[1] - 10]]; for (let i = 0; i <= 6; i++) pts.push([h[0] - 19 + i * 6.3, h[1] + (i % 2 ? 12 : 4)]); pts.push([h[0] + 19, h[1] - 10]);
    poly(g, pts, mono || c.top, R, 1.8);
    if (!mono) { g.fillStyle = c.check; for (let i = 1; i <= 5; i += 2) { const x = h[0] - 19 + i * 6.3; g.beginPath(); g.moveTo(x, h[1] + 10); g.lineTo(x - 3, h[1] + 3); g.lineTo(x + 3, h[1] + 3); g.closePath(); g.fill(); } }
  },
};
makeChibi(MOBIUS, { build: { arm: 1.12, leg: 0.9, torso: 1.02 }, colors: {} });
MOBIUS.faceFn = mobiusFace;
MOBIUS.noEar = true;
MOBIUS.drawBoot = function () {};   // no legs: the smoke tail (drawSkirt) covers the thighs
// he floats: the whole figure is drawn a little above the floor (hurtbox / shadow stay where they are)
const MB_RAW = Object.create(MOBIUS); MB_RAW.drawCustom = null;
MOBIUS.drawCustom = (g, ch, p, x, y, facing, o) => {
  const lying = p.rot || (p.ground === 0 && p.hipH < 40);
  const hover = lying ? 2 : 16 + Math.sin((o.T || 0) * 0.08) * 4;
  drawFigure(g, MB_RAW, p, x, y - hover * MOBIUS.scale * (o.scale || 1), facing, o);
};
const MB_PAL = {};
MOBIUS.palette = F => {
  const arc = F.variant === 5 && typeof cosPal === 'function' ? cosPal(MOBIUS) : null, up = F.mbUpT > 0 ? 1 : 0;
  const key = (arc ? 'a' : '') + up;
  if (MB_PAL[key]) return MB_PAL[key];
  const base = arc || MOBIUS.colors;
  // UPSIDE DOWN: violet and turquoise swap places
  return (MB_PAL[key] = up ? { ...base, top: base.check, check: base.top, uarm: base.farm, farm: base.uarm, hair: base.hair2, hair2: base.hair } : { ...base });
};
MOBIUS.initFighter = F => {
  F.mbOn = true; F.weird = 0; F.weirdShow = 0; F.mbUpT = 0; F.mbRifts = []; F.mbStats = { rifts: 0, broken: 0, zaps: 0, bangs: 0, folds: 0, mirrors: 0, upside: 0 };
};
MOBIUS.onDealDamage = (A, D, dmg) => { if (!A.mbOn || (BT && BT.cine)) return; mbGain(A, MB_CFG.gainHit); };
MOBIUS.statePose = F => {
  if (F.state === 'defeat') return F.sf < 26 ? ['hit', 0.2] : ['defeat', 0.07];
  if (F.state === 'victory' && !F.cos) return [(F.sf >> 4) % 2 ? 'laugh' : 'stance', 0.12];
  if (F.state === 'intro' && !F.cos) return [F.sf < 60 ? 'bow' : 'stance', 0.1];
  if (F.state === 'dash') return ['dash', 0.4];
  return null;
};
MOBIUS.tick = F => {
  const O = F.opp; if (!O) return;
  F.weirdShow = lerp(F.weirdShow, F.weird, 0.2);
  F.mbRifts = mbRifts(F);
  if (F.hidden && !(BT && BT.cine) && !(F.state === 'attack' && F.moveKey === 'sp2')) F.hidden = false;   // a fold that got interrupted
  // a foe's active attack that touches a rift breaks it
  if (O.state === 'attack' && O.hitActive && O.move && O.move.hb) {
    const hb = O.hitbox();
    for (const r of F.mbRifts) if (overlap(hb, r.rect())) { r.dead = true; F.mbStats.broken++; mbShards(r.x, r.y, 10); FX.wtext(r.x, r.y - 60, 'RIFT BROKEN', { size: 15, color: '#ffffff', stroke: MBK, life: 22 }); Sound.play('clack'); }
    F.mbRifts = mbRifts(F);
  }
  if (BT && BT.phase === 'fight' && !BT.cine) {
    if (F.mbUpT > 0) {
      F.mbUpT--; BT.tilt = (F.pid === 1 ? 1 : -1) * 0.07; BT.tiltBy = F;
      if (F.T % 5 === 0 && !F.hidden) mbConfetti(F.x, F.y - 150, 1, 1.5);
      if (F.mbUpT === 0) FX.wtext(F.x, F.y - 230, 'right side up', { size: 14, color: '#c8c0e0', stroke: MBK, life: 24 });
    } else if (BT.tiltBy === F) { BT.tilt = 0; BT.tiltBy = null; }
  }
};
MOBIUS.introFx = F => { mbConfetti(F.x, F.y - 140, 18, 4); Sound.play('boing'); };
MOBIUS.drawBehind = (g, F) => {
  if (!(F.mbUpT > 0)) return;
  // UPSIDE DOWN: a checkered dream floor creeps over the stage floor
  const k = Math.min(1, F.mbUpT / 30, (MB_CFG.upside - F.mbUpT + 1) / 20);
  g.save(); g.globalAlpha = 0.22 * k;
  for (let i = -2; i < 26; i++) { g.fillStyle = i % 2 ? MBV : MBT; g.beginPath(); const x = i * 90 - 60; g.moveTo(x, GROUND + 6); g.lineTo(x + 90, GROUND + 6); g.lineTo(x + 130, GROUND + 120); g.lineTo(x + 30, GROUND + 120); g.closePath(); g.fill(); }
  g.restore();
};
// ------------------------------- projectiles -------------------------------
EXTRA_PROJ.mbBolt = {   // WINK BOLT: flies straight, then changes direction ONCE toward the foe
  update(p) {
    if (!p.turned && p.t >= p.turnAt) {
      p.turned = 1; const O = p.owner.opp; if (!O) return;
      const dx = O.x - p.x, dy = (O.y - 100 * O.s) - p.y, L = Math.hypot(dx, dy) || 1;
      if (Math.sign(dx) === Math.sign(p.vx) || Math.abs(dx) > 30) { p.vx = dx / L * 12; p.vy = dy / L * 12; }
      mbConfetti(p.x, p.y, 4, 2); Sound.play('tick', 0.6);
    }
    if (p.t % 2 === 0) FX.p({ type: 'spark', x: p.x, y: p.y, vx: -p.vx * 0.1, vy: -p.vy * 0.1, life: 10, size: 2.5, color: p.t % 4 ? MBT : MBV, add: true });
    if (p.y > GROUND - 10) p.dead = true;
  },
  draw(g, p) {
    g.save(); g.translate(p.x, p.y); g.rotate(p.t * 0.2);
    g.fillStyle = MBP; g.strokeStyle = MBK; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 15, 11, 0, 0, TAU); g.fill(); g.stroke();
    // a winking little mask
    g.strokeStyle = MBK; g.lineWidth = 2; g.beginPath(); g.moveTo(-8, -2); g.lineTo(-2, -2); g.stroke(); mbSpiral(g, 5, -2, 4, 1.5, p.t * 0.3, MBT, 1.5);
    g.beginPath(); g.moveTo(-7, 4); g.quadraticCurveTo(0, 9, 7, 4); g.stroke();
    g.restore();
  },
};
EXTRA_PROJ.mbRift = {   // RIFT: a hovering portal (max 3). Touch = zap. Foe hits / projectiles break it.
  update(p) { const F = p.owner; p.dmg = F.mbUpT > 0 ? MB_CFG.riftDmg * 2 : MB_CFG.riftDmg; if (p.t % 9 === 0) FX.p({ type: 'spark', x: p.x + rand(-18, 18), y: p.y + rand(-34, 34), vx: 0, vy: -0.4, life: 16, size: 2, color: MBT, add: true }); },
  delay(p) { },
  draw(g, p) {
    const k = p.delay > 0 ? 1 - p.delay / p.delay0 : Math.min(1, p.life / 30), T = p.t, up = p.owner.mbUpT > 0;
    g.save(); g.translate(p.x, p.y); g.scale(k, k);
    g.globalCompositeOperation = 'lighter';
    const gr = g.createRadialGradient(0, 0, 4, 0, 0, 46); gr.addColorStop(0, up ? 'rgba(255,255,255,0.9)' : 'rgba(180,160,255,0.8)'); gr.addColorStop(0.6, 'rgba(42,208,192,0.35)'); gr.addColorStop(1, 'rgba(42,208,192,0)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 34, 52, 0, 0, TAU); g.fill();
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = MBK; g.beginPath(); g.ellipse(0, 0, 18, 34, 0, 0, TAU); g.fill();
    g.save(); g.scale(1, 1.8); mbSpiral(g, 0, 0, 15, 2.5, -T * 0.15, up ? '#ffffff' : MBT, 2); g.restore();
    g.strokeStyle = MBV; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, 20, 37, 0, 0, TAU); g.stroke();
    g.restore();
  },
};
EXTRA_PROJ.mbFrame = {   // DELAYED REALITY: an empty picture frame where the foe stood; reality catches up 45 f later
  delay(p) { },
  update(p) { if (!p.fired) { p.fired = 1; FX.flashScreen('#e8e0ff', 4, 0.25); Sound.play('snap'); FX.shakeIt(6); mbShards(p.x, p.y, 10); } },
  draw(g, p) {
    const k = p.delay > 0 ? 1 - p.delay / p.delay0 : 1, x = p.x - 56, y = p.y - 110;
    g.save();
    g.globalAlpha = p.delay > 0 ? 0.35 + 0.5 * k : Math.max(0, p.life / 10);
    g.strokeStyle = MBV; g.lineWidth = 9; g.strokeRect(x, y, 112, 220);
    g.strokeStyle = MBT; g.lineWidth = 3; g.strokeRect(x + 6, y + 6, 100, 208);
    if (p.delay > 0) { g.fillStyle = `rgba(42,208,192,${0.12 + 0.2 * k})`; g.fillRect(x + 6, y + 6, 100, 208); g.fillStyle = '#ffffff'; g.font = `900 22px ${FONT_JP}`; g.textAlign = 'center'; g.fillText(String(Math.ceil(p.delay / 15)), p.x, y - 10); }
    else { g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(x + 6, y + 6, 100, 208); }
    g.restore();
  },
};
EXTRA_PROJ.mbBang = {   // BIG WEIRD BANG: one rift bursts
  update(p) { if (!p.fired) { p.fired = 1; FX.ring(p.x, p.y, MBT, 10, p.w * 0.7, 16, 6, 0.3); FX.ring(p.x, p.y, '#ffffff', 6, p.w * 0.5, 12, 3, 0.3); mbConfetti(p.x, p.y, 16, 6); FX.shakeIt(8); Sound.play('explosion'); } },
  draw(g, p) {
    const k = 1 - p.life / p.max;
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - k;
    const gr = g.createRadialGradient(p.x, p.y, 4, p.x, p.y, p.w * 0.6); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.4, 'rgba(184,154,255,0.8)'); gr.addColorStop(1, 'rgba(42,208,192,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, p.w * (0.35 + 0.3 * k), 0, TAU); g.fill(); g.restore();
  },
};
function mbPlaceRift(F, x, y) {
  const live = mbRifts(F);
  if (live.length >= MB_CFG.rifts) { const old = live[0]; old.dead = true; mbShards(old.x, old.y, 6); }
  const p = BT.spawn({ owner: F, kind: 'mbRift', x: clamp(x, 60, STAGE_W - 60), y, vx: 0, w: 46, h: 80, delay: 10, delay0: 10, life: MB_CFG.riftLife, hits: 1, persist: true,
    dmg: MB_CFG.riftDmg, hs: 22, bs: 10, kb: 4, str: 1, clash: 1, type: 'mid', color: MBT, srcKey: 'sp1f', projOnHit: true,
    onHit(A, D) { this.dead = true; A.mbStats.zaps++; mbConfetti(this.x, this.y, 10, 4); Sound.play('rift'); } });
  F.mbRifts = mbRifts(F).concat([p]); F.mbStats.rifts++; mbGain(F, MB_CFG.gainRift);
  return p;
}
// ---------------------------------- moves ----------------------------------
MOBIUS.moves = Object.assign(baseNormals({ dmg: 0.92, spd: 0, rng: 1.1 }), {
  sp1: {
    name: 'WINK BOLT', jp: 'ウインク弾', desc: 'Throws a little winking mask. It flies straight, then changes direction ONCE toward the foe (after 20 frames) — it can curve down onto crouchers or up at jumpers.', special: 1, lvl: 4,
    poses: ['cast_w', 'cast'], st: 12, act: 1, rec: 20, cd: 70, sfx: 'whoosh',
    spawn: { f: 12, fn(F) { const h = F.handW('f'); BT.spawn({ owner: F, kind: 'mbBolt', x: h[0] + F.facing * 16, y: F.y - 130 * F.s, vx: F.facing * 9, vy: 0, w: 34, h: 30, life: 110, turnAt: 20, hits: 1, dmg: 58, hs: 20, bs: 12, kb: 5, str: 2, clash: 1, color: MBT }); } },
  },
  sp1f: {
    name: 'RIFT SEED', jp: '裂け目', desc: 'Opens a RIFT in the air 240 px ahead (max 3, the oldest closes). A foe who touches a rift gets zapped. Foe attacks or projectiles break rifts. +5 WEIRD.', special: 1, lvl: 4,
    poses: ['point', 'point'], st: 10, act: 1, rec: 16, cd: 75, sfx: 'rift',
    spawn: { f: 10, fn(F) { mbPlaceRift(F, F.x + F.facing * 240, Math.min(F.y, GROUND) - 120); mbConfetti(F.x + F.facing * 240, F.y - 120, 8, 3); } },
  },
  counter: {
    name: 'MIRROR DOUBLE', jp: '鏡の分身', desc: 'Decoy stance (f3–20): the hit shatters a porcelain double, while Mobius reappears BEHIND the attacker and lashes with his tail. Projectiles are only absorbed. Grabs beat it.', special: 1, lvl: 4,
    counter: 1, counterNoGrab: 1, poses: ['mirror', 'mirror'], st: 2, act: 18, rec: 24, cd: 150, sfx: 'block',
    onCounter(F, A, proj) {
      F.mbStats.mirrors++; mbShards(F.x, F.y - 110, 14); Sound.play('poof'); mbGain(F, 8);
      FX.wtext(F.x, F.y - 230, 'WRONG ONE!', { size: 18, color: '#ffffff', stroke: MBV, life: 26 });
      if (proj) return;
      const dir = A.x > F.x ? 1 : -1;
      F.x = clamp(A.x + dir * 85, 60, STAGE_W - 60); F.facing = A.x > F.x ? 1 : -1; F.afterimage = 10;
      F.startMove('doubleLash', true);
    },
  },
  doubleLash: {
    name: 'TAIL LASH', jp: '尾打ち', followup: 1, lvl: 4.5, poses: ['fold', 'lash'], st: 4, act: 5, rec: 18, dmg: 90, hs: 30, bs: 12, kb: 7, kd: 1, hb: { x: -10, y: -150, w: 130, h: 140 }, str: 3, sfx: 'kick', shake: 6,
    onHit(A, D) { mbConfetti(D.x, D.y - 100, 10, 4); },
  },
  sp2: {
    name: 'FOLD SPACE', jp: '空間折り', desc: 'Folds space: he vanishes and reappears inside his NEWEST RIFT (the rift stays). Without a rift he appears right behind the foe. The fold pops on exit and hits.', special: 1, lvl: 4,
    poses: ['fold', 'laugh'], st: 10, act: 5, rec: 20, cd: 110, dmg: 50, hs: 24, bs: 10, kb: 5, hb: { x: -60, y: -190, w: 150, h: 190 }, invuln: [1, 14], str: 2, sfx: 'teleport',
    poseFn(F, f) { return f <= 10 ? 'fold' : 'laugh'; },
    tick(F, f, O) {
      if (f === 2) { mbConfetti(F.x, F.y - 110, 10, 3); }
      if (f === 6) F.hidden = true;
      if (f === 9) {
        const live = mbRifts(F), r = live[live.length - 1];
        if (r) { F.x = r.x; F.y = Math.min(GROUND, r.y + 120); if (F.y < GROUND) { F.onGround = false; F.vy = 0; } }
        else { const side = Math.sign(F.x - O.x) || -O.facing; F.x = clamp(O.x - side * 90, 60, STAGE_W - 60); }
        F.facing = O.x > F.x ? 1 : -1; F.hidden = false; F.mbStats.folds++; mbConfetti(F.x, F.y - 110, 12, 4); Sound.play('poof');
      }
    },
  },
  sp2f: {
    name: 'DELAYED REALITY', jp: '遅れた現実', desc: 'Frames the spot where the foe stands right now. 45 frames later reality catches up: the frame strikes there (knockdown). Great for setups and to lock down a spot.', special: 1, lvl: 4,
    poses: ['frame_w', 'frame'], st: 14, act: 1, rec: 22, cd: 160, sfx: 'click',
    spawn: { f: 14, fn(F, O) { BT.spawn({ owner: F, kind: 'mbFrame', x: O.x, y: GROUND - 110, vx: 0, w: 112, h: 220, delay: MB_CFG.frameDelay, delay0: MB_CFG.frameDelay, life: 10, hits: 1, persist: true, dmg: 110, hs: 30, bs: 14, kb: 4, kd: 1, str: 3, clash: 0, type: 'mid', color: MBV }); } },
  },
  sp2d: {
    name: 'BIG WEIRD BANG', jp: '大変なドカン', desc: 'Snaps his fingers: ALL rifts explode at once (they launch). Without rifts, a small pop around himself. In UPSIDE DOWN every blast deals double damage.', special: 1, lvl: 4,
    poses: ['bang_w', 'bang'], st: 16, act: 1, rec: 22, cd: 150, sfx: 'snap',
    spawn: { f: 16, fn(F) {
      const live = mbRifts(F), up = F.mbUpT > 0 ? 2 : 1;
      const blast = (x, y, w, dmg) => BT.spawn({ owner: F, kind: 'mbBang', x, y, vx: 0, w, h: w, life: 10, hits: 1, persist: true, dmg, hs: 30, bs: 12, kb: 6, launch: -9, str: 3, clash: 0, type: 'mid', color: MBT });
      if (live.length) { for (const r of live) { blast(r.x, r.y, 180, MB_CFG.bangDmg * up); r.dead = true; } F.mbStats.bangs++; FX.wtext(F.x, F.y - 230, live.length >= 3 ? 'BIG WEIRD BANG!!' : 'BANG!', { size: 22, color: '#ffffff', stroke: MBV, life: 30 }); }
      else blast(F.x + F.facing * 40, F.y - 100, 140, 40 * up);
      F.mbRifts = [];
    } },
  },
  ult: {
    name: 'NIGHTMARE CARNIVAL', jp: '悪夢のカーニバル', desc: 'Ultimate. The stage turns into a dream carnival: the foe is spun on a carousel of laughing masks, popped by a giant jack-in-the-box, the world flips upside down, and a rift swallows and spits them out.', ult: 1, lvl: 6, cost: 100,
    poses: ['cast_w', 'cast'], st: 6, act: 6, rec: 50, dmg: 0.01, hs: 40, bs: 20, kb: 1, hb: { x: 0, y: -220, w: 200, h: 220 }, invuln: [0, 10], str: 3, sfx: 'glitch',
    onHit(F, D) { D.hp = Math.min(D.maxHp, D.hp + (D.lastDmg || 0)); D.comboDmg -= D.lastDmg || 0; BT.startCine(F, D, CINE.mobius, { zoom: 1.25 }); return true; },
  },
});
(() => {
  const M = MOBIUS.moves;
  Object.assign(M.L, { name: 'Sleeve Flick' });
  Object.assign(M.M, { name: 'Sleeve Whip', poses: ['cast_w', 'cast'] });
  Object.assign(M.H, { name: 'Tail Lash', poses: ['fold', 'lash'] });
  Object.assign(M.cL, { name: 'Low Poke' });
  Object.assign(M.cM, { name: 'Smoke Sweep' });
  Object.assign(M.cH, { name: 'Spin Sweep' });
  Object.assign(M.jH, { name: 'Falling Jest' });
  Object.assign(M.LH, { name: 'Jack Pop', poses: ['bang_w', 'bang'] });
  Object.assign(M.FF, { name: 'Glide Poke', poses: ['dash', 'cast'] });
})();
MOBIUS.moves.sp1.__ai = { reach: 900, kind: 'proj', anti: false, st: 12, low: false, over: false };
MOBIUS.moves.sp1f.__ai = { reach: 900, kind: 'buff', anti: false, st: 10, low: false, over: false };
MOBIUS.moves.sp1f.cpuOk = F => mbRifts(F).length < 3 && Math.abs(F.opp.x - F.x) > 260;
MOBIUS.moves.counter.__ai = { reach: 160, kind: 'counter', anti: false, st: 2, low: false, over: false };
MOBIUS.moves.sp2.__ai = { reach: 900, kind: 'melee', anti: false, st: 10, low: false, over: false };
MOBIUS.moves.sp2.cpuOk = F => mbRifts(F).some(r => Math.abs(r.x - F.opp.x) < 120) || Math.abs(F.opp.x - F.x) < 300;
MOBIUS.moves.sp2f.__ai = { reach: 900, kind: 'proj', anti: false, st: 14, low: false, over: false };
MOBIUS.moves.sp2d.__ai = { reach: 900, kind: 'buff', anti: false, st: 16, low: false, over: false };
MOBIUS.moves.sp2d.cpuOk = F => mbRifts(F).some(r => Math.abs(r.x - F.opp.x) < 110 && Math.abs(r.y - (F.opp.y - 100)) < 140);
MOBIUS.combos = [
  { name: 'Tail Lash', notation: 'L → M → H', seq: ['L', 'M', 'H'] },
  { name: 'Wink Bolt', notation: 'L → M → H → SP1 (Wink Bolt)', seq: ['L', 'M', 'H', 'sp1'] },
  { name: 'Fold Space', notation: 'L → M → SP2 (Fold Space)', seq: ['L', 'M', 'sp2'] },
  { name: 'Nightmare Carnival', notation: 'L → M → SP1+SP2 (Ultimate)', seq: ['L', 'M', 'ult'], meter: 1 },
];
MOBIUS.applyTrial = (A, tr) => { if (tr && tr.meter) A.meter = 100; };
MOBIUS.drawHand = (g, F, side, t) => {
  const up = F.mbUpT > 0, n = mbRifts(F).length;
  xpPanel(g, F, side, t, {
    col: up ? MBT : '#b89aff', col2: '#ffffff', icon: '', flash: up,
    title: up ? 'WEIRD · UPSIDE DOWN' : 'WEIRD',
    sub: up ? `${Math.ceil(F.mbUpT / 60)} s · rifts deal double` : 'special hits · rifts · at 100: UPSIDE DOWN',
    k: up ? F.mbUpT / MB_CFG.upside : F.weirdShow / MB_CFG.max, label: up ? 'UPSIDE DOWN' : `WEIRD ${Math.round(F.weird)}`,
    pips: [n, MB_CFG.rifts, 'RIFTS'],
    badges: [['sp1', 'S1|BOLT'], ['sp1f', '↓→S1|RIFT'], ['counter', '↓←S1|MIRROR'], ['sp2', 'S2|FOLD'], ['sp2f', '↓→S2|FRAME'], ['sp2d', '↓↓S2|BANG']],
  });
  const pw = 330, x0 = side > 0 ? 40 : W - 40 - pw, ix = side > 0 ? x0 + 33 : x0 + pw - 33, iy = 560 + 32;
  mbSpiral(g, ix - 10, iy + 4, 13, 2, t * 0.08, up ? '#ffffff' : MBT, 2.5);
};
MOBIUS.howTo = {
  title: 'MOBIUS',
  draw(g) {
    xpHowTo(g, 'MOBIUS — THE DREAM JESTER', '#b89aff', [
      ['WEIRD', 'Special hits +6, each rift +5. At 100: UPSIDE DOWN for 6 s — the world tilts, rifts and Big Bang deal double. (Your controls never flip.)'],
      ['SP1', 'Wink Bolt — a mask projectile that changes direction once toward the foe.'],
      ['↓→ SP1', 'Rift Seed — opens a rift 240 px ahead (max 3). Touch = zap. Foe hits break it.'],
      ['↓← SP1', 'Mirror Double — the hit shatters a decoy; he appears behind the attacker and lashes.'],
      ['SP2', 'Fold Space — teleport into your newest rift (or behind the foe) with a pop hit.'],
      ['↓→ SP2', 'Delayed Reality — frames the foe\'s spot; it strikes 45 frames later.'],
      ['↓↓ SP2', 'Big Weird Bang — every rift explodes and launches.'],
    ], 'Fragile (900 HP) — keep them guessing. Ultimate (SP1+SP2): NIGHTMARE CARNIVAL.');
  },
};
CHARS.push(MOBIUS);
finalizeMoves(MOBIUS);
