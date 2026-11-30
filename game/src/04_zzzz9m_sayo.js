// ============================ SAYO — THE LIVING INK ARTIST ============================
// Hybrid all-rounder / setup / summoner. A calm goth tattoo artist whose imagination comes alive in black ink.
// Look from the approved design draft (soul-breakers/design_sayo/): long black hair with blunt bangs + blonde streaks,
// big black glasses, septum / nose / lip piercings, star necklace, open black puffer jacket, wine top, layered skirt,
// lace thigh-highs with a spider-lily tattoo, fluffy fur boots. She fights with a rotary tattoo machine.
// Core loop (SY_CFG): hit → INK (0-100, slow regen, specials spend it) → TATTOO MARKS on the foe (max 5, 10 s each) →
// companions + traps for pressure → INK STEP to reposition → PERMANENT INK detonates every mark (consumes them).
// Companions are ORIGINAL designs: MOCHI (a round bow-tailed cat spirit) and STARDROP (a pastel cloud-maned pony spirit).
// Determinism: the simulation never rolls dice; rand() is only used for particles (same calls on every peer).
const SY = '#e0213c', SYP = '#ff8ac8', SYV = '#b07cff', SYK = '#0e0a12', SYW = '#fff4fa', SYS = '#d8dbe4';
const SY_RAIN = ['#ff9ab8', '#ffc98a', '#fff29a', '#a8f0c0', '#9ad8ff', '#c8a8ff'];
const SY_CFG = {
  ink: { max: 100, start: 30, regen: 0.045,   // per frame while the round runs (~2.7 / s)
    gain: { L: 4, cL: 4, jL: 4, M: 5, cM: 5, jM: 5, H: 7, cH: 6, jH: 6, LH: 5, FF: 6, sp1: 9, sp1f: 3, sp2: 4, sp2d: 5, counter: 0, sp2f: 0, THROW: 6 } },
  cost: { sp1f: 20, counter: 15, sp2: 18, sp2d: 25 },
  marks: { max: 5, ttl: 600 },
  det: { per: 30, final: 56, interval: 8 },            // Permanent Ink: (marks-1) x per + final; 5 marks = 176 base
  lily: { delay: 32, dmg: 66, bonus: 1.35, hs: 34, hsM: 46, range: 520 },
  kitty: { appear: 16, track: 72, speed: 4.6, life: 160, dmg: 22 },
  rain: { dmg: 50, star: 9, stars: 2, starsMax: 4 },
  step: { dist: 235, gap: 78 },
};

// ---------------------------------- small drawing helpers ----------------------------------
function syStar(g, x, y, R1, col, ol = 0.7) {
  g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R1 * 0.45 : R1; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  g.closePath(); g.fillStyle = col; g.fill(); if (ol) { g.strokeStyle = OUTLINE; g.lineWidth = ol; g.stroke(); }
}
function syHeart(g, x, y, s, col, ol = 0.8) {
  g.beginPath(); g.moveTo(x, y + s * 0.9); g.bezierCurveTo(x - s * 1.3, y, x - s * 0.7, y - s * 1.0, x, y - s * 0.35); g.bezierCurveTo(x + s * 0.7, y - s * 1.0, x + s * 1.3, y, x, y + s * 0.9);
  g.closePath(); g.fillStyle = col; g.fill(); if (ol) { g.strokeStyle = OUTLINE; g.lineWidth = ol; g.stroke(); }
}
function syBow(g, x, y, s, col, ang = 0) {   // a little ribbon bow (cat spirit, costume)
  g.save(); g.translate(x, y); g.rotate(ang); g.fillStyle = col; g.strokeStyle = OUTLINE; g.lineWidth = 0.9;
  for (const d of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(d * s * 1.3, -s * 1.1, d * s * 1.5, 0); g.quadraticCurveTo(d * s * 1.3, s * 1.0, 0, 0); g.fill(); g.stroke(); }
  g.beginPath(); g.arc(0, 0, s * 0.38, 0, TAU); g.fill(); g.stroke(); g.restore();
}
// a red spider lily (higanbana): stem from (x,y) upward; k = bloom 0..1 (petals curl open, stamens extend)
function syLilyDraw(g, x, y, s, k, col = SY, stem = true) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'round'; g.lineJoin = 'round';
  const hgt = 46;
  if (stem) { g.strokeStyle = '#1e3a1e'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(3, -hgt * 0.5, 0, -hgt * Math.min(1, 0.4 + k)); g.stroke(); }
  const top = -hgt * Math.min(1, 0.4 + k); g.translate(0, top);
  const open = clamp(k, 0, 1);
  for (let i = 0; i < 6; i++) {   // recurved ribbon petals
    const a = -Math.PI / 2 + (i - 2.5) * (0.35 + 0.22 * open), L = 6 + 12 * open;
    const ex = Math.cos(a) * L, ey = Math.sin(a) * L * 0.8 + 4 * open;
    g.fillStyle = col; g.strokeStyle = OUTLINE; g.lineWidth = 1;
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a - 0.3) * L * 0.7, Math.sin(a - 0.3) * L * 0.6 - 2, ex, ey);
    g.quadraticCurveTo(ex + Math.cos(a + 1.6) * 3 * open, ey + 3 * open, ex * 0.85, ey + 2); g.quadraticCurveTo(Math.cos(a + 0.3) * L * 0.5, Math.sin(a + 0.3) * L * 0.5, 0, 0); g.fill(); g.stroke();
  }
  if (open > 0.3) {   // long curved stamens
    g.strokeStyle = col; g.lineWidth = 1.1;
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.34, L = 18 + 12 * open; g.beginPath(); g.moveTo(0, -1); g.quadraticCurveTo(Math.cos(a) * L * 0.6, Math.sin(a) * L * 0.75 - 4, Math.cos(a) * L, Math.sin(a) * L * 0.7 - 2); g.stroke();
      g.fillStyle = '#ffd0a0'; g.beginPath(); g.arc(Math.cos(a) * L, Math.sin(a) * L * 0.7 - 2, 1.1, 0, TAU); g.fill(); }
  }
  g.restore();
}
// tattoo glyphs used for marks / floating symbols: 0 heart · 1 star · 2 spider lily · 3 crescent · 4 bow
function syGlyph(g, idx, x, y, s, a = 1, glow = 0) {
  g.save(); g.globalAlpha *= a; g.translate(x, y);
  if (glow > 0 && FX.hq) { const gr = g.createRadialGradient(0, 0, 0, 0, 0, s * 2.4); gr.addColorStop(0, `rgba(255,80,150,${0.5 * glow})`); gr.addColorStop(1, 'rgba(255,80,150,0)'); g.fillStyle = gr; g.fillRect(-s * 2.4, -s * 2.4, s * 4.8, s * 4.8); }
  const ink = SYK;
  if (idx === 0) { syHeart(g, 0, 0, s * 0.9, SYP, 0); g.strokeStyle = ink; g.lineWidth = s * 0.22; g.stroke(); }
  else if (idx === 1) { syStar(g, 0, 0, s, '#ffe9a8', 0); g.strokeStyle = ink; g.lineWidth = s * 0.2; g.stroke(); }
  else if (idx === 2) { const sc = s * 0.05; syLilyDraw(g, 0, 46 * sc + s * 0.15, sc, 1, SY, false); g.strokeStyle = ink; g.lineWidth = s * 0.18; g.beginPath(); g.arc(0, 0, s * 0.95, 0, TAU); g.stroke(); }
  else if (idx === 3) { g.fillStyle = SYV; g.beginPath(); g.arc(0, 0, s, 0.5, TAU - 0.5); g.arc(s * 0.45, 0, s * 0.72, TAU - 0.9, 0.9, true); g.closePath(); g.fill(); g.strokeStyle = ink; g.lineWidth = s * 0.18; g.stroke(); }
  else { syBow(g, 0, 0, s * 0.7, SYP); }
  if (glow > 0.2) { g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,180,220,${0.6 * glow})`; g.lineWidth = s * 0.12; g.beginPath(); g.arc(0, 0, s * 1.25, 0, TAU); g.stroke(); }
  g.restore();
}
// rotary tattoo machine (body space): grip at (x,y) along angle a; big = oversized version for the ultimate
function syMachine(g, x, y, a, R, big = 1, hot = false) {
  const m = R.mono;
  g.save(); g.translate(x, y); g.rotate(a); g.scale(big, big);
  poly(g, [[-3, -3.2], [9, -3.4], [9, 3.4], [-3, 3.2]], m || '#1a1620', R, 1.3);                                   // grip
  poly(g, [[-12, -5], [-2, -5.4], [-2, 5.4], [-12, 5]], m || '#5a3a6a', R, 1.3);                                  // motor body
  if (!m) { g.fillStyle = SYP; g.fillRect(-11, -1.2, 8, 2.4); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(-11, -4.4, 8, 1.2); }
  poly(g, [[9, -2], [14, -1.2], [14, 1.2], [9, 2]], m || '#c8ccd8', R, 1.1);                                       // tip
  if (!m) {
    g.strokeStyle = SYS; g.lineWidth = 1; g.beginPath(); g.moveTo(14, 0); g.lineTo(19, 0); g.stroke();             // needle
    g.fillStyle = SYK; g.beginPath(); g.arc(19.6, 0.4, 1.5, 0, TAU); g.fill();
    if (hot) { g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,120,190,0.8)'; g.beginPath(); g.arc(19.6, 0, 2.6, 0, TAU); g.fill(); }
    g.strokeStyle = '#2a2430'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-12, 3); g.quadraticCurveTo(-18, 8, -16, 14); g.stroke();   // cord
  }
  g.restore();
}
function syInkBlob(g, x, y, rx, ry, a, T, n = 0) {   // a glossy black ink puddle with splashy edges
  if (a <= 0.01 || rx < 1) return;
  g.save(); g.globalAlpha *= Math.min(1, a); g.fillStyle = SYK; g.beginPath();
  for (let i = 0; i <= 24; i++) { const t = i / 24 * TAU, w = 1 + 0.16 * Math.sin(t * 5 + n) + 0.08 * Math.sin(t * 9 + T * 0.05 + n); g.lineTo(x + Math.cos(t) * rx * w, y + Math.sin(t) * ry * w); }
  g.closePath(); g.fill();
  g.fillStyle = 'rgba(200,120,200,0.25)'; g.beginPath(); g.ellipse(x - rx * 0.3, y - ry * 0.35, rx * 0.35, ry * 0.18, 0, 0, TAU); g.fill();
  g.restore();
}
function syInkSplash(x, y, n, sp = 4, col) {   // ink droplets (particles)
  for (let i = 0; i < n; i++) { const a = rand(0, TAU); FX.p({ type: 'spark', x, y, vx: Math.cos(a) * rand(1, sp), vy: Math.sin(a) * rand(1, sp) - 1.5, grav: 0.25, life: rand(16, 30), size: rand(2.5, 4.5), color: col || (i % 4 ? '#140e18' : SYP), add: false }); }
}
function syPetals(x, y, n, sp = 3) { for (let i = 0; i < n; i++) FX.p({ type: 'petal', x: x + rand(-20, 20), y: y + rand(-20, 20), vx: rand(-sp, sp), vy: rand(-sp, sp * 0.4) - 1, life: rand(40, 70), size: rand(4, 7), color: i % 3 ? SY : '#ff5a72', rot: rand(0, TAU), add: false }); }
function sySparkles(x, y, n, cols = SY_RAIN, sp = 3) { for (let i = 0; i < n; i++) FX.p({ type: 'spark', x: x + rand(-8, 8), y: y + rand(-8, 8), vx: rand(-sp, sp), vy: rand(-sp, sp), life: rand(14, 26), size: rand(2, 3.5), color: cols[i % cols.length], add: true }); }

// ---------------------------------- companions (original designs) ----------------------------------
// MOCHI: a round white cat spirit with a big pink bow on her wispy tail, rosy cheeks, a tiny ω mouth and a bell.
function syDrawKitty(g, x, y, s, facing, t, mode, a = 1) {
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(facing * s, s);
  const bob = Math.sin(t * 0.18) * 3, st = mode === 'pounce' ? 1.25 : 1;
  g.translate(0, bob);
  if (FX.hq) { const gr = g.createRadialGradient(0, 0, 4, 0, 0, 46); gr.addColorStop(0, 'rgba(255,190,230,0.35)'); gr.addColorStop(1, 'rgba(255,190,230,0)'); g.fillStyle = gr; g.fillRect(-46, -46, 92, 92); }
  // ghostly tail curling up, bow at the tip
  g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 6; g.lineCap = 'round';
  const tw = Math.sin(t * 0.22) * 4;
  g.beginPath(); g.moveTo(-12, 8); g.quadraticCurveTo(-30, 4 + tw, -26, -14 + tw); g.stroke();
  g.strokeStyle = OUTLINE; g.lineWidth = 1; g.stroke();
  syBow(g, -26, -16 + tw, 6.5, SYP, -0.4);
  // body
  g.fillStyle = '#ffffff'; g.strokeStyle = OUTLINE; g.lineWidth = 1.6;
  g.beginPath(); g.ellipse(-2, 10, 16 * st, 11, 0, 0, TAU); g.fill(); g.stroke();
  // paws
  for (const px of mode === 'pounce' ? [14, 18] : [-8, 6]) { g.beginPath(); g.ellipse(px, 19, 4.5, 3.4, 0, 0, TAU); g.fill(); g.stroke(); }
  // head (big, round) + ears
  for (const ex of [-11, 9]) { g.beginPath(); g.moveTo(ex - 7, -14); g.lineTo(ex, -27); g.lineTo(ex + 7, -14); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffc0d8'; g.beginPath(); g.moveTo(ex - 3.5, -16); g.lineTo(ex, -23); g.lineTo(ex + 3.5, -16); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; }
  g.beginPath(); g.ellipse(0, -6, 19, 15, 0, 0, TAU); g.fill(); g.stroke();
  // face: closed happy eyes when attacking, big dot eyes otherwise
  g.fillStyle = OUTLINE; g.strokeStyle = OUTLINE; g.lineWidth = 1.6;
  if (mode === 'pounce' || mode === 'happy') { for (const ex of [-6, 8]) { g.beginPath(); g.arc(ex, -6, 3, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } }
  else for (const ex of [-6, 8]) { g.beginPath(); g.ellipse(ex, -6, 2.4, 3.2, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + 0.8, -7.2, 0.9, 0, TAU); g.fill(); g.fillStyle = OUTLINE; }
  g.fillStyle = 'rgba(255,120,160,0.55)'; g.beginPath(); g.ellipse(-12, 0, 3.4, 2, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(14, 0, 3.4, 2, 0, 0, TAU); g.fill();
  g.strokeStyle = OUTLINE; g.lineWidth = 1.1; g.beginPath(); g.arc(-0.5, 0, 2, 0.2, Math.PI - 0.2); g.arc(3.5, 0, 2, 0.2, Math.PI - 0.2); g.stroke();   // ω mouth
  // whiskers
  g.lineWidth = 0.8; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 14, -1); g.lineTo(d * 23, -3); g.moveTo(d * 14, 1); g.lineTo(d * 23, 2); g.stroke(); }
  // collar + bell
  g.fillStyle = SYP; g.fillRect(-9, 4, 18, 3); g.fillStyle = '#ffd860'; g.beginPath(); g.arc(1, 8, 2.6, 0, TAU); g.fill(); g.stroke();
  g.restore();
}
// STARDROP: a small translucent lavender pony spirit with a rainbow cloud mane, a glowing star forelock and sparkly eyes.
function syDrawPony(g, x, y, s, facing, t, a = 1, fire = 0) {
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(facing * s, s);
  const bob = Math.sin(t * 0.15) * 2.5; g.translate(0, bob);
  if (FX.hq) { const gr = g.createRadialGradient(0, -4, 4, 0, -4, 56); gr.addColorStop(0, 'rgba(200,170,255,0.35)'); gr.addColorStop(1, 'rgba(200,170,255,0)'); g.fillStyle = gr; g.fillRect(-56, -60, 112, 112); }
  g.lineCap = 'round'; g.lineJoin = 'round';
  // rainbow tail (bands)
  SY_RAIN.forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 3.4; g.beginPath(); const w = Math.sin(t * 0.2 + i * 0.5) * 3; g.moveTo(-18, -2 + i * 1.6); g.quadraticCurveTo(-34, -10 + i * 2 + w, -40, 6 + i * 2.2 + w); g.stroke(); });
  // legs
  g.strokeStyle = OUTLINE; g.lineWidth = 5.4; const lg = (lx, ph) => { const k = Math.sin(t * 0.3 + ph) * 3; g.beginPath(); g.moveTo(lx, 4); g.lineTo(lx + k, 18); g.stroke(); };
  for (const [lx, ph] of [[-12, 0], [-6, 2], [8, 1], [13, 3]]) lg(lx, ph);
  g.strokeStyle = '#e8dcff'; g.lineWidth = 3.6; for (const [lx, ph] of [[-12, 0], [-6, 2], [8, 1], [13, 3]]) lg(lx, ph);
  // body
  g.fillStyle = 'rgba(226,212,255,0.95)'; g.strokeStyle = OUTLINE; g.lineWidth = 1.5;
  g.beginPath(); g.ellipse(0, 0, 20, 11, 0, 0, TAU); g.fill(); g.stroke();
  // neck + head
  g.beginPath(); g.moveTo(10, -6); g.quadraticCurveTo(16, -18, 20, -22); g.lineTo(28, -14); g.quadraticCurveTo(22, -6, 18, 2); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(24, -22, 11, 9, 0.25, 0, TAU); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(32, -17, 5.5, 4.4, 0.25, 0, TAU); g.fill(); g.stroke();   // snout
  g.beginPath(); g.moveTo(18, -29); g.lineTo(20, -37); g.lineTo(24, -30); g.closePath(); g.fill(); g.stroke();     // ear
  // rainbow cloud mane
  SY_RAIN.forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(14 - i * 2.6, -26 + i * 3.4 + Math.sin(t * 0.2 + i) * 0.8, 5.4 - i * 0.3, 0, TAU); g.fill(); });
  // star forelock (glowing)
  g.save(); if (FX.hq) { g.shadowColor = '#fff29a'; g.shadowBlur = 8; } syStar(g, 25, -32, 5 + fire * 2, '#fff29a', 0.8); g.restore();
  // big sparkly eye
  g.fillStyle = '#3a2a6a'; g.beginPath(); g.ellipse(26, -22, 2.8, 3.6, 0.2, 0, TAU); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(27, -23.6, 1.2, 0, TAU); g.fill(); g.beginPath(); g.arc(25.4, -20.8, 0.6, 0, TAU); g.fill();
  g.strokeStyle = OUTLINE; g.lineWidth = 1; g.beginPath(); g.moveTo(23, -26.4); g.lineTo(21.5, -28); g.stroke();
  g.fillStyle = 'rgba(255,140,190,0.5)'; g.beginPath(); g.ellipse(29, -16, 2.6, 1.6, 0, 0, TAU); g.fill();
  // small star mark on the flank
  syStar(g, -4, -1, 3.6, '#ffc98a', 0.6);
  g.restore();
}

// ---------------------------------- face ----------------------------------
function sayoFace(g, r, c, o) {
  chibiFace(g, r, c, o);
  const e = o.expr || 'normal';
  g.save(); g.lineCap = 'round';
  if (e === 'normal' || e === 'grin') { g.strokeStyle = c.lip; g.lineWidth = 0.075 * r; g.beginPath(); g.moveTo(0.64 * r, 0.73 * r); g.quadraticCurveTo(0.72 * r, 0.75 * r, 0.8 * r, 0.71 * r); g.stroke(); }
  g.fillStyle = SYS; g.beginPath(); g.arc(0.93 * r, 0.42 * r, 0.035 * r, 0, TAU); g.fill();                       // nose stud
  g.strokeStyle = SYS; g.lineWidth = 0.035 * r; g.beginPath(); g.arc(1.0 * r, 0.52 * r, 0.055 * r, -0.3, Math.PI + 0.3); g.stroke();   // septum
  for (const [x, y] of [[0.6, 0.84], [0.84, 0.81]]) { g.fillStyle = SYS; g.beginPath(); g.arc(x * r, y * r, 0.04 * r, 0, TAU); g.fill(); }   // lip studs
  // big black glasses (thick rounded-square frames, light tint)
  const rr = (x, y, w, h, k) => { g.beginPath(); g.moveTo(x + k, y); g.lineTo(x + w - k, y); g.quadraticCurveTo(x + w, y, x + w, y + k); g.lineTo(x + w, y + h - k); g.quadraticCurveTo(x + w, y + h, x + w - k, y + h); g.lineTo(x + k, y + h); g.quadraticCurveTo(x, y + h, x, y + h - k); g.lineTo(x, y + k); g.quadraticCurveTo(x, y, x + k, y); g.closePath(); };
  g.fillStyle = c.lens; rr(0.16 * r, -0.13 * r, 0.66 * r, 0.68 * r, 0.16 * r); g.fill();
  g.strokeStyle = c.frame; g.lineWidth = 0.1 * r; g.stroke();
  g.fillStyle = c.lens; rr(0.88 * r, -0.12 * r, 0.14 * r, 0.64 * r, 0.05 * r); g.fill(); g.lineWidth = 0.08 * r; g.stroke();
  g.lineWidth = 0.07 * r; g.beginPath(); g.moveTo(0.82 * r, 0.1 * r); g.lineTo(0.88 * r, 0.1 * r); g.stroke();
  g.beginPath(); g.moveTo(0.17 * r, 0.04 * r); g.lineTo(-0.12 * r, 0.06 * r); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 0.04 * r; g.beginPath(); g.moveTo(0.3 * r, 0.42 * r); g.lineTo(0.5 * r, -0.04 * r); g.stroke();
  if (c.glint) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,140,200,0.7)'; g.beginPath(); g.arc(0.68 * r, 0.02 * r, 0.06 * r, 0, TAU); g.fill(); g.restore(); }
  g.restore();
}

// ---------------------------------- the fighter ----------------------------------
let SY_SK = null;   // skeleton of the figure being drawn (set in weaponBack, used by drawBoot for the thigh-high tops)
const SAYO = {
  id: 'sayo', name: 'ALEYNA', jp: 'アレイナ', title: 'The Living Ink Artist', titleJp: '生ける墨の彫師',
  style: 'HYBRID ALL-ROUNDER / SETUP', desc: 'A calm goth tattoo artist whose imagination comes alive in black ink. She tattoos marks onto her opponents, sends her cute spirit companions after them, grows spider lilies from the floor and finally makes every mark explode — PERMANENT INK.',
  stats: { power: 3, speed: 3, range: 3, defense: 3 },
  scale: 1.0, health: 1000, walk: 4.4, backWalk: 4.0, jumpV: -17, jumpX: 5, dashV: 14, backdashV: 11, backdashInv: 9, juggleMax: 6,
  voicePitch: 1.12, voiceRate: 0.92,
  colors: {
    skin: '#fbe7dd', hair: '#2a2530', hair2: '#1c1820', streak: '#d9b56e', top: '#1c1a20', leg: '#27222c', lace: '#4a4252', boot: '#201c22', foot: '#201c22',
    uarm: '#2c2a32', farm: '#2c2a32', hand: '#fbe7dd', cuff: '#18161c', belt: null, eye: '#a0283e', eye2: '#2a0a12', accent: SY, brow: '#2a2530',
    warm: '#38323c', sole: '#141016', pad: '#201c22', inner: '#8a1c34', jacket: '#2c2a32', jacket2: '#4a4752', shirt: '#1c1a20', skirt: '#1e1a22', skirt2: '#3c3444',
    lip: '#4a1424', frame: '#0c0a0e', lens: 'rgba(70,40,70,0.16)', lily: SY, starC: '#e9e6ef', alt: 0, hoodUp: 0, male: 0,
    prop: 'needle', big: 0, hot: 0, vsign: 0, glint: 0,
  },
  afterColors: [SYK, SYP, SY],
  stance: { t: 0.06, hd: 0.06, fa1: 0.42, fa2: 1.25, ba1: 0.32, ba2: 1.6, fl1: 0.3, fl2: 0.06, bl1: -0.26, bl2: -0.14 },
  poses: {
    walk: { wk: 0.8, fl1: 0.5, bl1: -0.3, fl2: 0.1, bl2: -0.2, fa1: 0.4, fa2: 1.2, ba1: 0.7 },
    dash: { t: 0.4, hd: 0.0, fa1: -0.3, fa2: -0.1, ba1: -0.6, ba2: -0.3, fl1: 0.9, fl2: 0.25, bl1: -0.55, bl2: -0.75 },
    peace: { t: -0.04, hd: 0.16, fa1: 1.45, fa2: 2.6, ba1: 0.5, ba2: 1.6, fl1: 0.16, fl2: 0.04, bl1: -0.06, bl2: -0.2 },
    hood: { t: -0.02, hd: 0.14, fa1: 2.7, fa2: 3.9, ba1: 0.35, ba2: 0.9, fl1: 0.14, fl2: 0.04, bl1: -0.08, bl2: -0.18 },
    shot_w: { t: -0.06, hd: 0.04, fa1: 1.1, fa2: 2.5, ba1: 0.5, ba2: 1.6, fl1: 0.3, fl2: 0.06, bl1: -0.26, bl2: -0.14 },
    shot: { t: 0.16, hd: 0.06, fa1: 1.55, fa2: 1.6, ba1: 0.2, ba2: 0.8, fl1: 0.5, fl2: 0.1, bl1: -0.4, bl2: -0.16 },
    line_w: { t: -0.14, hd: 0.1, fa1: 2.7, fa2: 3.3, ba1: 0.3, ba2: 1.2, fl1: 0.32, fl2: 0.05, bl1: -0.3, bl2: -0.12 },
    line: { t: 0.32, hd: 0.02, fa1: 1.1, fa2: 0.8, ba1: -0.3, ba2: 0.4, fl1: 0.62, fl2: 0.12, bl1: -0.44, bl2: -0.2 },
    plant: { t: 0.5, hd: 0.3, fa1: 0.3, fa2: 0.2, ba1: 1.0, ba2: 2.0, fl1: 1.3, fl2: -0.25, bl1: -0.25, bl2: -1.5, hipH: 62 },
    summon_w: { t: -0.08, hd: -0.1, fa1: 0.7, fa2: 1.5, ba1: 0.6, ba2: 1.4, fl1: 0.22, fl2: 0.05, bl1: -0.2, bl2: -0.1 },
    summon: { t: 0.04, hd: 0.06, fa1: 1.95, fa2: 2.4, ba1: 1.3, ba2: 1.8, fl1: 0.28, fl2: 0.04, bl1: -0.24, bl2: -0.1 },
    draw: { t: 0.0, hd: 0.12, fa1: 2.3, fa2: 2.7, ba1: 0.3, ba2: 1.0, fl1: 0.24, fl2: 0.05, bl1: -0.2, bl2: -0.1 },
    draw2: { t: 0.06, hd: 0.08, fa1: 1.6, fa2: 1.9, ba1: 0.3, ba2: 1.0, fl1: 0.26, fl2: 0.05, bl1: -0.22, bl2: -0.1 },
    dissolve: { t: 0.32, hd: 0.34, fa1: 0.9, fa2: 2.4, ba1: 0.9, ba2: 2.3, fl1: 0.7, fl2: 0.6, bl1: -0.1, bl2: -0.6, hipH: 64 },
    snap: { t: -0.08, hd: -0.12, fa1: 2.95, fa2: 3.15, ba1: 0.4, ba2: 1.6, fl1: 0.2, fl2: 0.04, bl1: -0.18, bl2: -0.12 },
    tattoo: { t: 0.24, hd: 0.22, fa1: 1.5, fa2: 1.95, ba1: 1.1, ba2: 1.5, fl1: 0.42, fl2: 0.08, bl1: -0.32, bl2: -0.12 },
    tattoo2: { t: 0.26, hd: 0.24, fa1: 1.42, fa2: 1.72, ba1: 1.15, ba2: 1.55, fl1: 0.42, fl2: 0.08, bl1: -0.32, bl2: -0.12 },
    defeat: { ground: 0, hipH: 16, t: -0.3, hd: 0.36, fa1: 0.95, fa2: 1.85, ba1: -0.75, ba2: -0.55, fl1: 1.45, fl2: 1.3, bl1: 1.15, bl2: 2.4 },
    intro: { t: -0.02, hd: 0.14, fa1: 2.7, fa2: 3.9, ba1: 0.35, ba2: 0.9, fl1: 0.14, fl2: 0.04, bl1: -0.08, bl2: -0.18 },
    victory: { t: -0.04, hd: 0.16, fa1: 1.45, fa2: 2.6, ba1: 0.5, ba2: 1.6, fl1: 0.16, fl2: 0.04, bl1: -0.06, bl2: -0.2 },
    dive: { base: 'jump', t: 0.5, hd: 0.3, fa1: 2.3, fa2: 2.1 },
  },
  intro: 'Hold still. I don\'t make mistakes.',
  wins: ['No regrets. Only ink.', 'That one turned out really pretty. You\'re welcome.', 'Come back when it heals. I\'ll do the other arm.'],
  hairBack(g, r, c, R) {
    polyR(g, r, [[0.6, -0.9], [0.0, -1.18], [-0.8, -1.02], [-1.22, -0.4], [-1.3, 0.6], [-1.32, 1.8], [-1.3, 2.9], [-0.9, 3.0], [-0.5, 2.92], [-0.2, 2.0], [-0.1, 0.9], [0.1, 0.3]], c.hair, R);
    if (!R.mono) { g.strokeStyle = 'rgba(255,255,255,0.07)'; g.lineWidth = 0.06 * r; for (const x of [-1.0, -0.7]) { g.beginPath(); g.moveTo(x * r, 0); g.lineTo((x - 0.05) * r, 2.7 * r); g.stroke(); } }
  },
  hairFront(g, r, c, R) {
    skullHair(g, r, c, R);
    polyR(g, r, [[-0.42, -0.98], [0.3, -1.1], [0.98, -0.78], [1.16, -0.3], [1.08, -0.28], [0.1, -0.28], [0.04, -0.5]], c.hair, R);
    polyR(g, r, [[-0.2, -0.4], [0.12, -0.24], [0.16, 0.8], [0.14, 1.75], [-0.16, 1.82], [-0.2, 0.9], [-0.34, 0.0]], c.hair, R);
    polyR(g, r, [[0.98, -0.5], [1.12, -0.1], [1.1, 0.7], [1.0, 0.8], [0.94, 0.2]], c.hair2, R);
    if (R.mono) return;
    g.fillStyle = c.streak;
    for (const [x0, w] of [[0.4, 0.07], [0.74, 0.06]]) { g.beginPath(); g.moveTo(x0 * r, -1.0 * r); g.lineTo((x0 + w) * r, -0.98 * r); g.lineTo((x0 + w + 0.03) * r, -0.29 * r); g.lineTo((x0 + 0.02) * r, -0.29 * r); g.closePath(); g.fill(); }
    shine(g, r, [[-0.1, -0.86], [0.5, -0.92]], R);
    g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 0.04 * r; g.beginPath(); g.arc(0.1 * r, -0.3 * r, 0.8 * r, -2.2, -1.5); g.stroke();
    if (c.hoodUp) {
      polyR(g, r, [[-1.42, 1.2], [-1.48, -0.3], [-1.0, -1.28], [0.1, -1.46], [0.98, -1.08], [1.32, -0.42], [1.22, -0.36], [0.9, -0.86], [0.1, -1.18], [-0.86, -0.96], [-1.2, -0.2], [-1.1, 1.1]], c.alt ? '#e8e6ec' : c.jacket, R);
      if (c.alt) { g.strokeStyle = '#141216'; g.lineWidth = 0.14 * r; for (const y of [-0.9, -0.4, 0.1, 0.6]) { g.beginPath(); g.moveTo(-1.42 * r, y * r); g.lineTo(-1.12 * r, (y - 0.1) * r); g.stroke(); } }
    }
  },
  neckWear(g, sk, p, c, R) {
    const n = sk.neck;
    if (R.mono) return;
    g.strokeStyle = SYS; g.lineWidth = 0.8; g.beginPath(); g.moveTo(n[0] - 7, n[1] - 1); g.quadraticCurveTo(n[0] + 1, n[1] + 12, n[0] + 8, n[1] - 2); g.stroke();
    syStar(g, n[0] + 1.5, n[1] + 11, 3.6, c.starC);
  },
  torsoDetail(g, L, bw, c, R) {
    if (c.alt) {   // ARCADE: oversized black-and-white striped hoodie + kangaroo pocket
      g.fillStyle = '#141216'; for (let y = -L - 4; y < 8; y += 8) g.fillRect(-20 * bw, y, 40 * bw, 4);
      g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(-6 * bw, -L * 0.36, 18 * bw, L * 0.3);
      g.strokeStyle = '#e8e6ec'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(4 * bw, -L + 2); g.lineTo(4 * bw, -L * 0.6); g.moveTo(8 * bw, -L + 2); g.lineTo(8.5 * bw, -L * 0.62); g.stroke();
      return;
    }
    g.fillStyle = c.inner; g.beginPath(); g.moveTo(-3 * bw, -L - 4); g.lineTo(15 * bw, -L - 4); g.lineTo(7 * bw, -L * 0.42); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.13)'; g.lineWidth = 1; g.beginPath(); g.moveTo(7 * bw, -L * 0.42); g.lineTo(6 * bw, 2); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.35)'; for (const y of [0.32, 0.14]) { g.beginPath(); g.arc(7 * bw, -L * y, 1.2, 0, TAU); g.fill(); }
    g.fillStyle = c.jacket; g.beginPath(); g.moveTo(-22 * bw, -L - 6); g.lineTo(-2 * bw, -L - 6); g.quadraticCurveTo(-4 * bw, -L * 0.5, -1 * bw, 8); g.lineTo(-22 * bw, 8); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(13 * bw, -L - 4); g.lineTo(20 * bw, -L - 4); g.lineTo(20 * bw, 8); g.lineTo(12 * bw, 8); g.quadraticCurveTo(14 * bw, -L * 0.5, 13 * bw, -L - 4); g.closePath(); g.fill();
    g.strokeStyle = c.jacket2; g.lineWidth = 1.6; for (let y = -L + 6; y < 4; y += 10) { g.beginPath(); g.moveTo(-20 * bw, y); g.quadraticCurveTo(-11 * bw, y + 3, -3 * bw, y); g.stroke(); g.beginPath(); g.moveTo(13 * bw, y); g.lineTo(20 * bw, y + 1); g.stroke(); }
    g.strokeStyle = SYS; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-2 * bw, -L * 0.8); g.quadraticCurveTo(-4 * bw, -L * 0.4, -1.5 * bw, 4); g.stroke();
  },
  torsoOver(g, L, bw, c, R) {
    if (R.mono) return;
    poly(g, [[-15 * bw, -6], [-1 * bw, -4], [0, 7], [-16 * bw, 8]], c.alt ? '#e8e6ec' : c.jacket, R, 2.2);
    if (c.alt) poly(g, [[-15 * bw, -6], [14 * bw, -6], [14 * bw, 2], [-16 * bw, 2]], '#141216', R, 2);
    else poly(g, [[12 * bw, -5], [17 * bw, -5], [17 * bw, 7], [12 * bw, 7]], c.jacket, R, 2.2);
  },
  weaponBack(g, sk, p, c, R) {
    SY_SK = sk;
    if (c.hoodUp) return;
    const n = sk.neck;
    poly(g, [[n[0] - 22, n[1] + 2], [n[0] - 16, n[1] - 10], [n[0] - 2, n[1] - 9], [n[0] + 6, n[1] + 2], [n[0] - 6, n[1] + 12], [n[0] - 20, n[1] + 12]], R.mono || (c.alt ? '#e8e6ec' : c.jacket), R, 2.4);
    if (!R.mono && !c.alt) { g.strokeStyle = c.jacket2; g.lineWidth = 1.4; g.beginPath(); g.moveTo(n[0] - 18, n[1]); g.quadraticCurveTo(n[0] - 8, n[1] - 4, n[0] + 2, n[1]); g.stroke(); }
  },
  shoulderOver(g, sk, p, c, R) {
    if (R.mono) return;
    const seg = (A, B, col, n) => { g.strokeStyle = col; g.lineWidth = 1.5; for (let i = 1; i < n; i++) { const P = lerpP(A, B, i / n), a = Math.atan2(B[1] - A[1], B[0] - A[0]) + Math.PI / 2, w = 7.5; g.beginPath(); g.moveTo(P[0] - Math.cos(a) * w, P[1] - Math.sin(a) * w); g.lineTo(P[0] + Math.cos(a) * w, P[1] + Math.sin(a) * w); g.stroke(); } };
    if (c.alt) { g.save(); g.lineCap = 'butt'; const st = (A, B) => { for (let i = 0; i < 4; i++) { const P = lerpP(A, B, (i + 0.5) / 4), a = Math.atan2(B[1] - A[1], B[0] - A[0]) + Math.PI / 2; g.strokeStyle = '#141216'; g.lineWidth = 3; g.beginPath(); g.moveTo(P[0] - Math.cos(a) * 8, P[1] - Math.sin(a) * 8); g.lineTo(P[0] + Math.cos(a) * 8, P[1] + Math.sin(a) * 8); g.stroke(); } }; st(sk.sF, sk.fe); st(sk.fe, lerpP(sk.fe, sk.fh, 0.5)); g.restore(); return; }
    seg(sk.sF, sk.fe, c.jacket2, 3); seg(sk.fe, lerpP(sk.fe, sk.fh, 0.5), c.jacket2, 2);
  },
  weaponFront(g, sk, p, c, R) {
    const a = Math.atan2(sk.fh[1] - sk.fe[1], sk.fh[0] - sk.fe[0]);
    if (c.vsign && !R.mono) {   // peace sign: two raised fingers
      for (const d of [-0.32, 0.12]) { const b = a + d; limb(g, sk.fh, [sk.fh[0] + Math.cos(b) * 13, sk.fh[1] + Math.sin(b) * 13], 2.6, 2.3, c.hand, R, false); }
      return;
    }
    if (c.prop === 'needle' || c.prop === 'big') syMachine(g, sk.fh[0] + Math.cos(a) * 2, sk.fh[1] + Math.sin(a) * 2, a, R, c.prop === 'big' ? 1.9 : 1, !!c.hot);
  },
  drawSkirt(g, sk, p, c, R, o) {
    const h = sk.hip, fl = Math.sin(((o && o.T) || 0) * 0.1) * 1.5;
    const tier = (w, d, col) => { const pts = [[h[0] - 14, h[1] - 6]]; const n = 7; for (let i = 0; i <= n; i++) { const t = i / n; pts.push([h[0] - w + t * w * 2 + fl, h[1] + d + (i % 2 ? 4 : 0) - t * 2]); } pts.push([h[0] + 14, h[1] - 6]); poly(g, pts, R.mono || col, R, 2.2); };
    tier(23, 15, c.skirt2); tier(21, 9, c.skirt);
  },
};
function syBoot(g, K, F, c, R, back, b) {   // thigh-high lace stockings (+ spider-lily tattoo on the thigh) and fluffy black fur boots
  if (SY_SK) {
    const Hp = SY_SK.hip, A = lerpP(Hp, K, 0.2), B = lerpP(Hp, K, 0.76);
    limb(g, A, B, 9.8 * b, 9.0 * b, c.skin, R, back);
    if (!R.mono) {
      const a = Math.atan2(K[1] - Hp[1], K[0] - Hp[0]) + Math.PI / 2;
      g.strokeStyle = c.lace; g.lineWidth = 3.2; g.beginPath(); g.moveTo(B[0] - Math.cos(a) * 9.6, B[1] - Math.sin(a) * 9.6); g.lineTo(B[0] + Math.cos(a) * 9.6, B[1] + Math.sin(a) * 9.6); g.stroke();
      g.fillStyle = c.lace; for (let i = -2; i <= 2; i++) { g.beginPath(); g.arc(B[0] + Math.cos(a) * i * 3.8, B[1] + Math.sin(a) * i * 3.8 - 1.4, 1.6, Math.PI, TAU); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,0.07)'; for (let t = 0.84; t < 1.0; t += 0.09) { const P = lerpP(Hp, K, t); g.beginPath(); g.arc(P[0], P[1], 1.3, 0, TAU); g.fill(); }
      if (!back) syLilyDraw(g, lerp(A[0], B[0], 0.5) + 2, lerp(A[1], B[1], 0.5) + 6, 0.18, 1, c.lily);
      if (back) { g.fillStyle = 'rgba(10,0,26,0.3)'; g.beginPath(); g.arc(lerp(A[0], B[0], 0.5), lerp(A[1], B[1], 0.5), 9, 0, TAU); g.fill(); }
    }
  }
  limb(g, K, F, 8 * b, 5.8 * b, c.leg, R, back);
  chunkyBoot(g, K, F, c, R, back, b);
  if (R.mono) return;
  const M = lerpP(K, F, 0.3), a = Math.atan2(F[1] - M[1], F[0] - M[0]) + Math.PI / 2;
  g.strokeStyle = 'rgba(255,255,255,0.16)'; g.lineWidth = 1.1;
  for (let i = 0; i <= 8; i++) { const P = lerpP(M, F, i / 8 * 0.85), w = 9 + i * 0.3; for (const sd of [-1, 1]) { const x = P[0] + Math.cos(a) * w * sd, y = P[1] + Math.sin(a) * w * sd; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 3 * sd + 1, y + Math.sin(a) * 3 * sd + 2); g.stroke(); } }
  g.fillStyle = c.warm; g.strokeStyle = OUTLINE; g.lineWidth = 1.4; g.beginPath();
  for (let i = 0; i <= 10; i++) { const t = i / 10, rr = 12 + (i % 2) * 2.5; g.lineTo(M[0] + Math.cos(Math.PI * t) * rr, M[1] - Math.sin(Math.PI * t) * 5 + (i % 2) * 2); }
  for (let i = 10; i >= 0; i--) { const t = i / 10; g.lineTo(M[0] + Math.cos(Math.PI * t) * 12, M[1] + Math.sin(Math.PI * t) * 4); }
  g.closePath(); g.fill(); g.stroke();
}
makeChibi(SAYO, { build: { arm: 1.12, leg: 0.97, torso: 1.06 }, colors: {} });
SAYO.drawBoot = syBoot;
SAYO.faceFn = sayoFace;
SAYO.colors.belt = null;

// ---------------------------------- state → look (draw-only) ----------------------------------
const SY_PAL = {};
SAYO.palette = F => {
  const arc = F.variant === 5 && typeof cosPal === 'function' ? cosPal(SAYO) : null;   // arcade skin OFF DUTY: its outfit palette is the base
  const key = (arc ? 'a' : '') + (F.syProp || '') + '|' + (F.syHot ? 1 : 0) + '|' + (F.syV ? 1 : 0) + '|' + (F.syHood ? 1 : 0) + '|' + (F.syGlint ? 1 : 0);
  return SY_PAL[key] || (SY_PAL[key] = { ...(arc || SAYO.colors), prop: F.syProp || null, hot: F.syHot ? 1 : 0, vsign: F.syV ? 1 : 0, hoodUp: F.syHood ? 1 : 0, glint: F.syGlint ? 1 : 0 });
};
SAYO.initFighter = F => {
  F.ink = SY_CFG.ink.start; F.inkShow = F.ink; F.inkFlash = 0;
  F.syProp = 'needle'; F.syHot = false; F.syV = false; F.syHood = false; F.syGlint = false;
  F.syMarkN = 0; F.syCmN = 0; F.syFx = null; F.syStepDir = 1; F.syStats = { marks: 0, det: 0, maxDet: 0, kitty: 0, pony: 0, lily: 0, steps: 0, inkGain: 0 };
};
function syMarks(D) { return (D && D.syMarks) ? D.syMarks.length : 0; }
function syAddMark(F, D, n = 1) {
  if (!D || D.ko || !F || !F.syStats) return 0;   // only Sayo marks (a reflected ink shot owned by someone else does nothing)
  if (!D.syMarks) D.syMarks = [];
  const C = SY_CFG.marks; let added = 0;
  for (let i = 0; i < n; i++) {
    if (D.syMarks.length >= C.max) { let o = D.syMarks[0]; for (const m of D.syMarks) if (m.ttl < o.ttl) o = m; o.ttl = C.ttl; o.t = 0; continue; }   // full: refresh the oldest, never more than the cap
    D.syMarks.push({ ttl: C.ttl, t: 0, s: F.syMarkN % 5, slot: D.syMarks.length }); F.syMarkN++; added++;
  }
  D.syMarkBy = F; F.syStats.marks += added;
  const P = syMarkPos(D, D.syMarks.length - 1);
  FX.ring(P[0], P[1], SYP, 4, 40, 12, 2.5, 0.5); sySparkles(P[0], P[1], 6, [SYP, '#ffffff', SY]);
  FX.wtext(D.x, D.y - 236 * D.s, D.syMarks.length >= C.max ? 'TATTOO ×5 · FULL' : 'TATTOO ×' + D.syMarks.length, { size: 18, color: SYP, stroke: SYK, life: 28, vy: -0.8 });
  Sound.play('syMark');
  return added;
}
const SY_SLOTS = [[-6, -150], [14, -118], [-12, -92], [16, -170], [2, -62]];
function syMarkPos(D, i) { const s = SY_SLOTS[i % 5], k = D.s || 1; return [D.x + s[0] * k * D.facing, D.y + s[1] * k]; }
function syGainInk(F, amt, x, y) {
  if (amt <= 0 || !F || F.ko || !F.syStats) return;
  const before = F.ink; F.ink = Math.min(SY_CFG.ink.max, F.ink + amt); const got = F.ink - before; if (got <= 0) return;
  F.syStats.inkGain += got; F.inkFlash = 10;
  if (x !== undefined) for (let i = 0; i < Math.min(5, Math.ceil(got)); i++) FX.p({ type: 'spark', x: x + rand(-10, 10), y: y + rand(-10, 10), vx: (F.x - x) * 0.03 + rand(-1, 1), vy: rand(-3, -1), life: 22, size: 3, color: i % 2 ? '#140e18' : SYP, add: false });
  if (before < SY_CFG.ink.max && F.ink >= SY_CFG.ink.max) FX.wtext(F.x, F.y - 240 * F.s, 'INK FULL', { size: 18, color: '#ffffff', stroke: SY, life: 30 });
}
function sySpend(F, k) { const c = SY_CFG.cost[k] || 0; F.ink = Math.max(0, F.ink - c); if (c) syInkSplash(F.x + F.facing * 20, F.y - 110, 5, 2); }
const syCan = k => F => F.ink >= (SY_CFG.cost[k] || 0);
SAYO.statePose = F => {
  if (F.state === 'defeat') return F.sf < 26 ? ['hit', 0.2] : ['defeat', 0.07];
  if (F.state === 'victory' && !F.cos) return [F.sf < 30 ? 'draw' : 'peace', 0.12];
  if (F.state === 'intro' && !F.cos) return [F.sf < 60 ? 'hood' : 'stance', 0.12];
  if (F.state === 'dash') return ['dash', 0.4];
  return null;
};
SAYO.idlePose = F => { const k = F.T % 480; return k > 300 && k < 340 ? 'draw2' : null; };   // idly sketches in the air
SAYO.tick = F => {
  const O = F.opp; if (!O) return;
  const live = BT && BT.phase === 'fight' && !F.ko;
  // look
  if (F.state !== 'cine') {
    const s = F.state;
    F.syV = s === 'victory' && F.sf >= (F.cos ? 64 : 30);
    F.syHood = s === 'intro' && F.sf < (F.cos ? 40 : 46);
    F.syProp = F.syV ? null : 'needle';
    F.syHot = s === 'attack' && !!F.move && F.mf <= (F.move.st || 0) + (F.move.act || 0) + 4;
    F.syGlint = s === 'attack' && F.moveKey === 'sp2f';
    if (s === 'intro' && !F.cos && F.sf === 46) { Sound.play('syInk', 0.5); FX.p({ type: 'smoke', x: F.x, y: F.y - 170, vx: 0, vy: -0.5, life: 20, size: 10, grow: 0.3, color: 'rgba(40,30,50,0.4)', add: false }); }
    if (F.syHot && F.T % 3 === 0 && !F.hidden) { const h = F.handW('f'); FX.p({ type: 'spark', x: h[0] + F.facing * 14, y: h[1], vx: F.facing * rand(0.2, 1), vy: rand(-0.6, 0.4), life: 10, size: 1.8, color: F.T % 2 ? SYP : '#140e18', add: false }); }
    if ((s === 'idle' || s === 'walk') && F.T % 40 === 0 && !F.hidden) { const h = F.handW('f'); FX.p({ type: 'spark', x: h[0] + F.facing * 16, y: h[1] + 2, vx: 0, vy: 0.6, grav: 0.15, life: 24, size: 2.2, color: '#140e18', add: false }); }   // an ink drop falls from the needle
    if (s === 'idle' && F.T % 480 === 320) { const h = F.handW('f'); syGlyphFx(F, h[0] + F.facing * 24, h[1] - 10, F.syMarkN % 5, 40, 0.6); }
  }
  if (F.inkFlash > 0) F.inkFlash--;
  F.inkShow = lerp(F.inkShow, F.ink, 0.25);
  // marks FX layer (a harmless drawing-only projectile so marks draw above both fighters)
  if (BT && (!F.syFx || F.syFx.dead || !BT.projs.includes(F.syFx))) F.syFx = BT.spawn({ owner: F, kind: 'syMarkFx', x: F.x, y: F.y, vx: 0, w: 1, h: 1, life: 1e9, harmless: true, clash: 0, persist: true, srcKey: 'syFx' });
  // passive LIVING ART: every clean hit she lands (normals, specials, companions) feeds her ink — read from the foe's combo log
  const cm = O.comboMoves || []; if (cm !== F.syCmA || cm.length < F.syCmN) { F.syCmA = cm; F.syCmN = 0; }
  while (F.syCmN < cm.length) { const gn = SY_CFG.ink.gain[cm[F.syCmN++]]; if (gn) { const c = O.chestW(); syGainInk(F, gn, c[0], c[1]); } }
  if (!live) return;
  F.ink = Math.min(SY_CFG.ink.max, F.ink + SY_CFG.ink.regen);
  if (O.syMarks && O.syMarks.length && !BT.cine) {
    for (const m of O.syMarks) { m.ttl--; m.t++; }
    O.syMarks = O.syMarks.filter(m => m.ttl > 0);
  }
};
function syGlyphFx(F, x, y, idx, life = 30, a = 1) { BT.spawn({ owner: F, kind: 'syGlyph', x, y, vx: 0, vy: -0.4, w: 1, h: 1, life, harmless: true, clash: 0, idx, a0: a }); }
SAYO.introFx = F => { FX.wtext(F.x, F.y - 250, '*bzzzz*', { size: 18, color: SYP, stroke: SYK, life: 50, vy: -0.3 }); Sound.play('syBuzz'); };

// ---------------------------------- drawing-only projectiles ----------------------------------
EXTRA_PROJ.syMarkFx = {
  update(p) { const F = p.owner; p.x = F.x; p.y = F.y; p.life = 1e9; },
  draw(g, p) {
    const F = p.owner, D = F.opp; if (!D || !D.syMarks || !D.syMarks.length || D.hidden) return;
    const det = F.state === 'attack' && F.moveKey === 'sp2f' && F.mf <= F.move.st, T = p.t;
    D.syMarks.forEach((m, i) => {
      const P = syMarkPos(D, i), pop = Math.min(1, m.t / 8), fade = m.ttl < 90 ? 0.45 + 0.55 * ((m.ttl >> 3) % 2) : 1;
      const s = (9 + 3 * (1 - pop) * 2) * (det ? 1.35 : 1), glow = det ? 0.8 + 0.2 * Math.sin(T * 0.8) : 0.25 + 0.15 * Math.sin(T * 0.12 + i);
      syGlyph(g, m.s, P[0], P[1] + Math.sin(T * 0.08 + i * 1.7) * 1.5, s, fade, glow);
    });
  },
};
EXTRA_PROJ.syGlyph = {   // a floating tattoo symbol (passive feedback, ink step)
  update(p) { p.vy *= 0.96; },
  draw(g, p) { const k = p.life / p.max; syGlyph(g, p.idx, p.x, p.y, 9 + (1 - k) * 4, Math.min(1, k * 2) * (p.a0 || 1), 0.6); },
};

// SP1 INK SHOT: a fast needle-shot of concentrated ink with a pink-purple trail
EXTRA_PROJ.syShot = {
  update(p) { if (p.t % 2 === 0) FX.p({ type: 'spark', x: p.x - p.vx * 0.5, y: p.y + Math.sin(p.t * 0.9) * 3, vx: -p.vx * 0.05, vy: rand(-0.3, 0.3), life: 16, size: rand(2.5, 4), color: p.t % 4 ? '#140e18' : (p.t % 8 ? SYP : SYV), add: false }); },
  draw(g, p) {
    const d = Math.sign(p.vx) || 1;
    g.save(); g.translate(p.x, p.y); g.scale(d, 1);
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,120,200,0.55)'; g.lineWidth = 7; g.beginPath(); g.moveTo(-46, 0); g.quadraticCurveTo(-22, Math.sin(p.t * 0.6) * 4, 0, 0); g.stroke();
    g.strokeStyle = 'rgba(176,124,255,0.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-60, 3); g.quadraticCurveTo(-30, -Math.sin(p.t * 0.6) * 5, 0, 0); g.stroke();
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = SYK; g.beginPath(); g.moveTo(14, 0); g.quadraticCurveTo(2, -9, -14, -5); g.quadraticCurveTo(-22, 0, -14, 5); g.quadraticCurveTo(2, 9, 14, 0); g.fill();
    g.strokeStyle = SYP; g.lineWidth = 1.2; g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.ellipse(-2, -3, 6, 1.6, 0, 0, TAU); g.fill();
    g.restore();
  },
};
function syLilyFire(p) {
  if (p.fired) return;
  p.fired = true; p.bloomT = 0;
  const D = p.owner.opp, mk = syMarks(D) > 0;
  if (mk) { p.dmg = SY_CFG.lily.dmg * SY_CFG.lily.bonus; p.hs = SY_CFG.lily.hsM; p.marked = true; }
  Sound.play('syBloom'); FX.shakeIt(7); syInkSplash(p.x, GROUND - 10, 14, 5); syPetals(p.x, GROUND - 120, 10, 2.5);
  FX.ring(p.x, GROUND - 6, SY, 10, 120, 16, 5, 0.25);
}
// ↓→SP1 SPIDER LILY: ink spreads on the floor (telegraph), then a giant lily bursts out with ink roots
EXTRA_PROJ.syLily = {
  rect(p) { return { x: p.x - 62, y: GROUND - 220, w: 124, h: 220 }; },
  delay(p) {
    const k = 1 - p.delay / p.delay0;
    if (p.delay % 6 === 0) FX.p({ type: 'spark', x: p.x + rand(-40, 40), y: GROUND - 2, vx: 0, vy: -rand(0.5, 1.5), life: 18, size: 2.5, color: p.delay % 12 ? '#140e18' : SY, add: false });
    if (p.delay === 10) Sound.play('syRoot');
    p.k = k;
    if (p.delay === 0) syLilyFire(p);   // the same frame it turns active (hits are checked right after)
  },
  update(p) {
    if (!p.fired) syLilyFire(p);
    p.bloomT++;

    if (p.bloomT > 12 && !p.harmless) p.harmless = true;   // active 12 frames, then it only lingers
    if (p.bloomT % 7 === 0 && p.bloomT < 60) FX.p({ type: 'petal', x: p.x + rand(-30, 30), y: GROUND - rand(120, 190), vx: rand(-1, 1), vy: -0.4, life: 50, size: 5, color: SY, rot: rand(0, TAU), add: false });
  },
  draw(g, p) {
    const T = p.t, x = p.x;
    if (p.delay > 0) {   // telegraph: a spreading ink puddle, a pulsing red ring and a closed bud
      const k = p.k || 0;
      syInkBlob(g, x, GROUND + 2, 18 + 52 * k, 5 + 6 * k, 0.9, T, 1.3);
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,40,80,${0.35 + 0.35 * Math.sin(T * 0.7)})`; g.lineWidth = 2.5; g.beginPath(); g.ellipse(x, GROUND, 66, 11, 0, 0, TAU); g.stroke(); g.restore();
      syLilyDraw(g, x, GROUND, 1.2, k * 0.25, SY);
      return;
    }
    const b = p.bloomT || 0, grow = Math.min(1, b / 8), wilt = Math.max(0, (p.life - 0) / 30), a = Math.min(1, wilt);
    syInkBlob(g, x, GROUND + 2, 70, 11, a, T, 1.3);
    // ink roots / tendrils lashing upward
    g.save(); g.globalAlpha = a; g.strokeStyle = SYK; g.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const sd = i % 2 ? 1 : -1, h = (90 + (i * 23) % 70) * grow, ox = sd * (14 + (i * 11) % 40);
      g.lineWidth = 7 - i * 0.6; g.beginPath(); g.moveTo(x + ox, GROUND); g.bezierCurveTo(x + ox + sd * 30, GROUND - h * 0.4, x + ox - sd * 26, GROUND - h * 0.75, x + ox + sd * 8 + Math.sin(T * 0.2 + i) * 6, GROUND - h); g.stroke();
    }
    g.restore();
    g.save(); g.globalAlpha = a;
    syLilyDraw(g, x, GROUND, 3.6 * (0.4 + 0.6 * grow), Math.min(1, b / 10), SY);
    if (p.marked) { g.globalCompositeOperation = 'lighter'; syLilyDraw(g, x, GROUND, 3.8 * (0.4 + 0.6 * grow), Math.min(1, b / 10), 'rgba(255,120,180,0.35)'); }
    g.restore();
  },
};
// ↓↓SP2 LITTLE COMPANION: Mochi the cat spirit. Appears beside her, tracks, pounces (2 swipes, 3 vs marked foes)
EXTRA_PROJ.syKitty = {
  rect(p) { return { x: p.x - 30, y: p.y - 30, w: 60, h: 54 }; },
  update(p) {
    const F = p.owner, O = F.opp, C = SY_CFG.kitty; p.age = (p.age || 0) + 1;
    if (!O) { p.dead = true; return; }
    const tx = O.x - Math.sign(O.x - p.x || 1) * 40, ty = O.y - 70 * O.s;
    if (p.mode === 'appear') { p.y -= 0.6; if (p.age >= C.appear) p.mode = 'track'; }
    else if (p.mode === 'track') {
      const dx = tx - p.x, dy = ty - p.y, dist = Math.hypot(dx, dy) || 1;
      p.x += dx / dist * C.speed; p.y += dy / dist * C.speed * 0.6; p.face = dx > 0 ? 1 : -1;
      if (p.age % 10 === 0) FX.p({ type: 'spark', x: p.x - p.face * 26, y: p.y - 12, vx: -p.face, vy: -0.5, life: 20, size: 2.5, color: '#ffd0e8', add: true });
      if (Math.abs(O.x - p.x) < 110 || p.age >= C.appear + C.track) {
        p.mode = 'pounce'; p.pf = 0; p.face = O.x > p.x ? 1 : -1; p.harmless = false; p.hitT = 0;
        p.hits = syMarks(O) > 0 ? 3 : 2; p.vx = 0; Sound.play('syMew'); FX.wtext(p.x, p.y - 40, 'nya!', { size: 16, color: '#ffffff', stroke: SYP, life: 22 });
      }
    } else if (p.mode === 'pounce') {
      p.pf++; p.x += p.face * (p.pf < 12 ? 9 : 2); p.y = lerp(p.y, O.y - 90 * O.s, 0.2);
      if (p.pf % 3 === 0) syHeartFx(p.x, p.y - 10);
      if (p.pf > 22 || p.hits <= 0) { p.mode = 'leave'; p.harmless = true; p.lf = 0; }
    } else if (p.mode === 'leave') {
      p.lf++; p.y -= 1.8; if (p.lf === 1) { sySparkles(p.x, p.y, 10, [SYP, '#ffffff', '#ffd860']); Sound.play('syChime', 0.6); }
      if (p.lf > 18) p.dead = true;
    }
    p.x = clamp(p.x, 20, STAGE_W - 20);
    if (p.age > C.life) p.dead = true;
  },
  draw(g, p) {
    const a = p.mode === 'appear' ? Math.min(1, p.age / 10) : p.mode === 'leave' ? Math.max(0, 1 - p.lf / 18) : 1;
    syDrawKitty(g, p.x, p.y, 1.15, p.face || 1, p.age || 0, p.mode === 'pounce' ? 'pounce' : p.mode === 'leave' ? 'happy' : 'idle', a);
    if (p.mode === 'pounce' && p.pf < 14) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,180,220,0.8)'; g.lineWidth = 3; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(p.x + p.face * 26, p.y - 4, 18 + i * 5, -0.9 + i * 0.2, 0.6 + i * 0.2); g.stroke(); } g.restore(); }
  },
};
function syHeartFx(x, y) { FX.p({ type: 'spark', x: x + rand(-10, 10), y: y + rand(-8, 8), vx: rand(-1.5, 1.5), vy: -rand(1, 2.2), life: 22, size: 3.5, color: '#ff8ac8', add: true }); }
// SP2 RAINBOW RUSH: Stardrop the pony spirit gallops in and fires a pastel rainbow; on hit it bursts into stars
EXTRA_PROJ.syPony = {
  update(p) { p.x += p.vx; p.vx *= 0.9; if (p.t % 4 === 0) sySparkles(p.x - p.dir * 30, p.y + 6, 1); },
  draw(g, p) { const k = p.life / p.max, a = Math.min(1, (1 - k) * 6, k * 4); syDrawPony(g, p.x, p.y, 1.25, p.dir, p.t, a, p.t > 14 && p.t < 24 ? 1 : 0); },
};
EXTRA_PROJ.syRainbow = {
  rect(p) { return p.stage ? { x: p.x - 50, y: p.y - 50, w: 100, h: 100 } : { x: p.x - 36, y: p.y - 16, w: 72, h: 32 }; },
  update(p) {
    if (p.stage) {   // stuck on the target: star explosions
      const O = p.owner.opp; if (O) { p.x = O.x; p.y = O.y - 110 * O.s; }
      if (p.hitT === p.interval - 1 || p.t % 6 === 0) sySparkles(p.x + rand(-30, 30), p.y + rand(-40, 30), 4);
      return;
    }
    if (p.t % 2 === 0) { p.trail = p.trail || []; p.trail.push([p.x, p.y]); if (p.trail.length > 12) p.trail.shift(); }
    if (p.t % 3 === 0) sySparkles(p.x - p.vx, p.y, 1);
  },
  draw(g, p) {
    if (p.stage) {
      g.save(); g.globalCompositeOperation = 'lighter';
      const n = p.sDone || 0;
      for (let i = 0; i < n; i++) { const a = i * 2.1 + 0.4, r = 24 + (i % 2) * 14, k = Math.max(0, 1 - ((p.t - (p.sT || 0)) - i * 4) / 26); if (k <= 0) continue; syStar(g, p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, 10 + 10 * (1 - k), SY_RAIN[i % 6], 0); }
      g.restore(); return;
    }
    const tr = p.trail || [];
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.globalCompositeOperation = 'lighter';
    SY_RAIN.forEach((c, i) => { if (tr.length < 2) return; g.strokeStyle = c; g.globalAlpha = 0.75; g.lineWidth = 4; g.beginPath(); tr.forEach(([x, y], j) => { const yy = y - 10 + i * 4; j ? g.lineTo(x, yy) : g.moveTo(x, yy); }); g.lineTo(p.x, p.y - 10 + i * 4); g.stroke(); });
    g.globalAlpha = 1; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(p.x, p.y, 9, 0, TAU); g.fill();
    syStar(g, p.x, p.y, 8 + Math.sin(p.t * 0.6) * 1.5, '#fff29a', 0);
    g.restore();
  },
};
// ↓→SP2 PERMANENT INK: every mark lights up, then they explode one after another (rides on the target)
EXTRA_PROJ.syDet = {
  rect(p) { const O = p.owner.opp; return O ? { x: O.x - 50, y: O.y - 200 * O.s, w: 100, h: 200 * O.s } : { x: p.x, y: p.y, w: 1, h: 1 }; },
  update(p) {
    const O = p.owner.opp; if (O) { p.x = O.x; p.y = O.y - 110 * O.s; }
    if (p.prevHits === undefined) p.prevHits = p.hits;
    while (p.prevHits > p.hits && O) { p.prevHits--; syDetBoom(p, O, p.mk.length - 1 - p.prevHits); }   // a mark went off (hit or blocked)
  },
  draw(g, p) {
    const O = p.owner.opp; if (!O) return;
    const n = p.mk.length, done = n - p.hits;
    p.mk.forEach((m, i) => {
      const P = syMarkPos(O, i);
      if (i >= done) { syGlyph(g, m.s, P[0], P[1], 9, 1, 0.9 + 0.1 * Math.sin(p.t)); return; }   // waiting: glowing
      const age = (p.t - (p.bT && p.bT[i] || 0)), k = Math.min(1, age / 16);
      if (k >= 1) return;
      syInkBlob(g, P[0], P[1], 10 + 36 * k, 10 + 30 * k, 1 - k, p.t, i);
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = i % 2 ? SY : SYP; g.globalAlpha = 1 - k; g.lineWidth = 3; g.beginPath(); g.arc(P[0], P[1], 12 + 40 * k, 0, TAU); g.stroke(); g.restore();
    });
  },
};

// ---------------------------------- moves ----------------------------------
SAYO.moves = Object.assign(baseNormals({ dmg: 0.98, spd: 0, rng: 1.04 }), {
  sp1: {
    name: 'INK SHOT – TATTOO NEEDLE', jp: '墨弾', desc: 'A fast shot of concentrated black ink from her tattoo needle. Moderate damage, quick enough to interrupt and start combos. On hit: +1 TATTOO MARK and some INK.', special: 1, lvl: 4,
    poses: ['shot_w', 'shot'], st: 11, act: 1, rec: 16, cd: 45, sfx: 'syBuzz',
    poseFn(F, f) { return f <= 9 ? 'shot_w' : f <= 26 ? 'shot' : 'stance'; },
    spawn: { f: 11, fn(F) {
      const h = F.handW('f');
      BT.spawn({ owner: F, kind: 'syShot', x: h[0] + F.facing * 34, y: F.y - 140 * F.s, vx: F.facing * 16, w: 56, h: 24, life: 46, hits: 1, dmg: 44, hs: 18, bs: 10, kb: 3, str: 1, clash: 1, color: SYP,
        projOnHit: true, onHit(A, D) { syAddMark(A, D); } });
      Sound.play('syInk', 0.6); syInkSplash(h[0] + F.facing * 20, h[1], 4, 2);
    } },
  },
  sp1f: {
    name: 'SPIDER LILY – CRIMSON BLOOM', jp: '彼岸花', desc: 'She touches the needle to the floor: black ink spreads under the foe (clearly telegraphed), then a giant red spider lily bursts out with ink roots and holds them (long hitstun). Against a MARKED foe: +35% damage and a longer hold. On hit: +1 mark. Costs 20 INK.', special: 1, lvl: 4,
    poses: ['plant', 'plant'], st: 18, act: 1, rec: 20, cd: 240, sfx: 'syInk', req: syCan('sp1f'),
    poseFn(F, f) { return f <= 30 ? 'plant' : 'stance'; },
    onStart(F) { sySpend(F, 'sp1f'); },
    tick(F, f) { if (f === 16) { const h = F.handW('f'); syInkSplash(h[0], GROUND - 4, 8, 3); } },
    spawn: { f: 18, fn(F, O) {
      const C = SY_CFG.lily, dx = clamp(O.x - F.x, -C.range, C.range);
      BT.spawn({ owner: F, kind: 'syLily', x: clamp(F.x + dx, 70, STAGE_W - 70), y: GROUND - 100, vx: 0, w: 1, h: 1, delay: C.delay, delay0: C.delay, life: 70, hits: 1, persist: true,
        dmg: C.dmg, hs: C.hs, bs: 14, kb: 0.6, str: 3, clash: 0, color: SY, srcKey: 'sp1f',
        projOnHit: true, onHit(A, D) { syAddMark(A, D); D.vx = 0; if (D.onGround) D.vy = 0; F.syStats.lily++; FX.wtext(D.x, D.y - 260 * D.s, this.marked ? 'BLOOM · MARKED!' : 'BLOOM', { size: 22, color: SY, stroke: SYK, life: 30 }); } });
    } },
  },
  counter: {
    name: 'FLASH TRANSFER – INK STEP', jp: '転写', desc: 'She draws a tattoo symbol in the air, melts into black ink and reappears (invulnerable while dissolved). Default: BACK (↓←); hold → in the startup to step FORWARD. If the foe is MARKED, she steps out right behind them instead — that uses up one mark. Fixed recovery afterwards, cooldown + 15 INK, so it can not loop.', special: 1, lvl: 4,
    poses: ['draw', 'dissolve'], st: 14, act: 1, rec: 15, cd: 100, sfx: 'syInk', invuln: [2, 15], pass: 16, dmg: 0, req: syCan('counter'),
    poseFn(F, f) { return f <= 5 ? 'draw' : f <= 14 ? 'dissolve' : f <= 22 ? 'draw2' : 'stance'; },
    onStart(F) { sySpend(F, 'counter'); F.syStepDir = -1; F.syStepTo = null; },
    tick(F, f, O) {
      if (f <= 4 && F.input.fwd > 0) F.syStepDir = 1;
      if (f === 2) { const h = F.handW('f'); syGlyphFx(F, h[0] + F.facing * 20, h[1] - 16, 2, 40, 1); Sound.play('syBuzz', 0.6); }
      if (f === 5) {
        syInkSplash(F.x, F.y - 90, 16, 4); FX.ring(F.x, F.y - 90, SYK, 10, 80, 14, 6, 0.6); F.hidden = true; Sound.play('syInk');
        // decide the target now (deterministic): marked foe → behind them (uses one mark); else a fixed step
        if (syMarks(O) > 0 && Math.abs(O.x - F.x) < 760) {
          O.syMarks.shift(); O.syMarks.forEach((m, i) => m.slot = i);
          const side = Math.sign(O.x - F.x) || F.facing; let x = O.x + side * SY_CFG.step.gap;
          if (x < 60 || x > STAGE_W - 60) x = O.x - side * SY_CFG.step.gap;
          F.syStepTo = clamp(x, 55, STAGE_W - 55); F.syStats.steps++;
        } else F.syStepTo = clamp(F.x + F.facing * F.syStepDir * SY_CFG.step.dist, 55, STAGE_W - 55);
      }
      if (f > 5 && f < 14) { F.vx = 0; F.ctrlVel = true; if (f % 2 === 0) FX.p({ type: 'spark', x: lerp(F.x, F.syStepTo, (f - 5) / 9), y: F.y - rand(30, 160), vx: 0, vy: -0.4, life: 14, size: 3, color: '#140e18', add: false }); }
      if (f === 14) {
        F.x = F.syStepTo; F.y = GROUND; F.vy = 0; F.onGround = true; F.hidden = false; F.facing = O.x > F.x ? 1 : -1;
        sySparkles(F.x, F.y - 100, 14, [SYP, SYV, '#ffffff']); FX.ring(F.x, F.y - 100, SYP, 8, 70, 12, 3, 0.5); F.afterimage = 8; Sound.play('syChime', 0.5);
      }
    },
  },
  sp2: {
    name: 'TRUE FRIENDS – RAINBOW RUSH', jp: '虹の絆', desc: 'Stardrop, her little pony spirit, gallops in beside her and fires a pastel rainbow (mid range, good combo extension). On hit it bursts into stars: 2 extra star hits, +1 per mark on the foe (max 4). Costs 18 INK.', special: 1, lvl: 4,
    poses: ['summon_w', 'summon'], st: 16, act: 1, rec: 18, cd: 120, sfx: 'syChime', req: syCan('sp2'),
    poseFn(F, f) { return f <= 12 ? 'summon_w' : f <= 32 ? 'summon' : 'stance'; },
    onStart(F) { sySpend(F, 'sp2'); BT.spawn({ owner: F, kind: 'syPony', x: F.x - F.facing * 60, y: F.y - 150 * F.s, vx: F.facing * 7, dir: F.facing, w: 1, h: 1, life: 44, harmless: true, clash: 0 }); F.syStats.pony++; },
    spawn: { f: 16, fn(F, O) {
      const C = SY_CFG.rain;
      BT.spawn({ owner: F, kind: 'syRainbow', x: F.x + F.facing * 70, y: F.y - 150 * F.s, vx: F.facing * 15, w: 72, h: 32, life: 48, hits: 1, interval: 6, dmg: C.dmg, hs: 24, bs: 12, kb: 3, str: 2, clash: 1, color: '#fff29a',
        projOnHit: true, onHit(A, D) {
          if (!this.stage) { this.stage = 1; this.vx = 0; this.life = 60; const st = Math.min(C.starsMax, C.stars + syMarks(D)); this.hits = 1 + st; this.dmg = C.star; this.hs = 14; this.kb = 0.5; this.str = 1; this.jg = 0; this.sT = this.t; this.sDone = 0; sySparkles(D.x, D.y - 110, 16); Sound.play('syStars'); }
          else { this.sDone = (this.sDone || 0) + 1; Sound.play('syMark', 0.7); }
        } });
      Sound.play('syRainbow');
    } },
  },
  sp2f: {
    name: 'PERMANENT INK – FINAL DESIGN', jp: '永久の墨', desc: 'Needs at least one mark. She raises the needle: every TATTOO MARK on the foe lights up, then they explode one after another (readable sequence, each hit blockable). Damage grows with the number of marks, capped at 5 marks (~176 base). Consumes all marks.', special: 1, lvl: 4,
    poses: ['snap', 'snap'], st: 16, act: 1, rec: 22, cd: 300, sfx: 'syBuzz', req: F => syMarks(F.opp) > 0,
    poseFn(F, f) { return f <= 34 ? 'snap' : 'stance'; },
    tick(F, f) { if (f === 4) Sound.play('syMark'); if (f > 4 && f < 16 && f % 3 === 0) { const h = F.handW('f'); sySparkles(h[0] + F.facing * 18, h[1], 2, [SYP, SY]); } },
    spawn: { f: 16, fn(F, O) {
      const n = syMarks(O); if (!n) return;
      const C = SY_CFG.det, mk = O.syMarks.slice(); O.syMarks = [];
      F.syStats.det++; F.syStats.maxDet = Math.max(F.syStats.maxDet, n);
      BT.spawn({ owner: F, kind: 'syDet', x: O.x, y: O.y - 110, vx: 0, w: 1, h: 1, life: 20 + n * C.interval + 20, hits: n, interval: C.interval, dmg: C.per, hs: 20, bs: 8, kb: 0.6, str: 2, clash: 0, persist: true, color: SY, mk, bT: [],
        final: { dmg: C.final, hs: 34, kb: 6, kd: 1, launch: -7, str: 3, shake: 10 },
        srcKey: 'sp2f' });
      if (n >= SY_CFG.marks.max) FX.wtext(O.x, O.y - 270 * O.s, 'MASTERPIECE!', { size: 30, color: '#ffffff', stroke: SY, life: 46 });
    } },
  },
  sp2d: {
    name: 'LITTLE COMPANION – BOW CAT SPIRIT', jp: '猫の精', desc: 'Mochi, her round little cat spirit with a pink bow on her tail, pops out beside her, floats after the foe and pounces: 2 quick swipes (3 against a marked foe) that interrupt and add a mark. Vanishes after her attack or 2.6 s. Costs 25 INK.', special: 1, lvl: 4,
    poses: ['summon_w', 'summon'], st: 12, act: 1, rec: 16, cd: 300, sfx: 'syChime', req: syCan('sp2d'),
    poseFn(F, f) { return f <= 10 ? 'summon_w' : f <= 26 ? 'summon' : 'stance'; },
    onStart(F) { sySpend(F, 'sp2d'); },
    spawn: { f: 12, fn(F) {
      const C = SY_CFG.kitty;
      BT.spawn({ owner: F, kind: 'syKitty', x: F.x + F.facing * 40, y: F.y - 150 * F.s, vx: 0, w: 1, h: 1, life: 1e9, hits: 2, interval: 7, dmg: C.dmg, hs: 18, bs: 9, kb: 1.5, str: 1, clash: 0, harmless: true, persist: true, color: SYP,
        mode: 'appear', age: 0, face: F.facing, projOnHit: true, onHit(A, D) { if (!this.marked) { this.marked = 1; syAddMark(A, D); } syHeartFx(D.x, D.y - 120); FX.wtext(D.x, D.y - 200 * D.s, '♥', { size: 22, color: SYP, stroke: '#ffffff', life: 18 }); } });
      sySparkles(F.x + F.facing * 40, F.y - 150, 12, [SYP, '#ffffff', '#ffd860']); Sound.play('syMew'); F.syStats.kitty++;
    } },
  },
  ult: {
    name: 'NO REGRETS, ONLY INK', jp: '後悔なき墨', desc: 'Ultimate. THE LIVING CANVAS: the arena turns into her black-ink canvas, spider lilies and floating tattoo art everywhere — then THE ARTIST tattoos one huge living design onto the foe, PERMANENT DESIGN makes it glow and move, and FINAL BLOOM detonates it in ink and giant lilies. Damage is dealt once, at the end.', ult: 1, lvl: 6, cost: 100,
    poses: ['snap', 'shot'], st: 10, act: 8, rec: 34, dmg: 0.01, hs: 40, bs: 20, kb: 1, hb: { x: 0, y: -220, w: 190, h: 220 }, invuln: [0, 16], str: 3, sfx: 'syBuzz',
    poseFn(F, f) { return f <= 10 ? 'snap' : f <= 30 ? 'shot' : 'stance'; },
    tick(F, f) { if (f === 10) { syInkSplash(F.x + F.facing * 60, F.y - 120, 14, 5); Sound.play('syInk'); } },
    onHit(F, D) { D.hp = Math.min(D.maxHp, D.hp + (D.lastDmg || 0)); D.comboDmg -= D.lastDmg || 0; BT.startCine(F, D, CINE.sayo, { zoom: 1.3 }); return true; },   // the touch itself deals nothing: all damage comes once at the FINAL BLOOM
  },
});
function syDetBoom(p, D, i) {
  const last = i >= p.mk.length - 1;
  p.bT[i] = p.t;
  const P = syMarkPos(D, i);
  syInkSplash(P[0], P[1], 10, 4); sySparkles(P[0], P[1], 5, [SY, SYP]);
  Sound.play(last ? 'syBloom' : 'syDet');
  if (last) { syPetals(D.x, D.y - 120, 14, 4); FX.ring(D.x, D.y - 110, SY, 14, 150, 18, 6, 0.4); FX.ring(D.x, D.y - 110, SYK, 8, 110, 16, 8, 0.6); }
}
(() => {
  const M = SAYO.moves;
  Object.assign(M.L, { name: 'Needle Jab', poses: ['shot_w', 'shot'], sw: { cx: 0, cy: -150, r: 60, a0: -0.4, a1: 0.2, color: SYP } });
  Object.assign(M.M, { name: 'Fur Boot Kick' });
  Object.assign(M.H, { name: 'Linework', poses: ['line_w', 'line'], hb: { x: 12, y: -190, w: 100, h: 92 }, sw: { cx: -6, cy: -140, r: 86, a0: -1.6, a1: 0.5, color: SYK },
    desc: 'A sweeping stroke of the needle that leaves a line of ink on the foe. On hit: +1 TATTOO MARK.', onHit(A, D) { syAddMark(A, D); } });
  Object.assign(M.cL, { name: 'Low Dot' });
  Object.assign(M.cM, { name: 'Ankle Line' });
  Object.assign(M.cH, { name: 'Ink Sweep', sw: { cx: 0, cy: -45, r: 72, a0: -0.2, a1: 1.2, color: SYK } });
  Object.assign(M.jL, { name: 'Air Dot' });
  Object.assign(M.jH, { name: 'Falling Stroke', poses: ['dive', 'line'] });
  Object.assign(M.LH, { name: 'Rising Stroke' });
  Object.assign(M.FF, { name: 'Smudge Rush', poses: ['dash', 'shot'] });
})();
// CPU hints
SAYO.moves.sp1.__ai = { reach: 640, kind: 'proj', anti: false, st: 11, low: false, over: false };
SAYO.moves.sp1f.__ai = { reach: 520, kind: 'proj', anti: false, st: 18, low: false, over: false };
SAYO.moves.counter.__ai = { reach: 700, kind: 'buff', anti: false, st: 14, low: false, over: false };
SAYO.moves.sp2.__ai = { reach: 560, kind: 'proj', anti: false, st: 16, low: false, over: false };
SAYO.moves.sp2f.__ai = { reach: 900, kind: 'proj', anti: false, st: 16, low: false, over: false };
SAYO.moves.sp2d.__ai = { reach: 700, kind: 'proj', anti: false, st: 12, low: false, over: false };
SAYO.moves.sp2f.cpuOk = F => syMarks(F.opp) >= 2;
SAYO.moves.counter.cpuOk = F => syMarks(F.opp) > 0 && Math.abs(F.opp.x - F.x) > 260;   // the bot only uses it to close in on a marked foe
SAYO.moves.sp2d.cpuOk = F => !BT.projs.some(p => p.kind === 'syKitty' && p.owner === F && !p.dead);
SAYO.combos = [
  { name: 'Linework', notation: 'L → M → H (Linework: +1 mark)', seq: ['L', 'M', 'H'] },
  { name: 'Ink Shot', notation: 'L → M → H → SP1 (Ink Shot)', seq: ['L', 'M', 'H', 'sp1'] },
  { name: 'Rainbow Rush', notation: 'L → M → H → SP2 (Rainbow Rush)', seq: ['L', 'M', 'H', 'sp2'] },
  { name: 'Permanent Ink', notation: 'L → M → H → ↓→SP2 (Permanent Ink)', seq: ['L', 'M', 'H', 'sp2f'] },
  { name: 'No Regrets, Only Ink', notation: 'L → M → SP1+SP2 (Ultimate)', seq: ['L', 'M', 'ult'], meter: 1 },
];
SAYO.applyTrial = (A, tr) => { A.ink = SY_CFG.ink.max; if (tr && tr.meter) A.meter = 100; };

// ---------------------------------- HUD + how-to ----------------------------------
SAYO.drawHand = (g, F, side, t) => {
  const n = syMarks(F.opp), k = F.inkShow / SY_CFG.ink.max, full = F.ink >= SY_CFG.ink.max;
  xpPanel(g, F, side, t, {
    col: n >= SY_CFG.marks.max ? SYP : SY, col2: '#ffffff', icon: '', flash: full || F.inkFlash > 0,
    title: n >= SY_CFG.marks.max ? 'INK · MASTERPIECE READY' : n ? `INK · ${n} MARK${n > 1 ? 'S' : ''}` : 'INK · LIVING ART',
    sub: n ? '墨 · ↓→S2 = PERMANENT INK · marks fade after 10 s' : '墨 · hits give ink · H / S1 / cat / lily = marks',
    k, label: `INK ${Math.floor(F.ink)}`,
    pips: [n, SY_CFG.marks.max, 'MARKS'],
    badges: [['sp1', 'S1|INK SHOT'], ['sp1f', '↓→S1|LILY 20'], ['counter', '↓←S1|STEP 15'], ['sp2', 'S2|RAINBOW 18'], ['sp2f', '↓→S2|PERM INK'], ['sp2d', '↓↓S2|CAT 25']],
  });
  const pw = 330, x0 = side > 0 ? 40 : W - 40 - pw, ix = side > 0 ? x0 + 33 : x0 + pw - 33, iy = 560 + 32;
  g.save(); syMachine(g, ix - 8, iy + 6, -0.7, { mono: null }, 1.2, full); g.restore();
  g.save(); g.fillStyle = SYK; g.beginPath(); g.arc(ix + 7, iy - 7 + Math.sin(t * 0.1) * 1.5, 4, 0, TAU); g.fill(); g.strokeStyle = SYP; g.lineWidth = 1; g.stroke(); g.restore();
};
SAYO.howTo = {
  title: 'ALEYNA',
  draw(g) {
    xpHowTo(g, 'ALEYNA — THE LIVING INK ARTIST', SYP, [
      ['LIVING ART', 'Hits fill INK (it also refills slowly). H, Ink Shot, the cat spirit and the lily put TATTOO MARKS on the foe (max 5, 10 s each).'],
      ['SP1', 'Ink Shot — fast ink projectile from the needle. +1 mark, +ink. Interrupts, starts combos.'],
      ['↓→ SP1', 'Spider Lily (20 ink) — telegraphed ink trap under the foe, a giant lily holds them. Marked: +35% and longer.'],
      ['↓← SP1', 'Ink Step (15 ink) — melt into ink and reappear (back; hold → forward). Marked foe: behind them, uses 1 mark.'],
      ['SP2', 'Rainbow Rush (18 ink) — pony spirit fires a rainbow; star bursts on hit (+1 per mark).'],
      ['↓→ SP2', 'Permanent Ink — every mark explodes in sequence. More marks = more damage. Consumes all marks.'],
      ['↓↓ SP2', 'Little Companion (25 ink) — cat spirit tracks the foe and pounces (interrupt, +1 mark).'],
    ], 'Ink them, mark them, then make it permanent. Ultimate (SP1+SP2): NO REGRETS, ONLY INK — the whole arena becomes her canvas.');
  },
};

CHARS.push(SAYO);
finalizeMoves(SAYO);
