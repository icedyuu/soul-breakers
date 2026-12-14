// ============================ ZAHIR — THE FUTURE IS MINE (ultimate cinematic) ============================
// 1 HUSH: the music drops away, the world darkens to a cold desert night · 2 THE EYES: a close-up band, his eyes burn
// blue on blue · 3 FUTURES: he is gone; blue copies of him close in on the foe from every direction · 4 BEHIND: he is
// already standing behind the foe · 5 a flurry of exact cuts (6 hits) and the final cut · 6 SANDSTORM: gold sand swallows
// the screen · 7 it clears: he stands calm, knife lowered, the foe falls. Frame-scripted, no randomness.
const ZH_ULT = { eyes: 26, eyesEnd: 78, futures: 82, behind: 140, rush: 150, rushN: 6, rushGap: 6, final: 194, storm: 196, stormPeak: 226, clear: 262, say: 286, end: 326, dmg: 22, dmgF: 120 };
CINE.zahir = function (A, D, f, c) {
  const U = ZH_ULT;
  if (f === 1) {
    A.x = clamp(A.x, 260, STAGE_W - 260); A.y = GROUND; D.y = GROUND; c.dir = A.facing; c.A = A; c.D = D;
    D.x = clamp(A.x + A.facing * 230, 140, STAGE_W - 140); D.facing = -A.facing; D.forcePose = 'stance';
    A.forcePose = 'path'; c.zoom = 1.3; c.camX = (A.x + D.x) / 2; c.camY = GROUND - 150;
    c.night = 0; c.eyes = 0; c.bars = 0; c.storm = 0; c.flash = 0; c.futures = []; c.cuts = [];
    c.bg = zhUltBg; c.fg = zhUltFg; FX.darkTarget = 0; Sound.play('zhHush', 1);
  }
  const dir = c.dir;
  c.bars = f < U.clear ? Math.min(1, c.bars + 0.05) : Math.max(0, c.bars - 0.06);
  if (f < U.storm) c.night = Math.min(1, c.night + 0.03);
  // 2: the eyes
  if (f >= U.eyes && f < U.eyesEnd) { c.eyes = Math.min(1, c.eyes + 0.12); if (f === U.eyes) Sound.play('chime', 0.6); if (f === U.eyes + 20) Sound.play('zhVoice', 0.4); }
  else c.eyes = Math.max(0, c.eyes - 0.15);
  // 3: futures — copies approach the foe from six directions while he is gone
  if (f === U.futures) {
    A.hidden = true; FX.darkTarget = 0.35; Sound.play('teleport');
    for (let i = 0; i < 6; i++) { const a = -Math.PI + (i + 0.5) * Math.PI / 6 - 0.1, R = 300 + (i % 2) * 60; c.futures.push({ sx: D.x + Math.cos(a) * R, sy: GROUND + Math.min(0, Math.sin(a) * R * 0.55), i, pose: ['dash', 'stab_w', 'step', 'slash_w', 'dash', 'stab'][i] }); }
  }
  if (f > U.futures && f < U.behind && (f - U.futures) % 10 === 0) Sound.play('whoosh', 0.5);
  // 4: behind the foe
  if (f === U.behind) {
    A.hidden = false; A.x = clamp(D.x + dir * 82, 40, STAGE_W - 40); A.facing = -dir; A.forcePose = 'stab_w'; A.afterimage = 14; c.futures = [];
    c.camX = D.x; c.zoom = 1.5; Sound.play('teleport'); zhRipple(A.x, A.y - 120, 1.2);
  }
  // 5: the flurry
  if (f >= U.rush && f < U.rush + U.rushN * U.rushGap) {
    const k = f - U.rush, i = (k / U.rushGap) | 0;
    if (k % U.rushGap === 0) {
      const side = i % 2 ? -dir : dir; A.x = clamp(D.x + side * 76, 40, STAGE_W - 40); A.facing = D.x > A.x ? 1 : -1; A.afterimage = 8;
      A.forcePose = i % 2 ? 'slash' : 'stab'; D.forcePose = i % 2 ? 'hit' : 'hit2';
      BT.scriptHit(A, D, U.dmg, { str: 2, sfx: 'slash' }); zhSlash(D, i % 2 ? 0.6 : -0.5, 170, i % 2 ? ZHC : '#ffffff'); c.cuts.push({ a: (i * 1.1) % 3 - 1.5, t: 10 });
    }
  }
  if (f === U.final - 8) { A.forcePose = 'slash_w'; A.x = clamp(D.x + dir * 90, 40, STAGE_W - 40); A.facing = -dir; }
  if (f === U.final) {
    A.forcePose = 'low_slash'; D.forcePose = 'hit2'; c.flash = 1; FX.shakeIt(12); FX.impactFrame(3);
    BT.scriptHit(A, D, U.dmgF, { str: 4, sfx: 'slash' }); zhSlash(D, -0.3, 320, '#ffffff'); Sound.play('crush'); Sound.play('wind');
  }
  // 6: sandstorm
  if (f >= U.storm) c.storm = f < U.stormPeak ? Math.min(1, c.storm + 0.05) : f >= U.clear - 20 ? Math.max(0, c.storm - 0.035) : c.storm;
  if (f >= U.storm && f < U.clear && f % 3 === 0) zhSand(D.x + rand(-200, 200), GROUND - rand(10, 220), 3, 5);
  // 7: calm — set the final picture while the sand hides it
  if (f === U.stormPeak + 10) { A.x = clamp(D.x + dir * 150, 40, STAGE_W - 40); A.facing = -dir; A.forcePose = 'calm'; D.forcePose = 'hit2'; c.night = 0.5; FX.darkTarget = 0; c.zoom = 1.3; c.camX = (A.x + D.x) / 2; }
  if (f >= U.clear) c.night = Math.max(0, c.night - 0.03);
  if (f === U.say) BT.say(A, 'The future is mine.', 36);
  for (const q of c.cuts) q.t--; c.cuts = c.cuts.filter(q => q.t > 0);
  c.flash = Math.max(0, c.flash - 0.07);
  if (f >= U.end) { A.hidden = false; FX.darkTarget = 0; BT.release(D, (D.x > A.x ? 1 : -1) * 3, -5); return true; }
};
function zhUltBg(g, c) {
  if (c.night <= 0.005) return;
  g.save(); g.globalAlpha = c.night;
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#02040c'); gr.addColorStop(0.6, '#0a1430'); gr.addColorStop(1, '#2a2418');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = '#c8d8ff'; for (let i = 0; i < 40; i++) { const x = (i * 197) % W, y = (i * 83) % (H * 0.5); g.globalAlpha = c.night * (0.3 + 0.5 * ((i * 7) % 5) / 5); g.fillRect(x, y, 2, 2); }
  g.globalAlpha = c.night; g.fillStyle = '#e8ecff'; g.beginPath(); g.arc(W * 0.78, H * 0.2, 34, 0, TAU); g.fill(); g.fillStyle = '#c0c8e8'; g.beginPath(); g.arc(W * 0.83, H * 0.26, 16, 0, TAU); g.fill();   // two moons
  g.fillStyle = '#1a160e'; g.beginPath(); g.moveTo(0, H * 0.7); for (let x = 0; x <= W; x += 40) g.lineTo(x, H * 0.7 - 30 - Math.sin(x * 0.005) * 40 - Math.sin(x * 0.013 + 1) * 14); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill();   // dunes
  g.restore();
}
function zhUltFg(g, c) {
  const cam = BT && BT.cam; if (!cam) return;
  const T = c.f, A = c.A, D = c.D, U = ZH_ULT;
  if (c.futures.length) {   // blue copies closing in, in world space
    const k = clamp((T - U.futures) / (U.behind - U.futures - 6), 0, 1), e = 1 - Math.pow(1 - k, 2);
    g.save(); g.translate(W / 2, H / 2); g.scale(cam.z, cam.z); g.translate(-cam.x, -cam.y);
    for (const q of c.futures) {
      const x = lerp(q.sx, D.x + (q.sx > D.x ? 70 : -70), e), y = lerp(q.sy, GROUND, e), fc = x < D.x ? 1 : -1;
      g.globalAlpha = 0.25 + 0.4 * e * (0.7 + 0.3 * Math.sin(T * 0.4 + q.i));
      drawFigure(g, A.ch, buildPose(A.ch, q.pose), x, y, fc, { mono: q.i % 2 ? ZHB : ZHC });
      g.globalAlpha = 0.15 * e; drawFigure(g, A.ch, buildPose(A.ch, q.pose), x - fc * 18, y, fc, { mono: ZHB });
    }
    g.restore();
  }
  if (c.cuts.length) {   // thin exact cut lines over the screen
    const p = cam.toScreen(D.x, D.y - 120);
    g.save(); g.translate(p[0], p[1]);
    for (const q of c.cuts) { g.save(); g.rotate(q.a); g.globalAlpha = q.t / 10; g.fillStyle = '#ffffff'; g.fillRect(-260, -1.5, 520, 3); g.fillStyle = ZHC; g.fillRect(-260, 1.5, 520, 1.5); g.restore(); }
    g.restore();
  }
  if (c.eyes > 0.01) {   // close-up band: blue-on-blue eyes
    const h = 200 * c.eyes;
    g.save(); g.fillStyle = '#05070e'; g.fillRect(0, H / 2 - h / 2, W, h); g.beginPath(); g.rect(0, H / 2 - h / 2, W, h); g.clip();
    g.translate(W / 2, H / 2); g.fillStyle = '#e8c4a4'; g.fillRect(-W / 2, -70, W, 140);
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-W / 2, -70, W, 140);
    for (const sx of [-1, 1]) {
      g.save(); g.translate(sx * 190, 6);
      g.fillStyle = '#86b4ff'; g.shadowColor = ZHC; g.shadowBlur = 30 * c.eyes; g.beginPath(); g.ellipse(0, 0, 120, 44, 0, 0, TAU); g.fill();
      const gr = g.createRadialGradient(0, 0, 4, 0, 0, 44); gr.addColorStop(0, '#02082a'); gr.addColorStop(0.35, '#0a2aa0'); gr.addColorStop(0.8, ZHB); gr.addColorStop(1, ZHC);
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 42, 0, TAU); g.fill(); g.shadowBlur = 0;
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(-14, -14, 10, 6, -0.3, 0, TAU); g.fill();
      g.strokeStyle = OUTLINE; g.lineWidth = 9; g.beginPath(); g.moveTo(-130, -16); g.quadraticCurveTo(0, -70, 130, -20); g.stroke();
      g.lineWidth = 4; g.beginPath(); g.moveTo(-110, 30); g.quadraticCurveTo(0, 54, 110, 28); g.stroke();
      g.lineWidth = 10; g.beginPath(); g.moveTo(-130, -80); g.lineTo(130, -86); g.stroke();
      g.restore();
    }
    g.restore();
  }
  if (c.storm > 0.01) {   // sandstorm: layered gold haze + streaks blowing across
    g.save(); g.globalAlpha = Math.min(1, c.storm * 1.05); g.fillStyle = '#b8873e'; g.fillRect(0, 0, W, H);
    g.globalAlpha = c.storm * 0.6; g.fillStyle = '#e2b25a';
    for (let i = 0; i < 9; i++) { const y = (i * 91 + T * 3) % (H + 120) - 60; g.beginPath(); g.ellipse(((T * (8 + i)) % (W + 600)) - 300, y, 320, 34 + (i % 3) * 12, 0, 0, TAU); g.fill(); }
    g.globalAlpha = c.storm * 0.8; g.strokeStyle = '#f6d89a'; g.lineWidth = 2;
    for (let i = 0; i < 46; i++) { const x = ((i * 233 + T * (18 + (i % 5) * 4)) % (W + 200)) - 100, y = (i * 61) % H; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 40 - (i % 4) * 14, y + 4); g.stroke(); }
    g.restore();
  }
  if (c.bars > 0.01) { g.fillStyle = '#000'; g.fillRect(0, 0, W, 52 * c.bars); g.fillRect(0, H - 52 * c.bars, W, 52 * c.bars); }
  if (c.flash > 0.01) { g.save(); g.globalAlpha = c.flash * 0.6; g.fillStyle = '#dff0ff'; g.fillRect(0, 0, W, H); g.restore(); }
}
