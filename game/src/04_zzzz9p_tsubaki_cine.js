// ============================ TSUBAKI — cinematics ============================
// LAUGHING MOUNT (command grab): she rides the foe's shoulders and stabs 4x; in FRENZY the LAST LAUGH execution.
// BAT OUT OF HELL (ultimate): 1 lights out (only red eyes + grin) · 2 six blinding dashes, red cut lines in the dark ·
// 3 the chain binds the foe · 4 she drops from above, crossing cut, lights back on — the ONE damaging hit · "Too slow."
// Frame-scripted, no randomness in the outcome (works from both sides, replays and online).
const TB_ULT = { dark: 4, eyes: 18, dash0: 40, dashN: 6, dashGap: 12, bind: 116, leap: 140, drop: 164, hit: 176, light: 184, pose: 200, say: 206, end: 246, dmg: 260 };
CINE.tsubakiMount = function (A, D, f, c) {
  const dir = A.facing, ex = A.frenzyT > 0;
  if (f === 1) {
    D.x = clamp(A.x + dir * 40, 60, STAGE_W - 60); D.y = GROUND; D.forcePose = 'hit'; A.forcePose = 'mount'; A.x = D.x - dir * 6; A.y = GROUND - 92;
    c.zoom = 1.45; FX.darkTarget = ex ? 0.6 : 0.3; Sound.play('grab'); c.ex = ex; if (ex) { FX.wtext(A.x, A.y - 160, 'LAST LAUGH', { size: 34, color: '#ffffff', stroke: TBR, life: 60 }); Sound.play('bats'); }
  }
  A.x = D.x - dir * 6; A.y = GROUND - 92 + Math.sin(f * 0.5) * 2;
  const stabs = c.ex ? [12, 20, 28, 36, 44, 52] : [12, 22, 32, 42];
  const per = c.ex ? (TB_CFG.mount.exec - 50) / 5 : TB_CFG.mount.hit;
  const i = stabs.indexOf(f);
  if (i >= 0) {
    A.forcePose = { base: 'mount', fa1: i % 2 ? 0.4 : 1.6, fa2: i % 2 ? 0.2 : 1.2 };
    BT.scriptHit(A, D, per, { str: 2, sfx: 'slash' }); tbCut(D, i % 2 ? 0.9 : -0.6, 120); D.forcePose = i % 2 ? 'hit2' : 'hit'; FX.shakeIt(3);
  }
  const fin = c.ex ? 64 : 54;
  if (f === fin - 8) { A.forcePose = 'leap'; A.y = GROUND - 140; FX.wtext(A.x, A.y - 120, 'ahaha!', { size: 22, color: TBR, stroke: TBK, life: 30 }); }
  if (f === fin) {
    if (c.ex) { BT.scriptHit(A, D, 50, { str: 4, sfx: 'slash' }); tbCut(D, 0.2, 320); FX.flashScreen('#ff2040', 12, 0.6); FX.impactFrame(3); FX.shakeIt(16); A.frenzyT = 1; A.tbStats.exec++; }
    A.y = GROUND; A.x = clamp(D.x - dir * 90, 55, STAGE_W - 55); A.forcePose = 'crouch'; FX.darkTarget = 0;
    BT.release(D, dir * 8, -9); return true;
  }
};
CINE.tsubaki = function (A, D, f, c) {
  const U = TB_ULT, dir = c.dir || A.facing;
  if (f === 1) {
    A.x = clamp(A.x, 240, STAGE_W - 240); A.y = GROUND; D.y = GROUND; c.dir = A.facing; c.A = A; c.D = D;
    D.x = clamp(A.x + A.facing * 160, 120, STAGE_W - 120); D.facing = -A.facing; D.forcePose = 'hit';
    A.forcePose = 'laugh'; c.zoom = 1.35; c.camX = (A.x + D.x) / 2; c.camY = GROUND - 160;
    c.dark = 0; c.cuts = []; c.bind = 0; c.flash = 0; c.bars = 0; c.eyes = 0;
    c.bg = tbUltBg; c.fg = tbUltFg; FX.darkTarget = 0;
    BT.say(A, 'Lights out~', 50); Sound.play('bats');
  }
  c.bars = f < U.light ? Math.min(1, c.bars + 0.06) : Math.max(0, c.bars - 0.08);
  // 1 LIGHTS OUT
  if (f >= U.dark && f < U.light) c.dark = Math.min(1, c.dark + 0.06);
  if (f === U.eyes) { c.eyes = 1; Sound.play('psi', 0.6); }
  if (f >= U.eyes && f < U.dash0) { c.zoom = lerp(c.zoom, 1.7, 0.06); c.camX = lerp(c.camX, A.x, 0.08); c.camY = lerp(c.camY, A.y - 170, 0.08); }
  // 2 SIX DASHES: each one a flash of her silhouette on the other side + a red cut line
  for (let k = 0; k < U.dashN; k++) {
    const t0 = U.dash0 + k * U.dashGap;
    if (f === t0) {
      const side = k % 2 ? -1 : 1, x = clamp(D.x + side * dir * (110 + (k % 3) * 20), 60, STAGE_W - 60), y = GROUND - (k % 3 === 2 ? 120 : 0);
      c.cuts.push({ x0: A.x, y0: A.y - 120, x1: x, y1: y - 120, t: f, a: (k * 0.7) % 1.4 - 0.7 });
      A.x = x; A.y = y; A.facing = D.x > A.x ? 1 : -1; A.forcePose = k % 2 ? 'cross' : 'rend'; A.afterimage = 10;
      D.forcePose = k % 2 ? 'hit2' : 'hit'; D.hitShake = 6; D.flash = 4;
      Sound.play('slash'); FX.shakeIt(4); tbCut(D, c.cuts[c.cuts.length - 1].a, 160); tbBatFx(D.x, D.y - 120, 2, 3);
    }
  }
  if (f >= U.dash0 && f < U.bind) { c.zoom = lerp(c.zoom, 1.3, 0.05); c.camX = lerp(c.camX, D.x, 0.08); c.camY = lerp(c.camY, GROUND - 150, 0.06); }
  // 3 THE CHAIN BINDS
  if (f === U.bind) { A.y = GROUND; A.x = clamp(D.x - dir * 150, 60, STAGE_W - 60); A.facing = D.x > A.x ? 1 : -1; A.forcePose = 'hookpull'; Sound.play('grab'); Sound.play('kunai'); }
  if (f >= U.bind && f < U.hit) c.bind = Math.min(1, c.bind + 0.08);
  // 4 THE DROP
  if (f === U.leap) { A.forcePose = 'leap'; Sound.play('whoosh'); FX.dust(A.x, GROUND, 8); }
  if (f > U.leap && f < U.drop) { A.y = GROUND - (f - U.leap) * 13; A.x = lerp(A.x, D.x - dir * 20, 0.08); }
  if (f === U.drop) { A.forcePose = 'dive'; A.facing = D.x > A.x ? 1 : -1; FX.wtext(A.x, A.y - 60, '!!', { size: 36, color: '#ffffff', stroke: TBR, life: 18 }); }
  if (f > U.drop && f < U.hit) { A.y = Math.min(GROUND, A.y + 28); A.x = lerp(A.x, D.x - dir * 10, 0.3); }
  if (f === U.hit) {
    A.y = GROUND; A.forcePose = 'cross'; c.bind = 0;
    BT.scriptHit(A, D, U.dmg, { str: 4, sfx: 'slash' }); tbCut(D, 0.6, 420); tbCut(D, -0.6, 420);
    FX.impactFrame(4); FX.shakeIt(22); Sound.play('impactBig'); c.flash = 1;
    for (let i = 0; i < 26; i++) FX.p({ type: 'bat', x: D.x, y: D.y - 120, vx: rand(-9, 9), vy: rand(-8, 2), life: rand(30, 60), size: rand(8, 14), color: i % 3 ? TBK : '#3a1020', add: false });
  }
  if (f > U.hit && f < U.light) { D.forcePose = 'hit2'; }
  if (f >= U.light) c.dark = Math.max(0, c.dark - 0.07), c.eyes = 0;
  if (f === U.pose) { A.x = clamp(D.x - dir * 120, 60, STAGE_W - 60); A.facing = D.x > A.x ? 1 : -1; A.forcePose = 'laugh'; }
  if (f === U.say) BT.say(A, 'Too slow.', 40);
  c.flash = Math.max(0, c.flash - 0.06);
  if (f >= U.end) { FX.darkTarget = 0; BT.release(D, dir * 6, -6); return true; }
};
function tbUltBg(g, c) {
  if (c.dark <= 0.005) return;
  g.save(); g.fillStyle = `rgba(4,2,6,${0.92 * c.dark})`; g.fillRect(0, 0, W, H);
  g.globalAlpha = 0.15 * c.dark; g.fillStyle = '#5a0a18'; for (let i = 0; i < 6; i++) g.fillRect(0, H * 0.15 + i * 90 + Math.sin(c.f * 0.05 + i) * 10, W, 2);
  g.restore();
}
function tbUltFg(g, c) {
  const cam = BT && BT.cam; if (!cam) return;
  const A = c.A, D = c.D, T = c.f;
  g.save(); cam.apply(g);
  // the red cut lines hang in the dark for a moment
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (const k of c.cuts) {
    const age = T - k.t, a = Math.max(0, 1 - age / 50); if (a <= 0) continue;
    g.strokeStyle = `rgba(255,40,70,${0.9 * a})`; g.lineWidth = 6 * a + 1; g.beginPath(); g.moveTo(k.x0, k.y0); g.lineTo(k.x1, k.y1); g.stroke();
    g.strokeStyle = `rgba(255,220,230,${0.7 * a})`; g.lineWidth = 1.5; g.stroke();
  }
  g.globalCompositeOperation = 'source-over';
  // only her eyes and the grin stay visible in the dark
  if (c.eyes && c.dark > 0.5 && !A.hidden) {
    const hx = A.x + A.facing * 10, hy = A.y - 205 * A.s;
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,30,60,0.95)';
    for (const dx of [6, 20]) { g.beginPath(); g.ellipse(hx + A.facing * dx, hy, 4, 2.4, 0, 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(hx + A.facing * 4, hy + 16); g.quadraticCurveTo(hx + A.facing * 14, hy + 24, hx + A.facing * 26, hy + 14); g.stroke();
    g.restore();
  }
  // the chain wraps around the foe
  if (c.bind > 0.01) {
    const cx = D.x, cy = D.y - 110 * D.s;
    g.strokeStyle = TBG; g.lineWidth = 2.4; g.setLineDash([4, 3]);
    for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(cx, cy - 30 + i * 30, 40 * c.bind, 10, 0.1 * (i - 1), 0, TAU * c.bind); g.stroke(); }
    if (T < TB_ULT.hit) { const h = A.handW('f'); g.beginPath(); g.moveTo(h[0], h[1]); g.lineTo(cx, cy); g.stroke(); }
    g.setLineDash([]);
  }
  g.restore();
  if (c.bars > 0.01) { g.fillStyle = '#000'; g.fillRect(0, 0, W, 52 * c.bars); g.fillRect(0, H - 52 * c.bars, W, 52 * c.bars); }
  if (c.flash > 0.01) { g.save(); g.globalAlpha = c.flash * 0.6; g.fillStyle = '#ffd0d8'; g.fillRect(0, 0, W, H); g.restore(); }
}
