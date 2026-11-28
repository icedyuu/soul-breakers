// ============================ HAUNTED FOUR — THE GOLDEN SPRINGLOCK (shared ultimate cinematic) ============================
// Same timeline, damage and look for all four forms. The animatronic freezes, its eyes glow, it sinks into the dark →
// silence, a faint mechanical tick → four ghost children fade in around the foe (bear / rabbit / chicken / fox masks),
// closing in → an empty golden rabbit suit (an ORIGINAL design: one bent ear, stitched patches, teal bow tie, heart plate)
// stands behind the foe → the ghosts restrain them and push them inside → the suit closes → click… click… (camera cuts,
// distortion) → SNAP (white flash, freeze) → the suit stands still, its eyes light up, a last creak, it falls to its
// knees → it crumbles into golden dust, the foe drops out, the animatronic is back. Stylized horror, no gore.
// Scripted by frame number only (no randomness), so it replays exactly online.
const HF_ULTT = { glow: 10, fade: 30, gone: 60, ghosts: [70, 84, 98, 112], close: 126, suit: 146, restrain: 172, push: 186, inside: 208,
  clicks: [222, 236, 248, 258, 266, 272], snap: 286, still: 300, eyes: 310, creak: 326, kneel: 334, dust: 356, back: 362, end: 384 };
const HF_GHOSTS = [   // kind, side (±1 relative to the foe, along the attacker's facing), start / close offsets, tint
  { k: 'bear', side: -1, x0: 170, x1: 62, col: '#ffc24a' }, { k: 'rabbit', side: 1, x0: 200, x1: 70, col: '#a77bff' },
  { k: 'chicken', side: -1, x0: 110, x1: 30, col: '#ffd23a', fy: -26 }, { k: 'fox', side: 1, x0: 130, x1: 34, col: '#ff3a3a', fy: -26 },
];
// the golden suit: an original springlock rabbit costume (drawn with the normal rig)
const HF_SUIT = Object.create(HAUNTED);
Object.assign(HF_SUIT, {
  id: 'hfsuit', formId: 'suit', name: 'GOLDEN SUIT', _art: null, _rc: null, noEar: true, chibi: true, dims: { ...CHIBI_DIMS }, drawBoot: hfFoot, drawCustom: null, scale: 1.08,
  build: { arm: 1.16, leg: 1.08, torso: 1.22 },
  colors: { skin: '#d8a840', lid: '#b88a2a', top: '#d8a840', uarm: '#d8a840', farm: '#d8a840', hand: '#d8a840', leg: '#d8a840', foot: '#b88a2a', pad: '#f0d080',
    belly: '#f0d080', muzzle: '#f0d890', earIn: '#c89030', tie: '#2aa8a0', accent: '#ffd860', eye: '#ffd860', eyeHot: '#ffffff', iris: '#0a0806', nose: '#6a3a1a', sclera: '#14100a', belt: null, cuff: null, male: 1 },
  poses: { ...HF_POSES, open: { t: -0.05, hd: -0.15, fa1: 1.3, fa2: 1.3, ba1: 1.2, ba2: 1.2, fl1: 0.3, bl1: -0.3 }, kneel: POSES.kneel || { t: 0.4, hd: 0.5 } },
  stance: { t: 0.04, hd: 0.3, fa1: 0.12, fa2: 0.2, ba1: 0.1, ba2: 0.18, fl1: 0.2, fl2: 0.04, bl1: -0.2, bl2: -0.1 },
  hairBack(g, r, c, R) {   // one tall ear, one bent at the hinge
    g.save(); g.translate(-0.45 * r, -0.7 * r); g.rotate(-0.38);
    g.beginPath(); g.ellipse(0, -0.7 * r, 0.24 * r, 0.76 * r, 0, 0, TAU); if (!R.mono) { g.strokeStyle = OUTLINE; g.lineWidth = R.ol * 2; g.stroke(); } g.fillStyle = R.mono || c.skin; g.fill();
    if (!R.mono) { g.fillStyle = c.earIn; g.beginPath(); g.ellipse(0, -0.7 * r, 0.12 * r, 0.6 * r, 0, 0, TAU); g.fill(); }
    g.restore();
    g.save(); g.translate(0.12 * r, -0.86 * r); g.rotate(-0.1);
    g.beginPath(); g.ellipse(0, -0.42 * r, 0.24 * r, 0.46 * r, 0, 0, TAU); if (!R.mono) { g.strokeStyle = OUTLINE; g.lineWidth = R.ol * 2; g.stroke(); } g.fillStyle = R.mono || c.skin; g.fill();
    g.translate(0, -0.82 * r); g.rotate(1.4);
    g.beginPath(); g.ellipse(0, -0.3 * r, 0.22 * r, 0.36 * r, 0, 0, TAU); if (!R.mono) { g.strokeStyle = OUTLINE; g.lineWidth = R.ol * 2; g.stroke(); } g.fillStyle = R.mono || c.skin; g.fill();
    g.restore();
  },
  hairFront(g, r, c, R) { if (R.mono) return; g.strokeStyle = '#6a4a1a'; g.lineWidth = 0.035 * r; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo((-0.5 + i * 0.12) * r, -0.5 * r); g.lineTo((-0.46 + i * 0.12) * r, -0.38 * r); g.stroke(); } },
  neckWear(g, sk, p, c, R) { hfBowtie(g, sk, c.tie, R, 1.1); },
  torsoDetail(g, L, bw, c, R, o) {
    g.fillStyle = c.belly; g.beginPath(); g.ellipse(2 * bw, -L * 0.42, 9 * bw, L * 0.36, 0, 0, TAU); g.fill();
    // stitched patches
    g.fillStyle = '#c0922e'; g.fillRect(-11 * bw, -L * 0.8, 7 * bw, 8); g.strokeStyle = '#6a4a1a'; g.lineWidth = 0.8; g.setLineDash([2, 2]); g.strokeRect(-11 * bw, -L * 0.8, 7 * bw, 8); g.setLineDash([]);
    // heart-shaped chest plate with a keyhole
    g.fillStyle = '#b8323a'; g.beginPath(); const hx = 4 * bw, hy = -L * 0.7; g.moveTo(hx, hy + 6); g.bezierCurveTo(hx - 8, hy, hx - 5, hy - 7, hx, hy - 3); g.bezierCurveTo(hx + 5, hy - 7, hx + 8, hy, hx, hy + 6); g.fill();
    g.fillStyle = '#1a0a08'; g.fillRect(hx - 0.8, hy - 2, 1.6, 4);
    // springlock latches along the side
    for (let i = 0; i < 4; i++) { g.fillStyle = HF_ENDO; g.fillRect(9 * bw, -L * (0.22 + i * 0.18), 4, 5); }
  },
  shoulderOver(g, sk, p, c, R) { if (R.mono) return; hfBolt(g, sk.fe[0], sk.fe[1], 3, R); hfBolt(g, sk.fk[0], sk.fk[1], 3.2, R); },
  weaponFront: null, weaponBack: null, drawSkirt: null,
});
HF_SUIT.faceFn = hfFace('rabbit');

// a ghost child: soft silhouette with a mask hint of "their" animatronic, two white eyes
function hfGhost(g, x, y, s, a, G, T) {
  if (a <= 0.01) return;
  g.save(); g.translate(x, y); g.scale(s, s);
  const bob = Math.sin(T * 0.06 + x * 0.01) * 4;
  g.translate(0, bob);
  g.globalAlpha = a * 0.35; g.globalCompositeOperation = 'lighter';
  const halo = g.createRadialGradient(0, -60, 4, 0, -60, 70); halo.addColorStop(0, G.col); halo.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = halo; g.fillRect(-70, -130, 140, 140);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = a * 0.78;
  g.fillStyle = 'rgba(214,228,255,0.9)'; g.strokeStyle = G.col; g.lineWidth = 2;
  // body: a small child in a long shirt, fading out at the bottom
  const bg = g.createLinearGradient(0, -70, 0, 0); bg.addColorStop(0, 'rgba(214,228,255,0.95)'); bg.addColorStop(1, 'rgba(214,228,255,0)');
  g.fillStyle = bg; g.beginPath(); g.moveTo(-14, -62); g.quadraticCurveTo(-20, -20, -16, 0); g.lineTo(16, 0); g.quadraticCurveTo(20, -20, 14, -62); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(214,228,255,0.6)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-13, -56); g.lineTo(-24, -34); g.moveTo(13, -56); g.lineTo(24, -36); g.stroke();
  // head + mask ears
  g.fillStyle = 'rgba(224,234,255,0.95)'; g.strokeStyle = G.col; g.lineWidth = 2;
  const ear = (pts) => { g.beginPath(); pts.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.closePath(); g.fill(); g.stroke(); };
  if (G.k === 'bear') { for (const ex of [-12, 12]) { g.beginPath(); g.arc(ex, -96, 7, 0, TAU); g.fill(); g.stroke(); } }
  else if (G.k === 'rabbit') { for (const ex of [-7, 7]) { g.beginPath(); g.ellipse(ex, -112, 5, 16, ex * 0.02, 0, TAU); g.fill(); g.stroke(); } }
  else if (G.k === 'fox') { ear([[-16, -88], [-12, -110], [-4, -94]]); ear([[16, -88], [12, -110], [4, -94]]); }
  else { for (const [ex, a2] of [[-5, -0.3], [0, 0], [5, 0.3]]) { g.save(); g.translate(ex, -96); g.rotate(a2); ear([[-2.5, 0], [0, -12], [2.5, 0]]); g.restore(); } }
  g.beginPath(); g.arc(0, -78, 18, 0, TAU); g.fill(); g.stroke();
  // eyes: dark hollows with white pinpoints
  g.globalAlpha = a; g.fillStyle = '#0a0814'; g.beginPath(); g.ellipse(-6, -80, 4, 5.5, 0, 0, TAU); g.ellipse(6, -80, 4, 5.5, 0, 0, TAU); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(-6, -80, 1.4, 0, TAU); g.arc(6, -80, 1.4, 0, TAU); g.fill();
  g.restore();
}
function hfHash(n) { n = (n ^ 61) ^ (n >>> 16); n = Math.imul(n, 9); n ^= n >>> 4; n = Math.imul(n, 0x27d4eb2d); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; }

CINE.hfGolden = function (A, D, f, c) {
  const U = HF_ULTT, dir = c.dir || A.facing;
  if (f === 1) {
    A.x = clamp(A.x, 240, STAGE_W - 240); D.x = clamp(A.x + A.facing * 170, 160, STAGE_W - 160); D.y = GROUND; A.y = GROUND; D.facing = -A.facing;
    c.dir = A.facing; c.ax = A.x; c.maxF = U.end + 10; c.A = A; c.D = D; c.fg = hfGoldenFg; c.bg = null;
    c.zoom = 1.3; c.camX = (A.x + D.x) / 2; c.camY = GROUND - 160;
    c.suitX = clamp(D.x + A.facing * 84, 90, STAGE_W - 90); c.suitA = 0; c.suitPose = 'open'; c.suitShake = 0; c.suitEyes = 0; c.dust = 0;
    c.ghostA = [0, 0, 0, 0]; c.gx = HF_GHOSTS.map(G => G.x0); c.aEyes = 0; c.glitch = 0; c.bars = 0; c.flash = 0; c.lock = 0;
    A.forcePose = 'stance'; D.forcePose = 'stance'; A.hfGlow = true; FX.darkTarget = 0.45;
    Sound.play('servo');
    for (const p of BT.projs) if (p.owner === A) p.dead = true;   // the stage goes quiet: his cupcakes / waves vanish
  }
  c.bars = Math.min(1, c.bars + 0.05);
  // --- 1: it stops moving, the eyes glow, it sinks into the darkness ---
  if (f === U.glow) { A.forcePose = 'twitch'; Sound.play('staticHum'); c.aEyes = 1; }
  if (f >= U.glow && f < U.gone) { FX.darkTarget = lerp(0.45, 0.9, (f - U.glow) / (U.gone - U.glow)); c.zoom = lerp(c.zoom, 1.9, 0.05); c.camX = lerp(c.camX, A.x, 0.1); c.camY = lerp(c.camY, GROUND - 210, 0.1); }
  if (f === U.fade) { A.forcePose = 'slump'; Sound.play('creak'); }
  if (f === U.gone) { A.hidden = true; FX.p({ type: 'smoke', x: A.x, y: A.y - 100, vx: 0, vy: -0.3, life: 40, size: 30, grow: 0.3, color: 'rgba(10,6,16,0.7)', add: false }); Sound.play('springClick', 0.35); }
  if (f > U.gone) c.aEyes = Math.max(0, c.aEyes - 0.06);
  // --- 2: silence, then the four ghost children appear around the foe ---
  if (f > U.gone && f < U.suit) { c.zoom = lerp(c.zoom, 1.45, 0.05); c.camX = lerp(c.camX, D.x, 0.06); c.camY = lerp(c.camY, GROUND - 150, 0.06); D.forcePose = { base: 'stance', hd: Math.sin(f * 0.09) * 0.45, t: -0.08 }; }
  U.ghosts.forEach((g0, i) => { if (f === g0) Sound.play('whisper'); if (f >= g0) c.ghostA[i] = Math.min(1, c.ghostA[i] + 0.025); });
  if (f >= U.close && f < U.push) HF_GHOSTS.forEach((G, i) => { c.gx[i] = lerp(c.gx[i], G.x1, 0.05); });
  // --- 3: the golden suit, the restraint, the push ---
  if (f === U.suit) { Sound.play('creak'); Sound.play('springClick', 0.5); FX.flashScreen('#3a2a08', 8, 0.3); }
  if (f >= U.suit) c.suitA = Math.min(1, c.suitA + 0.05);
  if (f >= U.suit && f < U.inside) { c.zoom = lerp(c.zoom, 1.35, 0.06); c.camX = lerp(c.camX, (D.x + c.suitX) / 2, 0.08); }
  if (f === U.restrain) { D.forcePose = 'hit'; FX.shakeIt(8); Sound.play('ghostBreath'); }
  if (f > U.restrain && f < U.push) D.forcePose = (f >> 2) % 2 ? 'hit' : 'hit2';
  if (f >= U.push && f < U.inside) {
    const t = (f - U.push) / (U.inside - U.push);
    D.x = lerp(D.x, c.suitX, 0.12); D.forcePose = 'airhit';
    HF_GHOSTS.forEach((G, i) => { c.gx[i] = lerp(c.gx[i], G.side < 0 ? 20 : -10, 0.1); });
    if (f % 6 === 0) Sound.play('ghostBreath');
    c.glitch = 0.3 * t;
  }
  if (f === U.inside) { D.hidden = true; D.x = c.suitX; c.suitPose = 'stance'; Sound.play('slam'); Sound.play('springClick'); FX.shakeIt(10); FX.flashScreen('#000000', 6, 0.6); c.lock = 1; }
  // --- 4: click... click... (sudden camera cuts, distortion) ---
  U.clicks.forEach((cf, i) => {
    if (f === cf) {
      Sound.play('springClick'); BT.scriptHit(A, D, 22, { str: 2, sfx: 'hit' }); c.suitShake = 8; c.lock = i + 2; FX.shakeIt(6);
      const close = i % 2 === 0, cam = BT.cam;   // hard cut: snap the camera, no easing
      c.zoom = close ? 2.5 : 1.5; c.camX = c.suitX + (close ? dir * 6 : 0); c.camY = close ? GROUND - 205 : GROUND - 150;
      cam.z = c.zoom; cam.x = c.camX; cam.y = c.camY;
      c.glitch = 0.6 + i * 0.06;
      FX.wtext(c.suitX + rand(-40, 40), GROUND - 260 - i * 8, '*click*', { size: 20 + i * 2, color: '#ffd860', stroke: '#1a0a04', life: 24 });
    }
  });
  if (f > U.inside && f < U.snap) c.glitch = Math.max(0.15, c.glitch - 0.03);
  if (c.suitShake > 0) c.suitShake--;
  // --- 5: SNAP ---
  if (f === U.snap) {
    Sound.play('springSnap'); Sound.play('impactBig'); BT.scriptHit(A, D, 100, { str: 4, sfx: 'slam' });
    FX.flashScreen('#ffffff', 10, 0.9); FX.impactFrame(4); FX.shakeIt(22); BT.hitstop = Math.max(BT.hitstop, 12); c.glitch = 1; c.suitShake = 14; c.lock = 9;
    c.zoom = 2.9; c.camX = c.suitX + dir * 6; c.camY = GROUND - 210; BT.cam.z = c.zoom; BT.cam.x = c.camX; BT.cam.y = c.camY;
    FX.wtext(c.suitX, GROUND - 300, 'SNAP', { size: 70, color: '#ffffff', stroke: '#b8323a', life: 50, vy: -0.2 });
  }
  // --- 6: stillness, the eyes light up, it falls to its knees ---
  if (f > U.snap) c.glitch = Math.max(0, c.glitch - 0.04);
  if (f >= U.still && f < U.dust) { c.zoom = lerp(c.zoom, 1.7, 0.05); c.camY = lerp(c.camY, GROUND - 170, 0.05); }
  if (f === U.eyes) { Sound.play('staticHum'); }
  if (f >= U.eyes) c.suitEyes = Math.min(1, c.suitEyes + 0.06);
  if (f === U.creak) Sound.play('creak');
  if (f === U.kneel) { c.suitPose = 'kneel'; Sound.play('slam', 0.7); FX.dust(c.suitX, GROUND, 10); FX.shakeIt(8); }
  // --- 7: the suit crumbles, the foe drops out, the animatronic is back ---
  if (f >= U.dust) {
    c.dust = Math.min(1, c.dust + 0.06); c.suitA = Math.max(0, 1 - c.dust);
    if (f % 2 === 0) for (let i = 0; i < 3; i++) FX.p({ type: 'ember', x: c.suitX + rand(-34, 34), y: GROUND - rand(10, 190), vy: -rand(0.5, 2), vx: rand(-0.6, 0.6), life: 34, size: 2.6, color: i % 2 ? '#ffd860' : '#d8a840' });
    HF_GHOSTS.forEach((G, i) => { c.ghostA[i] = Math.max(0, c.ghostA[i] - 0.06); });
    c.zoom = lerp(c.zoom, 1.25, 0.06); c.camX = lerp(c.camX, (c.ax + c.suitX) / 2, 0.06);
  }
  if (f === U.dust) { D.hidden = false; D.x = c.suitX; D.forcePose = 'down'; FX.darkTarget = 0.35; }
  if (f === U.back) {
    A.hidden = false; A.x = c.ax; A.facing = D.x > A.x ? 1 : -1; A.forcePose = 'twitch'; A.hfGlow = true;
    FX.p({ type: 'smoke', x: A.x, y: A.y - 100, vx: 0, vy: -0.3, life: 30, size: 26, grow: 0.3, color: 'rgba(10,6,16,0.6)', add: false });
    Sound.play('servo'); FX.wtext(A.x, A.y - 250, 'THEY ALWAYS COME BACK', { size: 24, color: '#ffffff', stroke: A.ch.colors.accent, life: 60 });
  }
  if (f === U.back + 10) A.forcePose = 'stance';
  if (f >= U.end) { FX.darkTarget = 0; A.hfGlow = false; BT.release(D, dir * 3, -6); return true; }
};
function hfGoldenFg(g, c) {
  const cam = BT && BT.cam; if (!cam) return;
  const T = c.f, A = c.A, D = c.D, dir = c.dir;
  g.save(); cam.apply(g);
  // the animatronic's eyes, left floating in the dark after it vanished
  if (c.aEyes > 0.02 && A.hidden) {
    const r = A.ch.dims.headR, e = toWorld(A.x, A.y, A.facing, A.s, A.pose, A.sk, ...headPt(A.sk, 0.46 * r, 0.06 * r));
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = c.aEyes; g.fillStyle = A.ch.colors.eye;
    g.beginPath(); g.arc(e[0], e[1], 3, 0, TAU); g.arc(e[0] + A.facing * 13, e[1] - 2, 2.2, 0, TAU); g.fill();
    g.globalAlpha = c.aEyes * 0.3; g.beginPath(); g.arc(e[0], e[1], 14, 0, TAU); g.fill(); g.restore();
  }
  // the golden suit (behind the foe until they are inside)
  if (c.suitA > 0.01) {
    const shake = c.suitShake > 0 ? Math.sin(T * 2.3) * c.suitShake * 0.4 : 0, sx = c.suitX + shake;
    const p = buildPose(HF_SUIT, c.suitPose === 'kneel' ? 'kneel' : c.suitPose === 'open' ? 'open' : 'stance');
    g.save(); g.globalAlpha = c.suitA;
    const pal = { ...HF_SUIT.colors, eyeGlow: c.suitEyes > 0.5 ? 1 : 0, sclera: c.suitEyes > 0.1 ? '#f2efe6' : '#14100a', eye: '#ffd860' };
    const sk = drawFigure(g, HF_SUIT, p, sx, GROUND, -dir, { pal, T, expr: 'normal' });
    // open back panel while it waits; latches while it closes
    if (c.suitPose === 'open') { const ch2 = toWorld(sx, GROUND, -dir, HF_SUIT.scale, p, sk, sk.hip[0], sk.hip[1] - 30); g.fillStyle = 'rgba(10,6,4,0.85)'; g.beginPath(); g.ellipse(ch2[0], ch2[1], 16, 28, 0, 0, TAU); g.fill(); }
    if (c.lock > 0 && c.suitA > 0.5) {
      for (let i = 0; i < Math.min(6, c.lock); i++) {
        const y = GROUND - 40 - i * 30, w = 30 - Math.abs(i - 2.5) * 2;
        g.strokeStyle = i === c.lock - 2 ? '#fff6c0' : '#8c919c'; g.lineWidth = 3; g.beginPath(); g.moveTo(sx - w, y); g.lineTo(sx - w + 8, y - 4); g.moveTo(sx + w, y); g.lineTo(sx + w - 8, y - 4); g.stroke();
      }
    }
    if (c.suitEyes > 0.02) {
      const r = HF_SUIT.dims.headR, e = toWorld(sx, GROUND, -dir, HF_SUIT.scale, p, sk, ...headPt(sk, 0.46 * r, 0.06 * r));
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = c.suitEyes * c.suitA * 0.5; g.fillStyle = '#ffd860'; g.beginPath(); g.arc(e[0], e[1], 16, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over';
    }
    g.restore();
  }
  // the four ghost children
  HF_GHOSTS.forEach((G, i) => {
    const a = c.ghostA[i]; if (a <= 0.01) return;
    const x = (c.dust > 0 ? c.suitX : D.x) + G.side * dir * c.gx[i], y = GROUND + (G.fy || 0);
    hfGhost(g, x, y, 1.0 + (G.fy ? -0.08 : 0), a, G, T + i * 40);
  });
  g.restore();
  // screen: letterbox, distortion bars and tint (deterministic hash, no RNG)
  const bh = 64 * c.bars; g.fillStyle = '#000'; g.fillRect(0, 0, W, bh); g.fillRect(0, H - bh, W, bh);
  if (c.glitch > 0.02) {
    g.save(); g.globalAlpha = 0.18 * c.glitch; g.fillStyle = '#ff2a4a'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) { const h0 = hfHash(T * 7 + i * 131); if (h0 > c.glitch) continue; const y = hfHash(T * 13 + i) * H, hh = 4 + hfHash(T + i * 7) * 22; g.globalAlpha = 0.25 * c.glitch; g.fillStyle = i % 2 ? '#2affe0' : '#ffd860'; g.fillRect(0, y, W, hh); }
    g.restore();
    g.save(); g.globalAlpha = 0.12 * c.glitch; g.fillStyle = '#000'; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 1); g.restore();   // scanlines
  }
}

// ============================ RARE OUTCOME: THE FORGOTTEN ONE (3 % of landed ults) ============================
// The ult starts exactly like the springlock (eyes glow, slump) but is cut off before the ghost children: a static zap,
// the music drops out, black → a GIANT worn golden bear face fills the screen (an ORIGINAL design: no hat, a torn right
// ear, a stitched seam, hollow black sockets with pin-prick lights, a hanging jaw) with shake, distortion and flicker →
// cut to black, a low drone → the lights come back. One hit = 50 % of the foe's MAX hp for the whole ult (incl. the
// first hit), applied once through the normal damage path (defence multipliers still count). Frame-scripted, no RNG.
const HF_GFT = { cut: 44, scare: 64, flick: [90, 91, 112, 113, 114, 128], fade: 146, drone: 152, back: 176, end: 196 };
let HF_GF_FACE = null;
function hfForgottenFace() {   // built once, 900 x 900, deterministic (hash, no RNG)
  if (HF_GF_FACE) return HF_GF_FACE;
  return (HF_GF_FACE = mkCanvas(900, 900, g => {
    const cx = 450, cy = 470, ink = '#1a0f04';
    const blot = (n, x0, y0, rx, ry, col, a0, a1, s0, s1) => { for (let i = 0; i < n; i++) {
      const a = hfHash(i * 7 + n) * TAU, d = Math.sqrt(hfHash(i * 13 + n * 3)), x = x0 + Math.cos(a) * rx * d, y = y0 + Math.sin(a) * ry * d;
      g.globalAlpha = a0 + hfHash(i * 31 + n) * (a1 - a0); g.fillStyle = col; g.beginPath(); g.ellipse(x, y, s0 + hfHash(i * 5) * s1, (s0 + hfHash(i * 11) * s1) * 0.7, hfHash(i) * 3, 0, TAU); g.fill(); } g.globalAlpha = 1; };
    const ear = (x, y, torn) => {
      g.fillStyle = '#b8892a'; g.strokeStyle = ink; g.lineWidth = 10; g.beginPath(); g.arc(x, y, 100, 0, TAU); g.fill(); g.stroke();
      g.fillStyle = '#6a4512'; g.beginPath(); g.arc(x + (x < cx ? 10 : -10), y + 12, 56, 0, TAU); g.fill();
      if (torn) {   // a torn notch with a few stitches
        g.fillStyle = '#000'; g.beginPath(); g.moveTo(x + 40, y - 96); g.lineTo(x + 14, y - 40); g.lineTo(x + 62, y - 50); g.lineTo(x + 92, y - 44); g.closePath(); g.fill();
        g.strokeStyle = '#2a1a08'; g.lineWidth = 5; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + 18 + i * 22, y - 30 - i * 4); g.lineTo(x + 30 + i * 22, y - 58 - i * 6); g.stroke(); }
      }
    };
    ear(cx - 255, 175, false); ear(cx + 255, 175, true);
    // head
    let gr = g.createRadialGradient(cx - 40, cy - 90, 40, cx, cy, 370); gr.addColorStop(0, '#f2c95a'); gr.addColorStop(0.55, '#cf9e34'); gr.addColorStop(1, '#6a4a14');
    g.fillStyle = gr; g.strokeStyle = ink; g.lineWidth = 14; g.beginPath(); g.ellipse(cx, cy, 345, 330, 0, 0, TAU); g.fill(); g.stroke();
    g.save(); g.beginPath(); g.ellipse(cx, cy, 338, 323, 0, 0, TAU); g.clip();
    blot(170, cx, cy, 330, 310, '#3a2406', 0.05, 0.22, 4, 16);     // grime
    blot(60, cx, cy, 320, 300, '#ffe9a0', 0.05, 0.16, 3, 9);       // worn highlights
    g.strokeStyle = 'rgba(40,24,6,0.35)'; g.lineWidth = 2;          // scratches
    for (let i = 0; i < 40; i++) { const x = cx + (hfHash(i * 3 + 1) - 0.5) * 600, y = cy + (hfHash(i * 5 + 2) - 0.5) * 560, l = 14 + hfHash(i * 9) * 40, a = hfHash(i * 17) * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    // shading toward the edges
    gr = g.createRadialGradient(cx, cy - 30, 200, cx, cy, 360); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(20,10,0,0.55)'); g.fillStyle = gr; g.fillRect(0, 0, 900, 900);
    g.restore();
    // the forehead seam
    g.strokeStyle = '#3a2408'; g.lineWidth = 6; g.beginPath(); g.moveTo(cx + 6, 150); g.quadraticCurveTo(cx - 8, 240, cx + 4, 330); g.stroke();
    g.lineWidth = 4; for (let i = 0; i < 7; i++) { const y = 162 + i * 25, x = cx + 2 - Math.sin(i * 0.7) * 6; g.beginPath(); g.moveTo(x - 14, y - 6); g.lineTo(x + 14, y + 6); g.stroke(); }
    // brows / sockets: hollow black, soft-edged, heavy lids drooping over them
    for (const s of [-1, 1]) {
      const ex = cx + s * 125, ey = 420;
      gr = g.createRadialGradient(ex, ey, 30, ex, ey, 112); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.62, 'rgba(0,0,0,0.98)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.beginPath(); g.ellipse(ex, ey, 112, 102, 0, 0, TAU); g.fill();
      g.fillStyle = '#000'; g.beginPath(); g.ellipse(ex, ey + 6, 76, 70, s * 0.08, 0, TAU); g.fill();
      g.fillStyle = '#a87a22'; g.strokeStyle = ink; g.lineWidth = 8;   // drooping lid plate
      g.beginPath(); g.ellipse(ex, ey - 44, 88, 50, s * -0.2, Math.PI * 1.04, Math.PI * 1.96); g.quadraticCurveTo(ex, ey - 40 + s * 6, ex - 86, ey - 54); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = '#3a2408'; g.lineWidth = 14; g.beginPath(); g.arc(ex, ey - 30, 104, Math.PI * 1.12, Math.PI * 1.88); g.stroke();   // brow
    }
    // muzzle
    gr = g.createRadialGradient(cx, 600, 30, cx, 620, 200); gr.addColorStop(0, '#f6dc8e'); gr.addColorStop(1, '#b88c34');
    g.fillStyle = gr; g.strokeStyle = ink; g.lineWidth = 10; g.beginPath(); g.ellipse(cx, 610, 182, 124, 0, 0, TAU); g.fill(); g.stroke();
    g.save(); g.beginPath(); g.ellipse(cx, 610, 176, 118, 0, 0, TAU); g.clip(); blot(60, cx, 610, 170, 110, '#4a3008', 0.05, 0.2, 3, 10); g.restore();
    // nose
    g.fillStyle = '#2a1404'; g.beginPath(); g.moveTo(cx - 62, 532); g.quadraticCurveTo(cx, 510, cx + 62, 532); g.quadraticCurveTo(cx + 40, 586, cx, 592); g.quadraticCurveTo(cx - 40, 586, cx - 62, 532); g.fill();
    g.fillStyle = 'rgba(255,240,200,0.25)'; g.beginPath(); g.ellipse(cx - 18, 538, 18, 7, -0.2, 0, TAU); g.fill();
    // the hanging jaw: dark gap, upper teeth, a lower plate slightly askew
    g.fillStyle = '#000'; g.beginPath(); g.moveTo(cx - 140, 660); g.quadraticCurveTo(cx, 640, cx + 140, 662); g.quadraticCurveTo(cx + 120, 760, cx, 770); g.quadraticCurveTo(cx - 126, 758, cx - 140, 660); g.fill();
    g.fillStyle = '#e8dcc0'; g.strokeStyle = '#2a2014'; g.lineWidth = 3;
    for (let i = 0; i < 8; i++) { const x = cx - 112 + i * 30, y = 656 - Math.sin((i + 0.5) / 8 * Math.PI) * 8; g.fillRect(x, y, 24, 26 - (i % 3) * 3); g.strokeRect(x, y, 24, 26 - (i % 3) * 3); }
    g.save(); g.translate(cx + 10, 770); g.rotate(0.07);
    g.fillStyle = '#c29436'; g.strokeStyle = ink; g.lineWidth = 10; g.beginPath(); g.ellipse(0, 22, 150, 52, 0, 0, Math.PI); g.lineTo(-150, 22); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#e8dcc0'; for (let i = 0; i < 6; i++) { g.fillRect(-90 + i * 30, 2, 22, 18); }
    g.restore();
    // a crack across the left cheek and a dangling wire at the right jaw hinge
    g.strokeStyle = '#1a0c02'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx - 300, 540); g.lineTo(cx - 250, 560); g.lineTo(cx - 232, 610); g.lineTo(cx - 196, 630); g.stroke();
    g.strokeStyle = '#141414'; g.lineWidth = 6; g.beginPath(); g.moveTo(cx + 196, 700); g.bezierCurveTo(cx + 230, 760, cx + 200, 810, cx + 236, 860); g.stroke();
    g.fillStyle = '#c86a2a'; g.beginPath(); g.arc(cx + 236, 862, 7, 0, TAU); g.fill();
  }));
}
CINE.hfForgotten = function (A, D, f, c) {
  const G = HF_GFT;
  if (f < G.cut) {   // identical start to the springlock: nobody can tell yet
    const r = CINE.hfGolden(A, D, f, c);
    if (f === 1) { c.maxF = G.end + 10; c.fg = hfForgottenFg; c.over = hfForgottenOver; c.gfA = 0; c.black = 0; c.gfFlick = false; A.hfStats.rare = (A.hfStats.rare || 0) + 1; }
    return r;
  }
  if (f === G.cut) {
    Sound.play('gfCut'); Sound.play('glitch', 1.4); c.glitch = 1; c.black = 1; A.hidden = true; c.aEyes = 0;
    FX.darkTarget = 1; FX.shakeIt(4);
  }
  if (f > G.cut && f < G.scare) c.glitch = Math.max(0, c.glitch - 0.12);
  if (f === G.scare) {
    Sound.play('gfScare'); Sound.play('gfImpact');
    const dealt = Math.max(0, (A.hfUltHp0 ?? D.hp) - D.hp), want = Math.max(0, 0.5 * D.maxHp - dealt);   // the whole ult = 50 % of MAX hp
    BT.scriptHit(A, D, want / (A.dmgMult || 1), { str: 4, sfx: 'slam' });
    D.forcePose = 'hit'; c.gfA = 1; c.gfT = 0; c.glitch = 0.9; FX.shakeIt(26); FX.impactFrame(3); BT.hitstop = Math.max(BT.hitstop, 10);
  }
  if (f > G.scare && f < G.fade) { c.gfT++; c.glitch = Math.max(0.18, c.glitch - 0.05); if (f % 9 === 0) FX.shakeIt(5); }
  c.gfFlick = G.flick.includes(f);
  if (G.flick.includes(f) && f % 2 === 0) Sound.play('glitch', 0.6);
  if (f === G.fade) { c.gfA = 0; c.glitch = 0.5; Sound.play('gfImpact', 0.5); D.forcePose = 'down'; }
  if (f > G.fade) c.glitch = Math.max(0, c.glitch - 0.05);
  if (f === G.drone) Sound.play('gfDrone');
  if (f >= G.back) { c.black = Math.max(0, c.black - 0.06); FX.darkTarget = 0.35; }
  if (f === G.back) {
    A.hidden = false; A.x = c.ax; A.facing = D.x > A.x ? 1 : -1; A.forcePose = 'slump'; A.hfGlow = false;
    FX.wtext(A.x, A.y - 250, '✦ RARE ✦  THE FORGOTTEN ONE', { size: 24, color: '#ffd860', stroke: '#1a0a04', life: 70 });
  }
  if (f === G.back + 14) A.forcePose = 'stance';
  if (f >= G.end) { FX.darkTarget = 0; c.black = 0; BT.release(D, (c.dir || A.facing) * 3, -6); return true; }
};
function hfForgottenFg(g, c) { if (c.f < HF_GFT.cut) hfGoldenFg(g, c); }
function hfForgottenOver(g, c) {   // drawn above the HUD: nothing but the dark and the face
  if (c.f < HF_GFT.cut) return;
  const T = c.f;
  if (c.black > 0.01) { g.save(); g.globalAlpha = c.black; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.restore(); }
  if (c.gfA > 0 && !c.gfFlick) {
    const img = hfForgottenFace(), k = Math.min(1, c.gfT / 5);
    const s = (H * 1.18 / 900) * (0.86 + 0.14 * k + c.gfT * 0.0012);   // pops in, then creeps closer
    const jx = (hfHash(T * 17) - 0.5) * (c.gfT < 20 ? 26 : 8), jy = (hfHash(T * 29) - 0.5) * (c.gfT < 20 ? 20 : 6);
    const dw = 900 * s, x0 = W / 2 - dw / 2 + jx, y0 = H / 2 - dw * 0.52 + jy;
    g.save();
    const strips = 9, sh = 900 / strips;
    for (let i = 0; i < strips; i++) {   // horizontal tearing while it is fresh / during glitches
      const off = hfHash(T * 7 + i * 13) < c.glitch * 0.5 ? (hfHash(T * 3 + i) - 0.5) * 70 * c.glitch : 0;
      g.drawImage(img, 0, i * sh, 900, sh, x0 + off, y0 + i * sh * s, dw, sh * s + 1);
    }
    // a faint pin-prick light deep in each socket
    g.globalCompositeOperation = 'lighter'; g.fillStyle = '#fff6d8'; g.globalAlpha = 0.65 + 0.35 * Math.sin(T * 0.5);
    for (const sx of [-125, 125]) { g.beginPath(); g.arc(x0 + (450 + sx) * s, y0 + 432 * s, 4.5 * s * 2, 0, TAU); g.fill(); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    // a cold red/gold tint + vignette
    const vg = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.95); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.85)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    if (c.gfT < 6) { g.globalAlpha = 0.5 * (1 - c.gfT / 6); g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    g.restore();
  }
  if (c.glitch > 0.02) {
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) { if (hfHash(T * 7 + i * 131) > c.glitch) continue; const y = hfHash(T * 13 + i) * H, hh = 3 + hfHash(T + i * 7) * 20; g.globalAlpha = 0.22 * c.glitch; g.fillStyle = i % 2 ? '#ff2a3a' : '#ffd860'; g.fillRect(0, y, W, hh); }
    g.restore();
    g.save(); g.globalAlpha = 0.16 * c.glitch; g.fillStyle = '#000'; for (let y = 0; y < H; y += 3) g.fillRect(0, y, W, 1); g.restore();
  }
}
