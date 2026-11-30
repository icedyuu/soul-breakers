// ============================ MOBIUS — NIGHTMARE CARNIVAL (ultimate cinematic) ============================
// 1 the stage turns into a dream circus tent (violet/turquoise stripes, string lights) · 2 a CAROUSEL of laughing
// porcelain masks spins around the lifted foe and bites three times · 3 a giant JACK-IN-THE-BOX pops them sky-high ·
// 4 the whole world flips UPSIDE DOWN and a rift swallows the foe · 5 the world flips back and the rift spits them
// out — the big hit · "Did you enjoy the dream?" Frame-scripted, no randomness (both sides, replays, online).
const MB_ULT = { tent: 4, lift: 30, bites: [50, 70, 90], box: 110, pop: 128, flip: 150, swallow: 172, unflip: 196, spit: 212, laugh: 226, say: 232, end: 266, bite: 20, popDmg: 40, spitDmg: 150 };
CINE.mobius = function (A, D, f, c) {
  const U = MB_ULT, dir = c.dir || A.facing;
  if (f === 1) {
    A.x = clamp(A.x, 240, STAGE_W - 240); A.y = GROUND; D.y = GROUND; c.dir = A.facing; c.A = A; c.D = D;
    D.x = clamp(A.x + A.facing * 260, 120, STAGE_W - 120); D.facing = -A.facing; D.forcePose = 'hit';
    A.forcePose = 'bow'; c.zoom = 1.2; c.camX = (A.x + D.x) / 2; c.camY = GROUND - 170;
    c.tent = 0; c.masks = 0; c.box = 0; c.spring = 0; c.rift = 0; c.flash = 0; c.bars = 0; c.dy = 0; c.hideD = false;
    c.bg = mbUltBg; c.fg = mbUltFg; FX.darkTarget = 0;
    BT.say(A, 'Welcome to the show!', 50); Sound.play('glitch'); Sound.play('curtain');
  }
  c.bars = f < U.laugh ? Math.min(1, c.bars + 0.05) : Math.max(0, c.bars - 0.08);
  if (f >= U.tent && f < U.laugh) c.tent = Math.min(1, c.tent + 0.035);
  if (f === 20) A.forcePose = 'laugh';
  // 2 the carousel of masks
  if (f >= U.lift && f < U.box) { c.masks = Math.min(1, c.masks + 0.06); D.y = lerp(D.y, GROUND - 70, 0.1); D.forcePose = (f >> 3) % 2 ? 'hit' : 'hit2'; c.zoom = lerp(c.zoom, 1.4, 0.05); c.camX = lerp(c.camX, D.x, 0.05); c.camY = lerp(c.camY, D.y - 120, 0.05); A.forcePose = (f >> 4) % 2 ? 'laugh' : 'stance'; }
  for (const b of U.bites) if (f === b) { BT.scriptHit(A, D, U.bite, { str: 2, sfx: 'hit' }); FX.hitSpark(D.x + (f % 20 ? 30 : -30), D.y - 110, 2, MBT); Sound.play('boing', 0.6); FX.wtext(D.x, D.y - 230, 'HA!', { size: 20, color: '#ffffff', stroke: MBV, life: 18 }); }
  // 3 the jack-in-the-box
  if (f >= U.box && f < U.flip) c.masks = Math.max(0, c.masks - 0.08);
  if (f >= U.box && f < U.swallow) c.box = Math.min(1, c.box + 0.1);
  if (f === U.box) { A.forcePose = 'point'; D.y = GROUND - 70; Sound.play('springClick'); }
  if (f === U.pop) { c.spring = 1; BT.scriptHit(A, D, U.popDmg, { str: 3, sfx: 'hit' }); Sound.play('springSnap'); FX.shakeIt(12); mbConfetti(D.x, GROUND - 120, 24, 7); D.forcePose = 'airhit'; }
  if (f > U.pop && f < U.swallow) { D.y = lerp(D.y, GROUND - 300, 0.12); c.camY = lerp(c.camY, GROUND - 260, 0.08); c.zoom = lerp(c.zoom, 1.15, 0.05); }
  // 4 the world flips; a rift swallows the foe
  if (f === U.flip) { BT.tilt = Math.PI; Sound.play('rewind'); FX.flashScreen('#b89aff', 6, 0.3); A.forcePose = 'bang_w'; }
  if (f >= U.flip && f < U.spit + 20) c.rift = Math.min(1, c.rift + 0.06);
  if (f >= U.swallow && f < U.spit) { c.box = Math.max(0, c.box - 0.1); D.forcePose = 'airhit'; if (f === U.swallow) { c.hideD = true; Sound.play('rift'); mbConfetti(D.x, D.y - 100, 20, 5); } }
  D.hidden = c.hideD;
  // 5 flip back, the rift spits them out
  if (f === U.unflip) { BT.tilt = 0; Sound.play('rewind'); }
  if (f === U.spit) {
    c.hideD = false; D.hidden = false; D.y = GROUND - 200; D.forcePose = 'airhit'; A.forcePose = 'bang';
    BT.scriptHit(A, D, U.spitDmg, { str: 4, sfx: 'hit' }); FX.impactFrame(4); FX.shakeIt(22); Sound.play('explosion'); Sound.play('impactBig'); c.flash = 1; mbConfetti(D.x, D.y - 100, 30, 8);
  }
  if (f > U.spit && f < U.end) { D.y = Math.min(GROUND, D.y + 8); c.camY = lerp(c.camY, GROUND - 160, 0.08); c.camX = lerp(c.camX, (A.x + D.x) / 2, 0.08); c.zoom = lerp(c.zoom, 1.2, 0.06); }
  if (f >= U.spit + 20) c.rift = Math.max(0, c.rift - 0.05);
  if (f >= U.laugh) { c.tent = Math.max(0, c.tent - 0.05); }
  if (f === U.laugh) A.forcePose = 'laugh';
  if (f === U.say) BT.say(A, 'Did you enjoy the dream?', 30);
  c.spring = Math.max(0, c.spring - 0.03); c.flash = Math.max(0, c.flash - 0.05);
  if (f >= U.end) { BT.tilt = 0; D.hidden = false; FX.darkTarget = 0; BT.release(D, dir * 5, -4); return true; }
};
function mbUltBg(g, c) {
  if (c.tent <= 0.005) return;
  const T = c.f, k = c.tent;
  g.save(); g.fillStyle = `rgba(16,8,30,${0.9 * k})`; g.fillRect(0, 0, W, H);
  // circus tent stripes fanning out from the top centre
  g.translate(W / 2, -60); g.rotate(Math.sin(T * 0.01) * 0.05);
  for (let i = 0; i < 16; i++) { const a0 = Math.PI * 0.12 + i * (Math.PI * 0.76 / 16), a1 = a0 + Math.PI * 0.76 / 16; g.fillStyle = i % 2 ? `rgba(122,74,216,${0.55 * k})` : `rgba(42,208,192,${0.35 * k})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a0) * 1600, Math.sin(a0) * 1600); g.lineTo(Math.cos(a1) * 1600, Math.sin(a1) * 1600); g.closePath(); g.fill(); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  // string lights
  g.globalCompositeOperation = 'lighter';
  for (let r = 0; r < 2; r++) for (let i = 0; i < 22; i++) { const x = i * (W / 21), y = 60 + r * 70 + Math.sin(i * 0.6) * 24; const on = ((i + r + (T >> 3)) % 3) !== 0; g.fillStyle = on ? `rgba(255,${200 - (i % 3) * 50},255,${0.8 * k})` : `rgba(120,90,160,${0.4 * k})`; g.beginPath(); g.arc(x, y, on ? 5 : 3, 0, TAU); g.fill(); }
  g.restore();
}
function mbMask(g, x, y, s, T, laugh) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = MBP; g.strokeStyle = MBK; g.lineWidth = 2.4; g.beginPath(); g.ellipse(0, 0, 22, 27, 0, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = MBK; g.beginPath(); g.ellipse(-8, -6, 6, 7, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(8, -6, 6, 7, 0, 0, TAU); g.fill();
  mbSpiral(g, -8, -6, 5, 1.5, T * 0.2, MBT, 1.4); mbSpiral(g, 8, -6, 5, 1.5, T * 0.2, MBT, 1.4);
  g.fillStyle = MBK; g.beginPath(); g.moveTo(-12, 8); g.quadraticCurveTo(0, laugh ? 24 : 16, 12, 8); g.quadraticCurveTo(0, 13, -12, 8); g.fill();
  g.fillStyle = MBT; g.beginPath(); g.moveTo(-8, 3); g.lineTo(-6, 7); g.lineTo(-8, 11); g.lineTo(-10, 7); g.closePath(); g.fill();
  g.restore();
}
function mbUltFg(g, c) {
  const cam = BT && BT.cam; if (!cam) return;
  const A = c.A, D = c.D, T = c.f;
  g.save(); cam.apply(g);
  if (c.masks > 0.01) {   // carousel of laughing masks around the foe
    for (let i = 0; i < 8; i++) {
      const a = T * 0.09 + i * TAU / 8, x = D.x + Math.cos(a) * 150 * c.masks, y = D.y - 110 + Math.sin(a) * 50 * c.masks, front = Math.sin(a) > 0;
      g.globalAlpha = front ? 1 : 0.6; mbMask(g, x, y, (front ? 1.2 : 0.85) * c.masks, T + i * 7, (T >> 3) % 2 === i % 2);
    }
    g.globalAlpha = 1;
    g.strokeStyle = `rgba(184,154,255,${0.6 * c.masks})`; g.lineWidth = 3; g.beginPath(); g.ellipse(D.x, D.y - 110, 150 * c.masks, 50 * c.masks, 0, 0, TAU); g.stroke();
  }
  if (c.box > 0.01) {   // giant jack-in-the-box under the foe
    const bx = D.x, by = GROUND, s = c.box, w = 150 * s, h = 120 * s;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { g.fillStyle = (i + j) % 2 ? MBV : MBT; g.fillRect(bx - w / 2 + i * w / 4, by - h + j * h / 3, w / 4 + 0.5, h / 3 + 0.5); }
    g.strokeStyle = MBK; g.lineWidth = 4; g.strokeRect(bx - w / 2, by - h, w, h);
    if (c.spring > 0 || T > MB_ULT.pop) {   // the spring with Mobius' own mask on top
      const top = lerp(by - h, D.y + 10, Math.min(1, (T - MB_ULT.pop) / 8));
      g.strokeStyle = '#d8d0f0'; g.lineWidth = 5; g.beginPath();
      for (let i = 0; i <= 14; i++) { const y = lerp(by - h, top, i / 14), x = bx + (i % 2 ? 22 : -22); i ? g.lineTo(x, y) : g.moveTo(bx, y); }
      g.stroke(); mbMask(g, bx, top + 6, 2.0 * s, T, true);
    }
  }
  if (c.rift > 0.01) {   // the swallowing rift
    const x = D.x, y = GROUND - 290, k = c.rift;
    g.save(); g.translate(x, y); g.scale(k, k);
    g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(0, 0, 10, 0, 0, 200); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.4, 'rgba(184,154,255,0.6)'); gr.addColorStop(1, 'rgba(42,208,192,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 150, 200, 0, 0, TAU); g.fill();
    g.globalCompositeOperation = 'source-over'; g.fillStyle = MBK; g.beginPath(); g.ellipse(0, 0, 80, 120, 0, 0, TAU); g.fill();
    g.save(); g.scale(1, 1.5); mbSpiral(g, 0, 0, 74, 3, -T * 0.2, MBT, 4); g.restore();
    g.strokeStyle = MBV; g.lineWidth = 8; g.beginPath(); g.ellipse(0, 0, 86, 126, 0, 0, TAU); g.stroke();
    g.restore();
  }
  g.restore();
  if (c.bars > 0.01) { g.fillStyle = '#000'; g.fillRect(0, 0, W, 52 * c.bars); g.fillRect(0, H - 52 * c.bars, W, 52 * c.bars); }
  if (c.flash > 0.01) { g.save(); g.globalAlpha = c.flash * 0.6; g.fillStyle = '#efe6ff'; g.fillRect(0, 0, W, H); g.restore(); }
}
