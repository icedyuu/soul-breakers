// ============================ KOSEI — ONE STROKE, NO THOUGHT (ultimate cinematic) ============================
// 1 THE STILLNESS: colours drain into an ink-wash drawing, leaves and wind stop in the air · 2 CLOSE-UPS in brush
// strokes: his eye, the hand on the hilt, the grass at his feet (full-screen panels) · 3 SILENCE for one second ·
// 4 THE CUT: one white line across the screen — the ONE damaging hit · he sheathes; only then does the foe fall.
// In MUSHIN a second cut with the short sword follows. Frame-scripted, no randomness (both sides, replays, online).
const KS_ULT = { wash: 4, panels: 40, eye: 40, hand: 70, grass: 100, silence: 130, cut: 166, sheathe: 196, fall: 214, cut2: 222, say: 236, end: 276, dmg: 230, dmg2: 40 };
CINE.kosei = function (A, D, f, c) {
  const U = KS_ULT, dir = c.dir || A.facing;
  if (f === 1) {
    A.x = clamp(A.x, 240, STAGE_W - 240); A.y = GROUND; D.y = GROUND; c.dir = A.facing; c.A = A; c.D = D;
    D.x = clamp(A.x + A.facing * 220, 120, STAGE_W - 120); D.facing = -A.facing; D.forcePose = 'stance';
    A.forcePose = 'draw_w'; c.zoom = 1.3; c.camX = (A.x + D.x) / 2; c.camY = GROUND - 150;
    c.wash = 0; c.panel = null; c.pk = 0; c.line = 0; c.line2 = 0; c.flash = 0; c.bars = 0; c.mushin = A.mushinT > 0;
    c.leaves = []; for (let i = 0; i < 14; i++) c.leaves.push({ x: 80 + (i * 173) % (W - 160), y: 90 + (i * 97) % 380, r: i * 0.7 });
    c.bg = ksUltBg; c.fg = ksUltFg; FX.darkTarget = 0; Sound.play('wind');
  }
  c.bars = f < U.fall ? Math.min(1, c.bars + 0.05) : Math.max(0, c.bars - 0.08);
  if (f >= U.wash && f < U.fall + 20) c.wash = Math.min(1, c.wash + 0.04);
  // close-up panels
  const P = [[U.eye, 'eye'], [U.hand, 'hand'], [U.grass, 'grass']];
  for (const [t, k] of P) if (f === t) { c.panel = k; c.pk = 0; Sound.play('tick', 0.5); }
  if (c.panel) { c.pk++; if (f >= U.silence) c.panel = null; }
  if (f === U.silence) { A.forcePose = 'draw_w'; c.zoom = 1.45; c.camX = (A.x + D.x) / 2; }
  // the cut: he is suddenly behind the foe
  if (f === U.cut) {
    A.x = clamp(D.x + dir * 150, 60, STAGE_W - 60); A.forcePose = 'through'; A.afterimage = 14; c.line = 1; FX.shakeIt(10); Sound.play('slash'); Sound.play('impactBig');
    BT.scriptHit(A, D, U.dmg, { str: 4, sfx: 'slash' }); D.hp = D.hp; D.forcePose = 'stance'; c.flash = 1;
  }
  if (f > U.cut && f < U.fall) D.forcePose = 'stance';   // the foe does not even notice yet
  if (f === U.sheathe) { A.forcePose = 'sheathe'; A.ksSheath = true; Sound.play('clack'); }
  if (f === U.fall) { D.forcePose = 'hit2'; ksInk(D, -0.35, 360); FX.impactFrame(3); Sound.play('hit', 3); }
  if (c.mushin && f === U.cut2) { A.forcePose = 'cut'; A.x = clamp(D.x - dir * 90, 60, STAGE_W - 60); A.facing = D.x > A.x ? 1 : -1; c.line2 = 1; BT.scriptHit(A, D, U.dmg2, { str: 3, sfx: 'slash' }); ksInk(D, 0.4, 300); Sound.play('slash'); }
  if (f === U.say) { BT.say(A, c.mushin ? '...No thought.' : 'One cut was enough.', 40); A.ksSheath = false; A.mushinT = 0; A.focus = 0; }
  c.line = Math.max(0, c.line - 0.02); c.line2 = Math.max(0, c.line2 - 0.03); c.flash = Math.max(0, c.flash - 0.08);
  if (f >= U.fall) c.wash = Math.max(0, c.wash - 0.05);
  if (f >= U.end) { A.ksSheath = false; FX.darkTarget = 0; BT.release(D, -dir * 3, -5); return true; }
};
function ksUltBg(g, c) {
  if (c.wash <= 0.005) return;
  const T = c.f;
  g.save(); g.fillStyle = `rgba(236,232,222,${0.88 * c.wash})`; g.fillRect(0, 0, W, H);   // rice paper
  g.globalAlpha = 0.35 * c.wash; g.fillStyle = '#2a2a2a';
  g.beginPath(); g.moveTo(0, H * 0.62); for (let x = 0; x <= W; x += 40) g.lineTo(x, H * 0.62 - 40 - Math.sin(x * 0.006) * 60 - Math.sin(x * 0.017) * 20); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill();   // ink mountains
  g.globalAlpha = 0.6 * c.wash; for (const L of c.leaves) { g.save(); g.translate(L.x, L.y); g.rotate(L.r); g.fillStyle = '#3a3a3a'; g.beginPath(); g.ellipse(0, 0, 7, 2.5, 0, 0, TAU); g.fill(); g.restore(); }   // leaves frozen mid-air
  g.restore();
}
function ksUltFg(g, c) {
  const cam = BT && BT.cam; if (!cam) return;
  const T = c.f, A = c.A, D = c.D;
  if (c.line > 0.01) {   // the white cut line across the whole screen
    const p = cam.toScreen(D.x, D.y - 120);
    g.save(); g.translate(p[0], p[1]); g.rotate(-0.35); g.globalAlpha = Math.min(1, c.line * 1.4);
    g.fillStyle = '#ffffff'; g.fillRect(-W, -2 - 6 * c.line, W * 2, 4 + 12 * c.line);
    g.fillStyle = '#14161c'; g.fillRect(-W, -1, W * 2, 2);
    g.restore();
  }
  if (c.line2 > 0.01) { const p = cam.toScreen(D.x, D.y - 110); g.save(); g.translate(p[0], p[1]); g.rotate(0.45); g.globalAlpha = c.line2; g.fillStyle = '#ffffff'; g.fillRect(-W, -2 - 4 * c.line2, W * 2, 4 + 8 * c.line2); g.restore(); }
  if (c.panel) {   // brush-stroke close-up panel across the middle
    const k = Math.min(1, c.pk / 8), y0 = H / 2 - 110, h = 220 * k;
    g.save(); g.fillStyle = '#ece8de'; g.fillRect(0, H / 2 - h / 2, W, h); g.strokeStyle = '#14161c'; g.lineWidth = 4; g.strokeRect(-4, H / 2 - h / 2, W + 8, h);
    g.beginPath(); g.rect(0, H / 2 - h / 2, W, h); g.clip(); g.translate(W / 2, H / 2); g.strokeStyle = '#14161c'; g.fillStyle = '#14161c'; g.lineCap = 'round';
    if (c.panel === 'eye') {   // one calm eye in heavy brush strokes
      g.lineWidth = 9; g.beginPath(); g.moveTo(-220, -10); g.quadraticCurveTo(0, -80, 220, -14); g.stroke();
      g.lineWidth = 5; g.beginPath(); g.moveTo(-200, 10); g.quadraticCurveTo(0, 50, 200, 8); g.stroke();
      g.beginPath(); g.arc(10, -6, 40, 0, TAU); g.fill(); g.fillStyle = '#ece8de'; g.beginPath(); g.arc(-6, -20, 9, 0, TAU); g.fill();
      g.lineWidth = 7; g.beginPath(); g.moveTo(-240, -70); g.lineTo(200, -86); g.stroke();
    } else if (c.panel === 'hand') {   // the hand resting on the hilt
      g.lineWidth = 6; g.strokeRect(-360, -20, 300, 40); for (let i = -350; i < -70; i += 26) { g.beginPath(); g.moveTo(i, -20); g.lineTo(i + 14, 20); g.stroke(); }
      g.beginPath(); g.ellipse(-50, 0, 12, 56, 0, 0, TAU); g.stroke(); g.lineWidth = 10; g.beginPath(); g.moveTo(-40, 0); g.lineTo(420, 0); g.stroke();
      g.lineWidth = 6; g.beginPath(); g.moveTo(-300, -24); g.quadraticCurveTo(-240, -90, -140, -60); g.quadraticCurveTo(-110, -30, -150, -22); g.stroke();
      for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-290 + i * 36, -22); g.quadraticCurveTo(-280 + i * 36, 30, -260 + i * 36, 30); g.stroke(); }
    } else {   // grass at his feet, perfectly still
      g.lineWidth = 4; for (let i = -30; i <= 30; i++) { const x = i * 22; g.beginPath(); g.moveTo(x, 110); g.quadraticCurveTo(x + 6, 40, x + 14 + (i % 3) * 4, -40 - (i * 37 % 60)); g.stroke(); }
      g.lineWidth = 8; g.beginPath(); g.moveTo(-120, 110); g.lineTo(-90, 60); g.lineTo(-10, 60); g.stroke(); g.beginPath(); g.moveTo(40, 110); g.lineTo(70, 64); g.lineTo(150, 64); g.stroke();
    }
    g.restore();
  }
  if (c.bars > 0.01) { g.fillStyle = '#000'; g.fillRect(0, 0, W, 52 * c.bars); g.fillRect(0, H - 52 * c.bars, W, 52 * c.bars); }
  if (c.flash > 0.01) { g.save(); g.globalAlpha = c.flash * 0.7; g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.restore(); }
}
