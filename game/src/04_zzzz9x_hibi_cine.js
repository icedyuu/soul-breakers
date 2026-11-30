// ============================ HIBI — THE INNER VOICE (ultimate cinematic) ============================
// 1 everything turns into a grey, grainy PHOTOCOPY · 2 a huge photocopied smiling face with a paper crown (the voice
// in his head, an original design) rises behind the foe and talks: speech bubbles pile up · 3 sheets of paper whirl
// around the foe and cut three times · 4 Hibi grabs the face and TEARS it in half — the big hit, a storm of shreds ·
// "I'll speak for myself." Frame-scripted, no randomness (both sides, replays, online).
const HB_ULT = { copy: 4, face: 24, talk: [44, 62, 80, 98], sheets: 110, cuts: [124, 138, 152], tear: 182, rip: 196, say: 226, end: 262, cut: 20, dmg: 180 };
const HB_SAY = ['SMILE.', 'YOU\'RE FINE.', 'DON\'T BOTHER THEM.', 'KEEP GOING.'];
CINE.hibi = function (A, D, f, c) {
  const U = HB_ULT, dir = c.dir || A.facing;
  if (f === 1) {
    A.x = clamp(A.x, 240, STAGE_W - 240); A.y = GROUND; D.y = GROUND; c.dir = A.facing; c.A = A; c.D = D;
    D.x = clamp(A.x + A.facing * 240, 120, STAGE_W - 120); D.facing = -A.facing; D.forcePose = 'hit';
    A.forcePose = 'remember'; c.zoom = 1.25; c.camX = (A.x + D.x) / 2; c.camY = GROUND - 170;
    c.copy = 0; c.face = 0; c.talk = 0; c.sheets = 0; c.tear = 0; c.flash = 0; c.bars = 0;
    c.bg = hbUltBg; c.fg = hbUltFg; FX.darkTarget = 0; Sound.play('staticHum');
  }
  c.bars = f < U.say ? Math.min(1, c.bars + 0.05) : Math.max(0, c.bars - 0.08);
  if (f >= U.copy && f < U.say) c.copy = Math.min(1, c.copy + 0.04);
  if (f >= U.face && f < U.tear) c.face = Math.min(1, c.face + 0.03);
  for (let i = 0; i < U.talk.length; i++) if (f === U.talk[i]) { c.talk = i + 1; Sound.play('whisper', 0.6); FX.shakeIt(3); }
  if (f >= U.face && f < U.sheets) { c.zoom = lerp(c.zoom, 1.1, 0.04); c.camY = lerp(c.camY, GROUND - 230, 0.04); D.forcePose = 'hit'; A.forcePose = 'slump'; }
  if (f >= U.sheets && f < U.tear) { c.sheets = Math.min(1, c.sheets + 0.06); D.forcePose = (f >> 3) % 2 ? 'hit' : 'hit2'; }
  for (const t of U.cuts) if (f === t) { BT.scriptHit(A, D, U.cut, { str: 2, sfx: 'slash' }); hbPaper(D.x, D.y - 110, 8, 4); FX.hitSpark(D.x, D.y - 110, 2, '#ffffff'); }
  // the tear
  if (f === U.tear) { A.forcePose = 'grow'; A.x = clamp(D.x - dir * 110, 60, STAGE_W - 60); Sound.play('inhale'); c.zoom = 1.3; c.camY = GROUND - 190; }
  if (f >= U.tear && f < U.rip) { c.face = Math.max(0.6, c.face); }
  if (f === U.rip) {
    c.tear = 0.01; c.talk = 0; A.forcePose = 'tear'; BT.scriptHit(A, D, U.dmg, { str: 4, sfx: 'shear' }); D.forcePose = 'airhit';
    FX.impactFrame(4); FX.shakeIt(22); Sound.play('shear'); Sound.play('impactBig'); c.flash = 1; hbPaper(D.x, D.y - 140, 40, 9);
  }
  if (c.tear > 0) c.tear = Math.min(1, c.tear + 0.04);
  if (f > U.rip) { c.face = Math.max(0, c.face - 0.025); c.sheets = Math.max(0, c.sheets - 0.05); D.y = Math.max(GROUND - 120, D.y - 4); c.camY = lerp(c.camY, GROUND - 160, 0.06); }
  if (f >= U.say) c.copy = Math.max(0, c.copy - 0.05);
  if (f === U.say) { A.forcePose = 'stance'; BT.say(A, 'I\'ll speak for myself.', 30); }
  c.flash = Math.max(0, c.flash - 0.05);
  if (f >= U.end) { FX.darkTarget = 0; BT.release(D, dir * 5, -4); return true; }
};
function hbUltBg(g, c) {
  if (c.copy <= 0.005) return;
  const T = c.f, k = c.copy;
  g.save(); g.fillStyle = `rgba(206,204,198,${0.88 * k})`; g.fillRect(0, 0, W, H);
  // photocopier streaks + grain (deterministic pattern)
  g.globalAlpha = 0.25 * k; g.fillStyle = '#3a3836';
  for (let i = 0; i < 9; i++) g.fillRect(0, ((i * 131 + T * 3) % H), W, 1 + (i % 3));
  for (let i = 0; i < 120; i++) g.fillRect((i * 97 + T * 13) % W, (i * 53 + T * 7) % H, 2, 2);
  g.restore();
}
function hbCopyFace(g, x, y, R, k, T, talk, tear) {   // the photocopied smiling face with a paper crown
  const half = (side) => {
    g.save();
    if (tear > 0) { g.translate(side * tear * R * 0.9, tear * R * 0.3); g.rotate(side * tear * 0.5); }
    g.beginPath(); g.moveTo(0, -R * 1.8); for (let i = 0; i <= 10; i++) g.lineTo((i % 2 ? 0.04 : -0.04) * R, -R * 1.5 + i * R * 0.3); g.lineTo(side * R * 2, R * 1.6); g.lineTo(side * R * 2, -R * 1.8); g.closePath(); g.clip();
    // head
    g.fillStyle = '#eceae4'; g.strokeStyle = '#1a1a1a'; g.lineWidth = R * 0.05; g.beginPath(); g.ellipse(0, 0, R * 0.9, R, 0, 0, TAU); g.fill(); g.stroke();
    // toner shading
    g.fillStyle = 'rgba(40,40,40,0.25)'; g.beginPath(); g.ellipse(-R * 0.35, R * 0.15, R * 0.5, R * 0.8, 0, 0, TAU); g.fill();
    // eyes: two tiny dots, far too happy
    g.fillStyle = '#111'; g.beginPath(); g.arc(-R * 0.32, -R * 0.15, R * 0.07, 0, TAU); g.fill(); g.beginPath(); g.arc(R * 0.32, -R * 0.15, R * 0.07, 0, TAU); g.fill();
    g.lineWidth = R * 0.04; g.beginPath(); g.arc(-R * 0.32, -R * 0.24, R * 0.14, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); g.beginPath(); g.arc(R * 0.32, -R * 0.24, R * 0.14, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    // a huge smile that moves when it talks
    const open = talk ? 0.12 + 0.1 * Math.abs(Math.sin(T * 0.35)) : 0.05;
    g.fillStyle = '#111'; g.beginPath(); g.moveTo(-R * 0.55, R * 0.25); g.quadraticCurveTo(0, R * (0.75 + open), R * 0.55, R * 0.25); g.quadraticCurveTo(0, R * (0.45 + open * 0.3), -R * 0.55, R * 0.25); g.fill();
    // paper crown, cut with scissors, taped on
    g.fillStyle = '#dedad0'; g.lineWidth = R * 0.035; g.beginPath(); g.moveTo(-R * 0.75, -R * 0.78);
    for (let i = 0; i <= 6; i++) g.lineTo(-R * 0.75 + i * R * 0.25, -R * (i % 2 ? 1.0 : 1.45)); g.lineTo(R * 0.75, -R * 0.78); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(230,220,170,0.8)'; g.fillRect(-R * 0.8, -R * 0.86, R * 0.3, R * 0.1);
    g.restore();
  };
  g.save(); g.translate(x, y); g.globalAlpha = k; half(-1); half(1); g.restore();
}
function hbUltFg(g, c) {
  const cam = BT && BT.cam; if (!cam) return;
  const A = c.A, D = c.D, T = c.f;
  if (c.face > 0.01) {
    const [sx, sy] = cam.toScreen(D.x + (c.dir || 1) * 60, D.y - 250), R = 130 * cam.z * (0.8 + 0.2 * c.face);
    hbCopyFace(g, sx, sy + (1 - c.face) * 120, R, c.face, T, c.talk > 0 && T < HB_ULT.rip, c.tear);
    // its words pile up around the foe
    g.save(); g.textAlign = 'center'; g.font = `900 30px ${FONT_UI}`;
    const pos = [[-320, -170], [300, -120], [-270, 30], [290, 60]];
    for (let i = 0; i < c.talk; i++) {
      const [bx, by] = pos[i], x = sx + bx, y = sy + by;
      g.fillStyle = '#f4f2ec'; g.strokeStyle = '#111'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, 140, 38, 0, 0, TAU); g.fill(); g.stroke();
      g.fillStyle = '#111'; g.fillText(HB_SAY[i], x, y + 10);
    }
    g.restore();
  }
  if (c.sheets > 0.01) {   // sheets of paper whirling around the foe
    g.save(); cam.apply(g);
    for (let i = 0; i < 10; i++) {
      const a = T * 0.12 + i * TAU / 10, x = D.x + Math.cos(a) * 130 * c.sheets, y = D.y - 110 + Math.sin(a * 1.3) * 80 * c.sheets;
      g.save(); g.translate(x, y); g.rotate(a * 2); g.fillStyle = '#f4f2ec'; g.strokeStyle = '#333'; g.lineWidth = 1.5; g.fillRect(-16, -21, 32, 42); g.strokeRect(-16, -21, 32, 42);
      g.strokeStyle = 'rgba(80,110,170,0.5)'; g.lineWidth = 1; for (let l = -14; l < 20; l += 7) { g.beginPath(); g.moveTo(-13, l); g.lineTo(13, l); g.stroke(); }
      g.restore();
    }
    g.restore();
  }
  if (c.bars > 0.01) { g.fillStyle = '#000'; g.fillRect(0, 0, W, 52 * c.bars); g.fillRect(0, H - 52 * c.bars, W, 52 * c.bars); }
  if (c.flash > 0.01) { g.save(); g.globalAlpha = c.flash * 0.6; g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.restore(); }
}
