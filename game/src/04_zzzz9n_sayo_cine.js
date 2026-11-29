// ============================ SAYO — NO REGRETS, ONLY INK (ultimate cinematic) ============================
// PHASE 1 THE LIVING CANVAS: she raises her needle, the arena darkens, black ink floods the floor, spider lilies grow,
//   floating tattoo art + her two spirit companions appear in the background, the foe is drawn to the canvas centre.
// PHASE 2 THE ARTIST: close-up, she steps in with an oversized needle; ink tendrils hold the foe; she draws one big
//   design onto them stroke by stroke (buzzing machine).
// PHASE 3 PERMANENT DESIGN: the finished tattoo glows and moves as if alive; camera pushes in on it.
// PHASE 4 FINAL BLOOM: tendrils burst out, giant lilies bloom around them, the design erupts — the ONE damaging hit —
//   the foe is thrown back, the canvas drains away and she finishes with a peace sign.
// Everything is scripted by frame number (no randomness in the outcome), so it replays exactly and works on both sides.
const SY_ULT = { raise: 4, canvas: 12, pullA: 40, pullB: 88, artist: 96, draw: 112, drawEnd: 196, design: 200, bloom: 250, hit: 262, clear: 300, pose: 308, say: 314, end: 352, dmg: 250 };
// the design: polylines in "body units" (x right, y up from the chest centre), made once
const SY_TAT = (() => {
  const S = [], spiral = (cx, cy, r0, turns, dir, n = 26) => { const pts = []; for (let i = 0; i <= n; i++) { const t = i / n, a = dir * (t * turns * TAU), r = r0 * (1 - t * 0.82); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return pts; };
  const curve = (a, b, c, d, n = 16) => { const pts = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; pts.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]); } return pts; };
  S.push({ p: curve([0, 34], [-4, 18], [4, 4], [0, -10]), w: 2.6, c: 'ink' });                       // stem
  S.push({ p: curve([0, 22], [-14, 18], [-22, 26], [-30, 18]), w: 2, c: 'ink' });                    // leaves
  S.push({ p: curve([0, 14], [14, 10], [22, 18], [30, 10]), w: 2, c: 'ink' });
  S.push({ p: spiral(-30, 2, 13, 1.3, 1), w: 2, c: 'ink' });                                         // ornamental swirls
  S.push({ p: spiral(30, -6, 13, 1.3, -1), w: 2, c: 'ink' });
  S.push({ p: curve([-26, -26], [-14, -40], [14, -40], [26, -26]), w: 1.6, c: 'ink' });             // mandala arcs
  S.push({ p: curve([-34, -18], [-18, -52], [18, -52], [34, -18]), w: 1.2, c: 'ink' });
  S.push({ p: curve([-18, 40], [-30, 54], [-10, 64], [-22, 76]), w: 1.6, c: 'ink' });               // vines to the waist
  S.push({ p: curve([16, 40], [30, 52], [12, 66], [26, 78]), w: 1.6, c: 'ink' });
  S.push({ dot: [[-38, -2], [-42, 8], [38, -12], [42, -2], [0, -46], [-8, -44], [8, -44]], c: 'ink' });   // dotwork
  S.push({ lily: [0, -10], c: 'red' });                                                               // the bloom itself
  S.push({ star: [[-24, -34, 4.5], [26, -32, 4]], c: 'pastel' });                                    // small pastel details
  S.push({ heart: [[-30, 30, 4], [32, 26, 3.6]], c: 'pastel' });
  return S;
})();
function syTatDraw(g, cx, cy, s, prog, glow, T, flip) {
  const n = SY_TAT.length, upto = prog * n;
  g.save(); g.translate(cx, cy); g.scale(s * flip, s); g.lineCap = 'round'; g.lineJoin = 'round';
  const wig = glow > 0 ? 1.2 : 0;
  const pass = (lighter) => {
    for (let i = 0; i < n && i < upto; i++) {
      const st = SY_TAT[i], part = Math.min(1, upto - i);
      if (st.p) {
        const pts = st.p, m = Math.max(2, Math.floor(pts.length * part));
        g.strokeStyle = lighter ? (i % 2 ? 'rgba(255,90,140,0.8)' : 'rgba(255,150,210,0.8)') : 'rgba(14,10,18,0.92)';
        g.lineWidth = st.w * (lighter ? 1.8 : 1);
        g.beginPath(); for (let j = 0; j < m; j++) { const [x, y] = pts[j], dx = Math.sin(T * 0.18 + j * 0.6 + i) * wig, dy = Math.cos(T * 0.15 + j * 0.5) * wig; j ? g.lineTo(x + dx, -y + dy) : g.moveTo(x + dx, -y + dy); } g.stroke();
      } else if (st.dot && !lighter) { g.fillStyle = SYK; st.dot.slice(0, Math.ceil(st.dot.length * part)).forEach(([x, y]) => { g.beginPath(); g.arc(x, -y, 1.4, 0, TAU); g.fill(); }); }
      else if (st.lily) { const k = part, sc = 0.9; if (!lighter) syLilyDraw(g, st.lily[0], -st.lily[1] + 22, sc, k * (0.85 + 0.15 * Math.sin(T * 0.1)), SY, false); else { g.globalAlpha *= 0.6; syLilyDraw(g, st.lily[0], -st.lily[1] + 22, sc * 1.05, k, 'rgba(255,110,160,0.9)', false); g.globalAlpha /= 0.6; } }
      else if (st.star && !lighter) st.star.slice(0, Math.ceil(st.star.length * part)).forEach(([x, y, r]) => syStar(g, x, -y, r, '#ffe9a8', 0.5));
      else if (st.heart && !lighter) st.heart.slice(0, Math.ceil(st.heart.length * part)).forEach(([x, y, r]) => syHeart(g, x, -y, r, SYP, 0.5));
    }
  };
  pass(false);
  if (glow > 0.01) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = glow * (0.6 + 0.4 * Math.sin(T * 0.3)); pass(true); }
  g.restore();
}
CINE.sayo = function (A, D, f, c) {
  const U = SY_ULT, dir = c.dir || A.facing;
  if (f === 1) {
    A.x = clamp(A.x, 240, STAGE_W - 240); A.y = GROUND; D.y = GROUND; c.dir = A.facing; c.A = A; c.D = D; c.maxF = U.end + 10;
    c.cx = clamp(A.x + A.facing * 210, 220, STAGE_W - 220); c.ax0 = A.x; c.dx0 = D.x;
    A.forcePose = 'snap'; D.forcePose = 'hit'; D.facing = -A.facing;
    c.zoom = 1.3; c.camX = (A.x + D.x) / 2; c.camY = GROUND - 160;
    c.ink = 0; c.tat = 0; c.glow = 0; c.bloom = 0; c.tend = 0; c.burst = 0; c.flash = 0; c.bars = 0; c.comp = 0; c.hold = 0; c.hits = 0;
    c.lil = []; for (let i = 0; i < 14; i++) { const sd = i % 2 ? 1 : -1, d = 90 + (i >> 1) * 92 + (i * 37) % 30; c.lil.push({ x: c.cx + sd * d, t0: U.canvas + 14 + i * 4, s: 1.6 + ((i * 7) % 5) * 0.22 }); }
    c.syms = []; for (let i = 0; i < 16; i++) c.syms.push({ x: 60 + (i * 211) % (W - 120), y: 70 + (i * 131) % 330, idx: i % 5, s: 12 + (i * 13) % 16, ph: i * 0.9, t0: U.canvas + 10 + i * 3 });
    c.big = []; for (let i = 0; i < 6; i++) c.big.push({ x: (i < 3 ? -1 : 1) * (70 + (i % 3) * 58), s: 3.4 + (i % 3) * 0.7, t0: U.bloom + (i % 3) * 3 });
    c.bg = syUltBg; c.fg = syUltFg; FX.darkTarget = 0;
    A.syProp = 'needle'; A.syHot = true; A.syV = false;
    BT.say(A, 'Hold still. This one\'s my masterpiece.', 80);
  }
  c.bars = f < U.clear ? Math.min(1, c.bars + 0.05) : Math.max(0, c.bars - 0.08);
  // ---------- PHASE 1: THE LIVING CANVAS ----------
  if (f === U.raise) { Sound.play('syBuzz'); Sound.play('syChime'); const h = A.handW('f'); sySparkles(h[0], h[1] - 10, 14, [SYP, SY, '#ffffff']); }
  if (f >= U.canvas && f < U.clear) c.ink = Math.min(1, c.ink + 0.018);
  if (f === U.canvas) { Sound.play('syInk'); Sound.play('syRoot'); FX.shakeIt(5); }
  if (f > U.canvas && f < U.artist && f % 3 === 0) syInkSplash(c.cx + Math.sin(f) * 300 * c.ink, GROUND - 4, 2, 3);
  for (const L of c.lil) if (f === L.t0) { Sound.play('syRoot', 0.5); syPetals(L.x, GROUND - 60, 2, 1.5); }
  if (f >= U.canvas + 30 && f < U.design) c.comp = Math.min(1, c.comp + 0.03); else if (f >= U.design) c.comp = Math.max(0, c.comp - 0.04);
  if (f === U.canvas + 32) Sound.play('syMew', 0.6);
  if (f === U.canvas + 44) Sound.play('syRainbow', 0.5);
  if (f >= U.pullA && f < U.pullB) { D.x = lerp(D.x, c.cx, 0.07); D.forcePose = { base: 'hit', t: -0.1 + Math.sin(f * 0.2) * 0.05 }; c.hold = Math.min(1, c.hold + 0.04); c.camX = lerp(c.camX, (A.x + c.cx) / 2, 0.06); c.zoom = lerp(c.zoom, 1.12, 0.05); }
  if (f === U.pullA) Sound.play('syRoot');
  // ---------- PHASE 2: THE ARTIST ----------
  if (f >= U.artist && f < U.draw) {   // she steps up to her canvas
    const k = (f - U.artist) / (U.draw - U.artist), tx = D.x - dir * 135;
    A.x = lerp(c.ax0, tx, k * k * (3 - 2 * k)); A.forcePose = k < 0.85 ? 'walk' : 'tattoo'; A.walkPhase = (A.walkPhase || 0) + 0.25; A.syProp = 'big';
    c.zoom = lerp(c.zoom, 2.1, 0.08); c.camX = lerp(c.camX, D.x - dir * 30, 0.1); c.camY = lerp(c.camY, D.y - 130, 0.1);
    if (f === U.artist) { Sound.play('syInk'); }
  }
  if (f >= U.draw && f < U.drawEnd) {
    c.tat = (f - U.draw) / (U.drawEnd - U.draw);
    A.forcePose = (f >> 1) % 2 ? 'tattoo' : 'tattoo2'; A.syProp = 'big'; A.syHot = true;
    D.forcePose = { base: 'hit', t: -0.12, hd: -0.2 };
    if (f % 6 === 0) Sound.play('syBuzz', 0.7);
    if (f % 4 === 0) { const h = A.handW('f'); FX.p({ type: 'spark', x: h[0] + dir * 36, y: h[1] + rand(-4, 4), vx: dir * rand(0.2, 1), vy: rand(-1, 0.5), life: 12, size: 2.4, color: f % 8 ? '#140e18' : SYP, add: false }); }
    c.zoom = lerp(c.zoom, 2.35, 0.03); c.camX = lerp(c.camX, D.x - dir * 18, 0.08); c.camY = lerp(c.camY, D.y - 125, 0.08);
    if (f === U.draw + 34) { BT.say(A, '...', 30); A.syGlint = true; }
  }
  // ---------- PHASE 3: PERMANENT DESIGN ----------
  if (f >= U.drawEnd) c.tat = 1;
  if (f >= U.design && f < U.bloom) {
    c.glow = Math.min(1, c.glow + 0.04); A.forcePose = 'draw2'; A.syProp = 'needle'; A.syHot = false;
    if (f === U.design) { A.x = clamp(D.x - dir * 120, 50, STAGE_W - 50); A.afterimage = 6; Sound.play('syChime'); Sound.play('syMark'); BT.say(A, 'Permanent design.', 46); }
    c.zoom = lerp(c.zoom, 2.75, 0.05); c.camX = lerp(c.camX, D.x, 0.1); c.camY = lerp(c.camY, D.y - 118, 0.1);
    if (f % 10 === 0) Sound.play('syMark', 0.5);
  }
  if (f >= U.design && f < U.hit) c.tend = Math.min(1, c.tend + 0.03);
  // ---------- PHASE 4: FINAL BLOOM ----------
  if (f === U.bloom) { A.forcePose = 'snap'; A.syProp = 'needle'; Sound.play('syBloom'); Sound.play('syRoot'); FX.shakeIt(10); c.zoom = 1.5; c.camX = D.x - dir * 40; c.camY = GROUND - 150; }
  if (f >= U.bloom) c.bloom = Math.min(1.4, c.bloom + 0.05);
  if (f === U.hit) {
    BT.scriptHit(A, D, U.dmg, { str: 4, sfx: 'explosion' }); c.hits++;
    FX.impactFrame(4); FX.shakeIt(26); Sound.play('syBloom'); Sound.play('impactBig'); Sound.play('syDet');
    c.burst = 0.01; c.flash = 0.85; D.forcePose = 'airhit'; c.fly = { x0: D.x, t: 0 };
    syPetals(D.x, D.y - 120, 40, 7); syInkSplash(D.x, D.y - 120, 40, 9);
    FX.ring(D.x, D.y - 120, SY, 20, 300, 22, 10, 0.4); FX.ring(D.x, D.y - 120, SYK, 10, 220, 20, 14, 0.7);
    FX.wtext(D.x, D.y - 290, 'NO REGRETS, ONLY INK', { size: 40, color: '#ffffff', stroke: SY, life: 70, vy: -0.3 });
  }
  if (c.burst > 0) c.burst = Math.min(1.5, c.burst + 0.05);
  if (c.fly) {
    c.fly.t++; const t = Math.min(1, c.fly.t / 32);
    D.x = clamp(c.fly.x0 + dir * 340 * t, 60, STAGE_W - 60); D.y = GROUND - Math.sin(t * Math.PI) * 130;
    if (t >= 1) { D.y = GROUND; D.forcePose = 'down'; }
    if (c.fly.t % 3 === 0) FX.p({ type: 'petal', x: D.x - dir * 20, y: D.y - 100, vx: -dir * 2, vy: -1, life: 40, size: 5, color: SY, rot: 0, add: false });
    c.camX = lerp(c.camX, (A.x + D.x) / 2, 0.08); c.zoom = lerp(c.zoom, 1.15, 0.05);
  }
  // the canvas drains away; confident pose
  if (f >= U.clear) { c.ink = Math.max(0, c.ink - 0.035); c.glow = Math.max(0, c.glow - 0.05); c.tend = Math.max(0, c.tend - 0.06); c.hold = Math.max(0, c.hold - 0.06); }
  if (f === U.pose) { A.forcePose = 'peace'; A.syV = true; A.syProp = null; A.facing = D.x > A.x ? 1 : -1; sySparkles(A.x + A.facing * 30, A.y - 160, 12, [SYP, '#ffffff']); }
  if (f === U.say) { BT.say(A, 'No regrets. Only ink.', 44); A.syGlint = false; }
  c.flash = Math.max(0, c.flash - 0.05);
  if (f >= U.end) { A.syV = false; A.syProp = 'needle'; A.syHot = false; FX.darkTarget = 0; BT.release(D, dir * 2, -3); return true; }
};
function syUltBg(g, c) {
  const cam = BT && BT.cam; if (!cam) return;
  const T = c.f, k = c.ink; if (k <= 0.005) return;
  // the arena darkens into a canvas: deep violet-black with faint sketch lines
  g.fillStyle = `rgba(10,6,16,${0.82 * k})`; g.fillRect(0, 0, W, H);
  g.save(); g.globalAlpha = 0.07 * k; g.strokeStyle = SYP; g.lineWidth = 1;
  for (let i = -8; i < 20; i++) { g.beginPath(); g.moveTo(i * 90 + (T * 0.3) % 90, 0); g.lineTo(i * 90 - 260 + (T * 0.3) % 90, H); g.stroke(); }
  g.restore();
  // floating tattoo art (parallax, slow rotation)
  for (const s of c.syms) {
    const a = Math.min(1, Math.max(0, (T - s.t0) / 20)) * k; if (a <= 0) continue;
    const x = s.x + Math.sin(T * 0.012 + s.ph) * 14 - (cam.x - STAGE_W / 2) * 0.05, y = s.y + Math.cos(T * 0.015 + s.ph) * 10;
    g.save(); g.translate(x, y); g.rotate(Math.sin(T * 0.01 + s.ph) * 0.3); syGlyph(g, s.idx, 0, 0, s.s, a * 0.75, 0.3); g.restore();
    g.save(); g.globalAlpha = a * 0.25; g.strokeStyle = '#ffd0e8'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, s.s * 1.9, 0, TAU); g.stroke(); g.restore();
  }
  // her companions as huge, soft spirits in the sky
  if (c.comp > 0.01) {
    syDrawKitty(g, W * 0.2, 170 + Math.sin(T * 0.04) * 10, 3.4, 1, T, 'happy', 0.35 * c.comp * k);
    syDrawPony(g, W * 0.8, 180 + Math.cos(T * 0.04) * 10, 3.2, -1, T, 0.35 * c.comp * k);
  }
  // world layer: the ink floor and the spider lilies growing out of it
  g.save(); cam.apply(g);
  syInkBlob(g, c.cx, GROUND + 6, 80 + 1100 * k, 14 + 26 * k, 0.95 * Math.min(1, k * 1.6), T, 2.1);
  for (const L of c.lil) { const gk = Math.min(1, Math.max(0, (T - L.t0) / 26)); if (gk <= 0) continue; syLilyDraw(g, L.x, GROUND + 2, L.s * (0.5 + 0.5 * gk) * Math.min(1, k * 1.5), gk, SY); }
  g.restore();
}
function syUltFg(g, c) {
  const cam = BT && BT.cam; if (!cam) return;
  const T = c.f, D = c.D, A = c.A, dir = c.dir;
  g.save(); cam.apply(g);
  const cx = D.x, cy = D.y - 118 * D.s;
  // ink tendrils restraining the foe
  const hold = Math.max(c.hold, c.tend * 0.6);
  if (hold > 0.01 && !c.fly) {
    g.save(); g.strokeStyle = SYK; g.lineCap = 'round'; g.globalAlpha = Math.min(1, hold * 1.3);
    for (let i = 0; i < 5; i++) {
      const sd = i % 2 ? 1 : -1, bx = cx + sd * (20 + i * 7), ty = cy + 20 - i * 18 * hold;
      g.lineWidth = 6 - i * 0.7; g.beginPath(); g.moveTo(bx, GROUND); g.bezierCurveTo(bx + sd * 30, GROUND - 40, cx - sd * 40, ty + 30, cx + sd * 18 + Math.sin(T * 0.15 + i) * 4, ty); g.stroke();
    }
    g.restore();
  }
  // the tattoo itself
  if (c.tat > 0 && !(c.burst > 0.35)) {
    const a = c.burst > 0 ? Math.max(0, 1 - c.burst / 0.35) : 1;
    g.save(); g.globalAlpha = a; syTatDraw(g, cx, cy + 6, 1.2 * (D.s || 1), c.tat, c.glow, T, dir > 0 ? -1 : 1); g.restore();
    if (c.tat < 1 && T >= SY_ULT.draw) {   // the drawing point: a glowing needle spark that walks along the current stroke
      const i = Math.min(SY_TAT.length - 1, Math.floor(c.tat * SY_TAT.length)), st = SY_TAT[i];
      let px = 0, py = 0;
      if (st.p) { const part = c.tat * SY_TAT.length - i, j = Math.min(st.p.length - 1, Math.floor(part * st.p.length)); [px, py] = st.p[j]; }
      const X = cx + px * 1.2 * (dir > 0 ? -1 : 1), Y = cy + 6 - py * 1.2;
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,140,210,0.9)'; g.beginPath(); g.arc(X, Y, 3 + Math.sin(T) * 1, 0, TAU); g.fill(); g.restore();
    }
  }
  // FINAL BLOOM: tendrils burst outward, giant lilies bloom around the foe, then the eruption
  if (c.bloom > 0) {
    const b = Math.min(1, c.bloom);
    g.save(); g.strokeStyle = SYK; g.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const ang = i * TAU / 12 + 0.2, L = (40 + (i % 3) * 30) * b + c.burst * 140; g.lineWidth = 5 - (i % 3); g.globalAlpha = Math.max(0, 1 - c.burst * 0.6); g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + Math.cos(ang + 0.5) * L * 0.6, cy + Math.sin(ang + 0.5) * L * 0.6, cx + Math.cos(ang) * L, cy + Math.sin(ang) * L * 0.8); g.stroke(); }
    g.restore();
    for (const L of c.big) { const gk = Math.min(1, Math.max(0, (T - L.t0) / 14)); if (gk <= 0) continue; const fade = c.f > SY_ULT.clear ? Math.max(0, 1 - (c.f - SY_ULT.clear) / 24) : 1; g.save(); g.globalAlpha = fade; syLilyDraw(g, (c.fly ? c.fly.x0 : cx) + L.x, GROUND + 2, L.s * (0.4 + 0.6 * gk), gk, SY); g.restore(); }
  }
  if (c.burst > 0.01) {
    const bk = Math.min(1, c.burst), x0 = c.fly ? c.fly.x0 : cx, a = Math.max(0, 1 - Math.max(0, c.burst - 0.6) / 0.9);
    syInkBlob(g, x0, cy, 30 + 200 * bk, 26 + 160 * bk, a * 0.9, T, 3.3);
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * 0.7;
    for (let i = 0; i < 3; i++) { g.strokeStyle = [SY, SYP, '#ffe9a8'][i]; g.lineWidth = 6 - i * 1.5; g.beginPath(); g.arc(x0, cy, (60 + i * 50) * bk + 20, 0, TAU); g.stroke(); }
    g.restore();
  }
  g.restore();
  if (c.bars > 0.01) { g.fillStyle = '#000'; g.fillRect(0, 0, W, 52 * c.bars); g.fillRect(0, H - 52 * c.bars, W, 52 * c.bars); }
  if (c.flash > 0.01) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = c.flash * 0.55; g.fillStyle = '#ffd0e4'; g.fillRect(0, 0, W, H); g.restore(); }
}
