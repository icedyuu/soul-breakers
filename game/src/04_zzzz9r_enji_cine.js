// ============================ ENJI — cinematics ============================
// IGNITION GRAB: he grips the foe, flames climb up his arms onto them, a point-blank burning headbutt, shove away + BURN.
// ETERNAL PYRE (ultimate): 1 the screen turns black-red, he stands still inside a huge flame, his skin burns away and
// grows back · 2 he walks slowly toward the foe and takes three blows without stopping · 3 he wraps the foe in the
// fire · 4 one last Fire Punch sends a pillar of flame into the sky — the ONE damaging hit · "Burn with me."
// Frame-scripted (no randomness in the outcome): works from both sides, in replays and online.
const EN_ULT = { glow: 4, stand: 14, walk: 60, blows: [78, 96, 114], hug: 132, wind: 170, punch: 184, pillar: 186, pose: 228, say: 232, end: 266, dmg: 240, cost: 0.05 };
CINE.enjiGrab = function (A, D, f, c) {
  const dir = A.facing;
  if (f === 1) { D.x = clamp(A.x + dir * 64, 60, STAGE_W - 60); D.y = GROUND; D.forcePose = 'hit'; A.forcePose = 'grab'; c.zoom = 1.45; FX.darkTarget = 0.35; Sound.play('grab'); }
  if (f > 4 && f < 34 && f % 3 === 0) { const h = A.handW('f'); enFlame(lerp(h[0], D.x, (f - 4) / 30), D.y - 120 + rand(-30, 30), 2, 1.5, 1.1); }
  if (f === 14) { BT.scriptHit(A, D, 30, { str: 2, sfx: 'fire' }); D.forcePose = 'hit2'; }
  if (f === 26) { A.forcePose = 'roar'; BT.scriptHit(A, D, 30, { str: 2, sfx: 'fire' }); }
  if (f === 36) { A.forcePose = 'punch'; BT.scriptHit(A, D, 44, { str: 3, sfx: 'fire' }); FX.shakeIt(10); FX.impactFrame(2); const ch = D.chestW(); enFlame(ch[0], ch[1], 22, 4, 1.4); }
  if (f >= 44) { D.enBurnT = EN_CFG.burn.t; A.enStats.burns++; FX.wtext(D.x, D.y - 230 * D.s, 'BURNING', { size: 22, color: ENY, stroke: ENR, life: 30 }); FX.darkTarget = 0; BT.release(D, dir * 9, -7); return true; }
};
CINE.enji = function (A, D, f, c) {
  const U = EN_ULT, dir = c.dir || A.facing;
  if (f === 1) {
    A.x = clamp(A.x, 240, STAGE_W - 240); A.y = GROUND; D.y = GROUND; c.dir = A.facing; c.A = A; c.D = D;
    D.x = clamp(A.x + A.facing * 300, 120, STAGE_W - 120); D.facing = -A.facing; D.forcePose = 'stance';
    A.forcePose = 'roar'; c.zoom = 1.25; c.camX = (A.x + D.x) / 2; c.camY = GROUND - 160;
    c.red = 0; c.fire = 0; c.burn = 0; c.pillar = 0; c.flash = 0; c.bars = 0; c.hug = 0;
    c.bg = enUltBg; c.fg = enUltFg; FX.darkTarget = 0;
    BT.say(A, 'Go ahead. Hit me.', 60); Sound.play('fire');
  }
  c.bars = f < U.pose ? Math.min(1, c.bars + 0.05) : Math.max(0, c.bars - 0.08);
  if (f >= U.glow && f < U.pose) c.red = Math.min(1, c.red + 0.03);
  // 1 standing in the fire
  if (f >= U.stand && f < U.hug) c.fire = Math.min(1, c.fire + 0.04);
  if (f >= U.stand && f < U.walk) { c.burn = (f - U.stand) / (U.walk - U.stand); c.zoom = lerp(c.zoom, 1.6, 0.05); c.camX = lerp(c.camX, A.x, 0.06); c.camY = lerp(c.camY, A.y - 150, 0.06); }
  if (f === U.stand) { Sound.play('roar', 0.6); FX.shakeIt(6); }
  if (f > U.stand && f < U.hug && f % 2 === 0) enFlame(A.x + rand(-40, 40), A.y - rand(0, 200), 2, 2, 1.4);
  // 2 the slow walk; three blows from the foe that change nothing
  if (f >= U.walk && f < U.hug) {
    const k = (f - U.walk) / (U.hug - U.walk); A.forcePose = (f >> 3) % 2 ? 'walk' : 'stance'; A.x = lerp(A.x, D.x - dir * 70, 0.035);
    c.zoom = lerp(c.zoom, 1.3, 0.05); c.camX = lerp(c.camX, (A.x + D.x) / 2, 0.06); c.camY = lerp(c.camY, GROUND - 150, 0.06); c.burn = 0.5 + 0.5 * Math.sin(f * 0.15);
  }
  for (const b of U.blows) {
    if (f === b - 6) D.forcePose = POSES.jab_w ? 'jab_w' : 'stance';
    if (f === b) { D.forcePose = 'jab'; A.flash = 4; A.hitShake = 6; Sound.play('hit', 2); FX.hitSpark(A.x + dir * 20, A.y - 140, 2, '#ffffff'); FX.wtext(A.x, A.y - 230, '...', { size: 22, color: '#ffffff', stroke: ENR, life: 18 }); }
    if (f === b + 8) D.forcePose = 'stance';
  }
  // 3 the embrace
  if (f === U.hug) { A.forcePose = 'hug'; A.x = D.x - dir * 50; D.forcePose = 'hit'; Sound.play('fire'); FX.shakeIt(8); BT.say(A, 'Burn with me.', 40); }
  if (f >= U.hug && f < U.punch) { c.hug = Math.min(1, c.hug + 0.06); if (f % 2) enFlame(D.x + rand(-30, 30), D.y - rand(40, 180), 3, 2, 1.3); D.forcePose = (f >> 2) % 2 ? 'hit' : 'hit2'; }
  // 4 the last Fire Punch + pillar
  if (f === U.wind) { A.forcePose = 'punch_w'; A.x = D.x - dir * 90; c.hug = 0; }
  if (f === U.punch) {
    A.forcePose = 'punch'; BT.scriptHit(A, D, U.dmg, { str: 4, sfx: 'fire' }); A.enSelf = true; A.hp = Math.max(1, A.hp - A.maxHp * U.cost); A.heat = EN_CFG.heat.max;
    FX.impactFrame(4); FX.shakeIt(24); Sound.play('explosion'); Sound.play('impactBig'); c.flash = 1;
  }
  if (f >= U.pillar && f < U.pose + 20) { c.pillar = Math.min(1, c.pillar + 0.12); D.x = lerp(D.x, D.x + dir * 2, 1); D.y = Math.max(GROUND - 200, D.y - 6); D.forcePose = 'hit2'; }
  if (f >= U.pose) { c.red = Math.max(0, c.red - 0.05); c.fire = Math.max(0, c.fire - 0.06); c.pillar = Math.max(0, c.pillar - 0.05); }
  if (f === U.pose) { A.forcePose = 'stance'; }
  if (f === U.say) BT.say(A, 'Still burning.', 30);
  c.flash = Math.max(0, c.flash - 0.05);
  if (f >= U.end) { FX.darkTarget = 0; BT.release(D, dir * 5, -4); return true; }
};
function enUltBg(g, c) {
  if (c.red <= 0.005) return;
  const T = c.f;
  g.save(); g.fillStyle = `rgba(20,4,2,${0.85 * c.red})`; g.fillRect(0, 0, W, H);
  const gr = g.createLinearGradient(0, H, 0, H * 0.3); gr.addColorStop(0, `rgba(255,80,20,${0.45 * c.red})`); gr.addColorStop(1, 'rgba(255,80,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 18; i++) { const x = (i * 97 + T * (1 + (i % 3))) % W, y = H - ((T * (2 + i % 4) + i * 53) % H); g.fillStyle = `rgba(255,${120 + (i % 3) * 40},40,${0.35 * c.red})`; g.fillRect(x, y, 3, 3); }
  g.restore();
}
function enUltFg(g, c) {
  const cam = BT && BT.cam; if (!cam) return;
  const A = c.A, D = c.D, T = c.f;
  g.save(); cam.apply(g);
  if (c.fire > 0.01) {   // the giant flame around him
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) enTongue(g, A.x + (i - 3) * 16, GROUND, (5.5 - Math.abs(i - 3) * 1.1) * c.fire, T * 0.25 + i * 1.3, 0.55);
    g.restore();
    if (c.burn > 0) {   // skin burns away and grows back: glowing cracks over the body
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,200,80,${0.6 * c.burn})`; g.lineWidth = 2;
      for (let i = 0; i < 6; i++) { const y = A.y - 40 - i * 28; g.beginPath(); g.moveTo(A.x - 16, y); g.lineTo(A.x - 4, y - 8 + (i % 2) * 6); g.lineTo(A.x + 8, y + 2); g.lineTo(A.x + 18, y - 6); g.stroke(); }
      g.restore();
    }
  }
  if (c.hug > 0.01) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) enTongue(g, D.x + (i - 2) * 18, GROUND, 4 * c.hug, T * 0.3 + i, 0.6); g.restore(); }
  if (c.pillar > 0.01) {
    const x = D.x, w = 70 * c.pillar;
    g.save(); g.globalCompositeOperation = 'lighter';
    const gr = g.createLinearGradient(x - w, 0, x + w, 0); gr.addColorStop(0, 'rgba(255,60,10,0)'); gr.addColorStop(0.3, `rgba(255,90,20,${0.8 * c.pillar})`); gr.addColorStop(0.5, `rgba(255,230,140,${0.95 * c.pillar})`); gr.addColorStop(0.7, `rgba(255,90,20,${0.8 * c.pillar})`); gr.addColorStop(1, 'rgba(255,60,10,0)');
    g.fillStyle = gr; g.fillRect(x - w, GROUND - 2000, w * 2, 2000);
    for (let i = 0; i < 5; i++) enTongue(g, x + (i - 2) * 26, GROUND, 6 * c.pillar, T * 0.4 + i, 0.6);
    g.restore();
  }
  g.restore();
  if (c.bars > 0.01) { g.fillStyle = '#000'; g.fillRect(0, 0, W, 52 * c.bars); g.fillRect(0, H - 52 * c.bars, W, 52 * c.bars); }
  if (c.flash > 0.01) { g.save(); g.globalAlpha = c.flash * 0.6; g.fillStyle = '#ffe2b0'; g.fillRect(0, 0, W, H); g.restore(); }
}
