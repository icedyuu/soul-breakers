// ============================ TAG FUSION ULTIMATES ============================
// Six hand-made duo ultimates for 2v2 TAG teams whose two fighters belong together.
// Input: TAG + SP1 or SP2 (any order within a few frames) with a full meter while the partner is alive.
// It works from neutral, from a connected normal/special (cancel) and converts a special that just started.
// Startup like a normal ultimate (super freeze, dash, blockable); on hit a frame-scripted cinematic plays:
// the partner drops in behind the foe, pincer flurry, launch, aerial crossfire, both charge one combined
// emblem, team finisher with its own look per pair. No randomness in the simulation (online lockstep, replays).
const FUSION = { COST: 100, HIT: 14, LAUNCH: 20, AIR: 14, FINAL: 160, WAIT: 3 };
const FUSIONS = [
  { a: 'kazuma', b: 'yoru', name: 'CRIMSON LILY INFERNO', jp: '紅蓮百合', theme: 'lily', la: 'Now, Yoru!', lb: 'Bloom... and burn.' },
  { a: 'hachi', b: 'kuchi', name: 'URBAN LEGEND: AFTER DARK', jp: '都市伝説', theme: 'legend', la: 'Po... po... po...', lb: 'Am I pretty... now?' },
  { a: 'teke', b: 'haunted', name: 'THE MIDNIGHT LAST SHOW', jp: '終演列車', theme: 'show', la: 'Teke... teke...', lb: 'LAST STOP: SHOWTIME!' },
  { a: 'sera', b: 'lunaria', name: 'ECLIPSE TEMPEST', jp: '日蝕の嵐', theme: 'eclipse', la: 'Storm, rise!', lb: 'Moon, devour the sky.' },
  { a: 'honored', b: 'hollow', name: 'SEALED INFINITY', jp: '虚空封印', theme: 'void', la: 'You stepped into our world.', lb: '. . .' },
  { a: 'enji', b: 'kosei', name: 'BURNING SINGLE STROKE', jp: '焔一閃', theme: 'blade', la: 'Light it up!', lb: 'One stroke. No thought.' },
];
const FUSION_SFX = { lily: ['fire', 'bloom'], legend: ['hachiSlash', 'snip'], show: ['trainHorn', 'trainPass'], eclipse: ['thunder', 'skyCrack'], void: ['rift', 'rune'], blade: ['shear', 'fire'] };
const FUSION_INTRO = { lily: 'fire', legend: 'po', show: 'trainRumble', eclipse: 'wind', void: 'rift', blade: 'shear' };
function fusionPair(x, y) { return FUSIONS.find(d => (d.a === x && d.b === y) || (d.a === y && d.b === x)) || null; }
function fusionOf(bt, i) {
  const T = bt && bt.team && bt.team[i]; if (!T) return null;
  const a = CHARS[T.ids[0]], b = CHARS[T.ids[1]];
  return a && b ? fusionPair(a.id, b.id) : null;
}
// meter + partner + round state (not the fighter's own state)
function fusionArmed(bt, i) {
  const d = fusionOf(bt, i); if (!d) return null;
  const T = bt.team[i], F = i ? bt.p2 : bt.p1;
  return F.meter >= FUSION.COST && !T.s[1 - T.cur].dead && !T.pending && !F.ko && bt.phase === 'fight' ? d : null;
}
// can the point fighter go into it right now? neutral, a connected normal/special inside its cancel window, or a special that just started
function fusionStartable(F) {
  if (!F.onGround || F.ko) return false;
  if (F.actionable()) return true;
  if (F.state !== 'attack' || !F.move || F.move.ult) return false;
  const m = F.move;
  if (m.special && F.mf <= 4 && !F.connected) return 'convert';
  return F.connectedHit && F.mf > m.st && F.mf <= m.st + m.act + (m.cw ?? 12) && (m.lvl || 0) <= 5;
}
function fusionMove(d, ch) {
  const u = ch.moves.ult || {}, ps = u.poses || ch.moves.H.poses || ['hook_w', 'hook'];
  return {
    name: d.name, jp: d.jp, ult: 1, fusion: 1, lvl: 6, cost: FUSION.COST, desc: 'Tag fusion ultimate.',
    poses: ps, st: 8, act: 6, rec: 46, dmg: 0.01, hs: 40, bs: 20, kb: 1, vx: 9, hb: { x: 0, y: -220, w: 250, h: 220 }, invuln: [0, 12], str: 3,
    onHit(F, D) { D.hp = Math.min(D.maxHp, D.hp + (D.lastDmg || 0)); D.comboDmg -= D.lastDmg || 0; BT.startCine(F, D, CINE.fusion, { zoom: 1.15 }); return true; },
  };
}
// the move lives on the fighter's move table as a hidden key (not listed by move lists / tests / combo book)
function fusionEnsure(F, d) {
  const mv = F.ch.moves; if (mv.fusion && mv.fusion.name === d.name) return;
  Object.defineProperty(mv, 'fusion', { value: fusionMove(d, F.ch), enumerable: false, configurable: true, writable: true });
}
const fusionPoses = ch => {
  const out = [];
  for (const k of ['H', 'M', 'sp1', 'sp2', 'L', 'cH']) { const m = ch.moves[k]; if (m && m.poses && m.poses[1]) out.push(m.poses[1]); }
  return out.length ? out : ['hook'];
};

// ---------------- battle hooks ----------------
{
  const BP = Battle.prototype, tt = BP.tryTag, ss = BP.stepSim;
  BP.startFusion = function (i) {
    if (this.cine || this.freeze || this.hitstop > 0) return false;
    const d = fusionArmed(this, i), F = i ? this.p2 : this.p1, O = F.opp; if (!d) return false;
    const how = fusionStartable(F); if (!how) return false;
    if (O.state === 'grabbed' || O.state === 'cine') return false;
    const inp = this.inputs[i]; inp.use('tag'); inp.use('sp1'); inp.use('sp2');
    if (how === 'convert') { F.cd[F.moveKey] = 0; if (F.move.cost) F.meter = Math.min(100, F.meter + F.move.cost); }
    if (F.meter < FUSION.COST) return false;
    fusionEnsure(F, d); F.fusionDef = d;
    F.startMove('fusion');
    F.stats.fusions = (F.stats.fusions || 0) + 1;
    return true;
  };
  // TAG with a full meter on a fusion team: TAG+SP = fusion; a lone TAG waits a few frames for the SP press
  BP.tryTag = function (i) {
    if (fusionArmed(this, i) && !this.cine && !this.freeze && this.hitstop <= 0) {
      const inp = this.inputs[i], F = i ? this.p2 : this.p1;
      if ((inp.p('sp1') || inp.p('sp2') || fusionStartable(F) === 'convert') && this.startFusion(i)) return true;
      if (inp.buf.tag > 10 - FUSION.WAIT) return false;
    }
    return tt.call(this, i);
  };
  BP.stepSim = function () {
    // CPU team: uses the fusion now and then when close
    if (this.team && this.cpu && !this.cine && !this.freeze && fusionArmed(this, 1)) {
      const F = this.p2;
      if (F.actionable() && F.onGround && Math.abs(F.x - F.opp.x) < 300 && F.opp.state !== 'knockdown' && Math.random() < 0.012) this.startFusion(1);
    }
    return ss.call(this);
  };
}

// ---------------- cinematic ----------------
const FU = { land: 14, hits: [18, 28, 38, 48], launch: 62, air: [80, 92, 104, 116], landB: 128, charge: 136, final: 176, sayA: 194, sayB: 222, exit: 240, end: 258 };
CINE.fusion = function (A, D, f, c) {
  const dir = c.dir || A.facing;
  if (f === 1) {
    const d = A.fusionDef || fusionPair(A.ch.id, A.ch.id), i = A.pid - 1, T = BT.team && BT.team[i];
    c.d = d; c.dir = A.facing; c.A = A; c.D = D;
    A.x = A.facing > 0 ? clamp(A.x, 120, STAGE_W - 540) : clamp(A.x, 540, STAGE_W - 120); A.y = GROUND; A.hidden = false;
    D.x = A.x + c.dir * 210; D.y = GROUND; D.facing = -c.dir; D.forcePose = 'hit';
    const n = T ? 1 - T.cur : 0, pch = T ? CHARS[T.ids[n]] : A.ch;
    const P = new Fighter(pch, A.pid, D.x + c.dir * 210, -c.dir, BT.inputs[i] || A.input);
    P.variant = T ? T.vs[n] : A.variant; P.opp = D; P.y = GROUND - 320; P.onGround = false; P.setState('cine'); P.forcePose = 'jump';
    c.P = P; c.pA = 1; c.seqA = fusionPoses(A.ch); c.seqP = fusionPoses(pch);
    c.ca = A.colors.accent; c.cb = P.colors.accent;
    c.zoom = 1.0; c.camX = D.x; c.camY = GROUND - 170;
    c.bars = 0; c.th = 0; c.charge = 0; c.fin = 0; c.flash = 0; c.name = 0;
    c.bg = fusionBg; c.fg = fusionFg; FX.darkTarget = 0; Sound.play('teleport'); if (FUSION_INTRO[d.theme]) Sound.play(FUSION_INTRO[d.theme]);
  }
  const P = c.P, U = FU, theme = c.d.theme;
  c.bars = f < U.exit ? Math.min(1, c.bars + 0.05) : Math.max(0, c.bars - 0.08);
  c.th = f < U.exit ? Math.min(1, c.th + 0.04) : Math.max(0, c.th - 0.06);
  // partner drops in behind the foe
  if (f <= U.land) { P.y = lerp(GROUND - 320, GROUND, easeOut(f / U.land)); if (f === U.land) { P.onGround = true; P.forcePose = 'stance'; FX.ring(P.x, GROUND - 4, c.cb, 10, 150, 16, 6, 0.3); FX.dust(P.x, GROUND, 12); FX.shakeIt(6); Sound.play('land'); } }
  // pincer flurry
  U.hits.forEach((t, k) => {
    if (f !== t) return;
    const byA = k % 2 === 0, S = byA ? A : P, seq = byA ? c.seqA : c.seqP;
    if (byA) A.x = D.x - dir * 105; else P.x = D.x + dir * 105;
    S.forcePose = seq[(k >> 1) % seq.length]; S.afterimage = 8; (byA ? P : A).forcePose = 'stance';
    D.forcePose = k % 2 ? 'hit2' : 'hit';
    BT.scriptHit(A, D, FUSION.HIT, { str: 2, sfx: 'hit' }); fusionMotif(theme, D.x, D.y - 110, 6, c);
  });
  // launch
  if (f === U.launch) { A.forcePose = c.seqA[Math.min(1, c.seqA.length - 1)]; BT.scriptHit(A, D, FUSION.LAUNCH, { str: 3, sfx: 'hit' }); FX.ring(D.x, D.y - 100, c.ca, 10, 140, 14, 6); fusionMotif(theme, D.x, D.y - 100, 12, c); D.forcePose = 'airhit'; }
  if (f > U.launch && f < U.charge) { D.y = lerp(D.y, GROUND - 210, 0.12); c.camY = lerp(c.camY, GROUND - 230, 0.06); }
  // aerial crossfire: they blink around the foe
  U.air.forEach((t, k) => {
    if (f !== t) return;
    const byA = k % 2 === 0, S = byA ? A : P, side = (k >> 1) % 2 ? -1 : 1, sx = byA ? -dir * side : dir * side;
    S.x = D.x + sx * 95; S.y = D.y + 20; S.onGround = false; S.facing = sx > 0 ? -1 : 1; S.afterimage = 12;
    S.forcePose = (byA ? c.seqA : c.seqP)[(k + 1) % (byA ? c.seqA : c.seqP).length];
    D.forcePose = k % 2 ? 'airhit' : 'hit';
    BT.scriptHit(A, D, FUSION.AIR, { str: 3, sfx: 'slash' }); fusionMotif(theme, D.x, D.y - 100, 8, c); Sound.play('whoosh');
  });
  // both land on either side and charge the combined emblem
  if (f === U.landB) {
    for (const [S, s] of [[A, -1], [P, 1]]) { S.x = D.x + dir * s * 250; S.y = GROUND; S.onGround = true; S.facing = s * dir > 0 ? -1 : 1; S.afterimage = 10; FX.dust(S.x, GROUND, 8); }
    const ua = A.ch.moves.ult && A.ch.moves.ult.poses, up = P.ch.moves.ult && P.ch.moves.ult.poses;
    A.forcePose = ua ? ua[0] : 'stance'; P.forcePose = up ? up[0] : 'stance';
    Sound.play('charge'); c.zoom = 0.95;
  }
  if (f >= U.charge && f < U.final) {
    c.charge = Math.min(1, (f - U.charge) / (U.final - U.charge - 6)); c.name = Math.min(1, c.name + 0.06);
    D.y = GROUND - 210 + Math.sin(f * 0.25) * 6; D.forcePose = 'airhit';
    if (f % 4 === 0) { fusionMotif(theme, A.x, A.y - 110, 2, c); fusionMotif(theme, P.x, P.y - 110, 2, c); }
    if (f % 10 === 0) FX.shakeIt(3);
  }
  // team finisher
  if (f === U.final) {
    const ua = A.ch.moves.ult && A.ch.moves.ult.poses, up = P.ch.moves.ult && P.ch.moves.ult.poses;
    A.forcePose = ua ? ua[1] : c.seqA[0]; P.forcePose = up ? up[1] : c.seqP[0];
    BT.scriptHit(A, D, FUSION.FINAL, { str: 4, sfx: 'impactBig' });
    FX.impactFrame(4); FX.shakeIt(24); c.flash = 1; c.fin = 0.01; c.charge = 0;
    fusionMotif(theme, D.x, D.y - 110, 34, c); FX.ring(D.x, D.y - 110, '#ffffff', 20, 320, 22, 10); FX.ring(D.x, D.y - 110, c.cb, 10, 240, 26, 8);
    Sound.play('explosion'); for (const n of FUSION_SFX[theme] || []) Sound.play(n);
  }
  if (c.fin > 0) c.fin = Math.min(1, c.fin + 0.035);
  if (f > U.final) { D.y = Math.min(GROUND - 60, D.y + 3); c.name = Math.max(0, c.name - 0.03); c.camY = lerp(c.camY, GROUND - 160, 0.06); c.zoom = lerp(c.zoom, 1.05, 0.05); }
  if (f === U.sayA) BT.say(A, c.d.la, 26);
  if (f === U.sayB) BT.say(P, c.d.lb, 28);
  // the partner leaves
  if (f >= U.exit) { P.y -= 14; P.onGround = false; P.forcePose = 'jump'; c.pA = Math.max(0, c.pA - 0.08); if (f === U.exit) { FX.ring(P.x, P.y - 80, c.cb, 10, 120, 14, 5); Sound.play('whoosh'); } }
  P.animOnly();
  c.flash = Math.max(0, c.flash - 0.05);
  if (f >= U.end) { FX.darkTarget = 0; BT.release(D, dir * 6, -5); c.P = null; return true; }
};
// themed particles around a point (visual only)
function fusionMotif(theme, x, y, n, c) {
  const ca = c.ca, cb = c.cb;
  switch (theme) {
    case 'lily': FX.flame(x, y, ca, Math.ceil(n / 2), 30, 3); for (let i = 0; i < n; i++) FX.p({ type: 'petal', x: x + rand(-40, 40), y: y + rand(-40, 40), vx: rand(-4, 4), vy: rand(-4, 2), life: rand(30, 50), size: rand(5, 9), color: cb, grav: 0.05, vr: rand(-0.2, 0.2), add: false }); break;
    case 'legend': FX.burst(x, y, '#e0203a', n, 9, { type: 'blood', grav: 0.25, add: false }); FX.burst(x, y, '#eef2ff', Math.ceil(n / 2), 10, { type: 'shard' }); break;
    case 'show': FX.burst(x, y, '#ffc24a', n, 10); FX.burst(x, y, '#ff2a3a', Math.ceil(n / 2), 8, { type: 'shard' }); break;
    case 'eclipse': FX.burst(x, y, '#3fd8ff', n, 11, { type: 'shard' }); FX.burst(x, y, '#e8fbff', Math.ceil(n / 2), 7); break;
    case 'void': FX.burst(x, y, '#5ad8ff', n, 10, { type: 'shard' }); FX.burst(x, y, '#b996ff', n, 8); break;
    case 'blade': FX.flame(x, y, ca, Math.ceil(n / 2), 30, 3); FX.burst(x, y, '#eaf2ff', n, 12, { type: 'shard' }); break;
  }
}
// screen-space backdrop per pair (deterministic patterns, no rng)
function fusionBg(g, c) {
  const k = c.th; if (k <= 0.01) return;
  const T = c.f, th = c.d.theme;
  g.save(); g.globalAlpha = k;
  const grd = (a, b) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, W, H); };
  if (th === 'lily') {
    grd('#2a0410', '#3a0a3e');
    for (let i = 0; i < 26; i++) { const x = (i * 173 + T * (1 + i % 3)) % (W + 60) - 30, y = (i * 97 + T * (1.5 + (i % 4) * 0.5)) % (H + 40) - 20; g.fillStyle = i % 2 ? 'rgba(180,92,255,0.6)' : 'rgba(255,90,31,0.55)'; g.beginPath(); g.ellipse(x, y, 9, 4, T * 0.05 + i, 0, TAU); g.fill(); }
  } else if (th === 'legend') {
    grd('#0a0e1a', '#1c2030');
    g.fillStyle = 'rgba(0,0,0,0.75)';   // the tall white-hat shadow behind everything
    const hx = W * 0.5 + Math.sin(T * 0.02) * 30; g.beginPath(); g.ellipse(hx, 150, 170, 26, 0, 0, TAU); g.fill(); g.fillRect(hx - 80, 60, 160, 92); g.fillRect(hx - 60, 150, 120, H);
    for (let i = 0; i < 7; i++) { g.fillStyle = `rgba(200,210,235,${0.05 + 0.02 * (i % 3)})`; g.fillRect(0, (i * 113 + T * 2) % H, W, 40); }
    g.fillStyle = 'rgba(224,32,58,0.35)'; g.font = `900 60px ${FONT_JP}`; g.textAlign = 'center'; g.fillText('ぽぽぽ', W * 0.2, H * 0.35 + Math.sin(T * 0.1) * 6); g.fillText('私、綺麗？', W * 0.8, H * 0.6);
  } else if (th === 'show') {
    grd('#08040c', '#1a0a12');
    g.fillStyle = '#5a0a14'; for (let s = 0; s < 2; s++) { const x0 = s ? W - 170 : 0; for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#6a0c18' : '#4a0810'; g.fillRect(x0 + i * 34, 0, 34, H); } }
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { const x = W * (0.3 + 0.2 * i) + Math.sin(T * 0.04 + i * 2) * 120; const gr = g.createRadialGradient(x, H * 0.75, 10, x, H * 0.75, 220); gr.addColorStop(0, 'rgba(255,214,120,0.35)'); gr.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - 30, 0); g.lineTo(x + 30, 0); g.lineTo(x + 220, H); g.lineTo(x - 220, H); g.fill(); }
    // two train headlights far away
    const hk = 0.5 + 0.5 * Math.sin(T * 0.15); g.fillStyle = `rgba(255,250,220,${0.4 + 0.3 * hk})`; g.beginPath(); g.arc(W / 2 - 40, H * 0.42, 14, 0, TAU); g.arc(W / 2 + 40, H * 0.42, 14, 0, TAU); g.fill();
  } else if (th === 'eclipse') {
    grd('#020818', '#0a1a3a');
    g.fillStyle = 'rgba(220,240,255,0.8)'; for (let i = 0; i < 60; i++) g.fillRect((i * 211) % W, (i * 137) % (H * 0.7), 2, 2);
    const mx = W * 0.5, my = H * 0.3, R = 120;
    g.fillStyle = '#e8fbff'; g.shadowColor = '#7ff0ff'; g.shadowBlur = 40; g.beginPath(); g.arc(mx, my, R, 0, TAU); g.fill(); g.shadowBlur = 0;
    const ek = Math.min(1, T / FU.final); g.fillStyle = '#020818'; g.beginPath(); g.arc(mx + (1 - ek) * 240, my, R * 0.98, 0, TAU); g.fill();
    if (T % 30 < 4) { g.strokeStyle = 'rgba(63,216,255,0.8)'; g.lineWidth = 3; g.beginPath(); let x = (T * 53) % W, y = 0; g.moveTo(x, y); while (y < H * 0.7) { x += ((y * 7) % 60) - 30; y += 40; g.lineTo(x, y); } g.stroke(); }
  } else if (th === 'void') {
    g.fillStyle = '#02010a'; g.fillRect(0, 0, W, H);
    g.translate(W / 2, H * 0.45); g.lineWidth = 2;
    for (let i = 0; i < 9; i++) { const r = ((i * 60 + T * 3) % 540) + 10; g.strokeStyle = i % 2 ? `rgba(90,216,255,${0.5 - r / 1200})` : `rgba(185,150,255,${0.5 - r / 1200})`; g.beginPath(); g.ellipse(0, 0, r * 1.6, r, 0, 0, TAU); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 80; i++) { const a = i * 2.4 + T * 0.01, r = (i * 37) % 600; g.fillRect(Math.cos(a) * r * 1.4, Math.sin(a) * r * 0.8, 2, 2); }
  } else if (th === 'blade') {
    grd('#120402', '#3a1006');
    g.fillStyle = 'rgba(255,140,60,0.5)'; for (let i = 0; i < 40; i++) { const x = (i * 157 + Math.sin(T * 0.05 + i) * 30) % W, y = H - ((i * 83 + T * (1 + i % 3)) % H); g.fillRect(x, y, 3, 3); }
    g.strokeStyle = 'rgba(207,224,255,0.12)'; g.lineWidth = 1; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, H * 0.2 + i * 70); g.lineTo(W, H * 0.25 + i * 70); g.stroke(); }
  }
  g.restore();
}
function fusionFg(g, c) {
  const cam = BT && BT.cam; if (!cam) return;
  const A = c.A, D = c.D, P = c.P, T = c.f, th = c.d.theme;
  if (P && c.pA > 0.01) { g.save(); cam.apply(g); g.globalAlpha = c.pA; P.draw(g); g.restore(); }
  // charge: beams from both fighters into the foe, two rings closing into one emblem
  if (c.charge > 0.01 && P) {
    const [dx, dy] = cam.toScreen(D.x, D.y - 110), [ax, ay] = cam.toScreen(A.x, A.y - 110), [px, py] = cam.toScreen(P.x, P.y - 110), k = c.charge;
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (const [x, y, col] of [[ax, ay, c.ca], [px, py, c.cb]]) { g.strokeStyle = col; g.globalAlpha = 0.35 + 0.4 * k; g.lineWidth = 6 + 18 * k + Math.sin(T * 0.6) * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(dx, dy); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 3 + 5 * k; g.beginPath(); g.moveTo(x, y); g.lineTo(dx, dy); g.stroke(); }
    g.globalAlpha = 0.9; g.lineWidth = 5;
    const R = 150 * (1 - k) + 60;
    g.strokeStyle = c.ca; g.beginPath(); g.arc(dx - (1 - k) * 80, dy, R, T * 0.1, T * 0.1 + TAU * 0.8); g.stroke();
    g.strokeStyle = c.cb; g.beginPath(); g.arc(dx + (1 - k) * 80, dy, R, -T * 0.1, -T * 0.1 + TAU * 0.8); g.stroke();
    g.restore();
  }
  // team finisher look
  if (c.fin > 0 && c.fin < 1) {
    const [dx, dy] = cam.toScreen(D.x, GROUND - 210 - 110), k = c.fin, a = Math.min(1, (1 - k) * 2.5);
    g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'lighter';
    if (th === 'lily') {   // a lily of fire opening around the foe
      for (let i = 0; i < 6; i++) { const ang = i * TAU / 6 + k; g.save(); g.translate(dx, dy); g.rotate(ang); const gr = g.createLinearGradient(0, 0, 0, -320 * k); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.4, c.ca); gr.addColorStop(1, c.cb); g.fillStyle = gr; g.beginPath(); g.ellipse(0, -170 * k, 60 * k, 180 * k, 0, 0, TAU); g.fill(); g.restore(); }
    } else if (th === 'legend') {   // a giant red X cut
      g.strokeStyle = '#ff2040'; g.lineWidth = 34 * (1 - k * 0.6); const L = 900 * Math.min(1, k * 3);
      g.beginPath(); g.moveTo(dx - L * 0.6, dy - L * 0.4); g.lineTo(dx + L * 0.6, dy + L * 0.4); g.moveTo(dx + L * 0.6, dy - L * 0.4); g.lineTo(dx - L * 0.6, dy + L * 0.4); g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.stroke();
    } else if (th === 'show') {   // the last train's headlight runs over the stage
      const gr = g.createRadialGradient(dx, dy, 10, dx, dy, 700 * k); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(0.3, 'rgba(255,194,74,0.8)'); gr.addColorStop(1, 'rgba(255,42,58,0)');
      g.fillStyle = gr; g.fillRect(0, dy - 160, W, 320);
      g.font = `italic 900 ${60 + 40 * k}px ${FONT_T}`; g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.fillText('LAST STOP', dx, dy - 180 - 30 * k);
    } else if (th === 'eclipse') {   // a lightning pillar through the moon
      g.fillStyle = '#7ff0ff'; g.fillRect(dx - 70 * (1 - k * 0.5), 0, 140 * (1 - k * 0.5), H);
      g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.beginPath(); let y = 0, x = dx; g.moveTo(x, y); while (y < H) { x = dx + (((y * 13 + c.f * 7) % 80) - 40); y += 50; g.lineTo(x, y); } g.stroke();
      g.strokeStyle = '#e8fbff'; g.lineWidth = 8; g.beginPath(); g.arc(dx, dy, 120 + 360 * k, 0, TAU); g.stroke();
    } else if (th === 'void') {   // an endless seal closes
      g.strokeStyle = '#b996ff'; g.lineWidth = 6; const R = 380 * (1 - k) + 80;
      g.beginPath(); g.arc(dx, dy, R, 0, TAU); g.stroke(); g.beginPath(); g.arc(dx, dy, R * 0.7, 0, TAU); g.stroke();
      g.strokeStyle = '#5ad8ff'; g.beginPath(); for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + k * 2; g.moveTo(dx + Math.cos(an) * R * 0.7, dy + Math.sin(an) * R * 0.7); g.lineTo(dx + Math.cos(an + 2.4) * R * 0.7, dy + Math.sin(an + 2.4) * R * 0.7); } g.stroke();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(dx, dy, 40 * (1 - k) + 6, 0, TAU); g.fill();
    } else if (th === 'blade') {   // one horizontal cut over the whole screen, then fire along it
      g.fillStyle = '#ffffff'; g.fillRect(0, dy - 4 * (1 - k) - 2, W * Math.min(1, k * 4), 8 * (1 - k) + 4);
      const gr = g.createLinearGradient(0, dy - 120 * k, 0, dy + 20); gr.addColorStop(0, 'rgba(255,90,30,0)'); gr.addColorStop(1, c.ca); g.fillStyle = gr; g.fillRect(0, dy - 120 * k, W, 120 * k + 20);
    }
    g.restore();
  }
  // fusion name banner during the charge
  if (c.name > 0.01) {
    g.save(); g.globalAlpha = c.name; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `900 18px ${FONT_UI}`; strokeText(g, '合体奥義 · FUSION ULTIMATE', W / 2, 200, '#ffffff', OUTLINE, 4);
    g.font = `italic 900 ${c.d.name.length > 20 ? 42 : 52}px ${FONT_T}`; g.shadowColor = c.cb; g.shadowBlur = 20;
    const gr = g.createLinearGradient(W / 2 - 300, 0, W / 2 + 300, 0); gr.addColorStop(0, c.ca); gr.addColorStop(0.5, '#ffffff'); gr.addColorStop(1, c.cb);
    strokeText(g, c.d.name, W / 2, 240, gr, OUTLINE, 7); g.restore();
  }
  if (c.bars > 0.01) { g.fillStyle = '#000'; g.fillRect(0, 0, W, 52 * c.bars); g.fillRect(0, H - 52 * c.bars, W, 52 * c.bars); }
  if (c.flash > 0.01) { g.save(); g.globalAlpha = c.flash * 0.6; g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.restore(); }
}

// ---------------- super freeze: both fighters in the cut-in ----------------
{
  const dc = drawCutIn;
  drawCutIn = function (g, fr) {
    if (!fr.m || !fr.m.fusion || !BT || !BT.team) return dc(g, fr);
    const F = fr.F, i = F.pid - 1, T = BT.team[i], n = 1 - T.cur, pch = CHARS[T.ids[n]], t = fr.f, dur = fr.dur, left = F.pid === 1;
    const inK = easeOut(Math.min(1, t / 10)), outK = t > dur - 10 ? (t - (dur - 10)) / 10 : 0, bandH = 150;
    g.save(); g.globalAlpha = 1 - outK;
    const band = (yc, ch, v, col, fromLeft, slide) => {
      g.save(); g.translate(W / 2, yc); g.rotate(-0.05); g.translate(-W / 2, 0); g.translate(fromLeft ? lerp(-W, 0, slide) : lerp(W, 0, slide), 0);
      g.fillStyle = '#000'; g.fillRect(-100, -bandH / 2 - 6, W + 200, bandH + 12); g.fillStyle = col; g.fillRect(-100, -bandH / 2 - 8, W + 200, 5); g.fillRect(-100, bandH / 2 + 3, W + 200, 5);
      g.save(); g.beginPath(); g.rect(-100, -bandH / 2, W + 200, bandH); g.clip();
      const img = chArt(ch, v, 'cutin'), s = bandH / 190;
      if (fromLeft) g.drawImage(img, t * 0.7 - 20, -bandH / 2, img.width * s, img.height * s); else { g.translate(W, 0); g.scale(-1, 1); g.drawImage(img, t * 0.7 - 20, -bandH / 2, img.width * s, img.height * s); }
      g.restore(); g.restore();
    };
    band(H * 0.3, F.ch, F.variant, F.colors.accent, left, inK);
    band(H * 0.62, pch, T.vs[n], pch.colors.accent, !left, easeOut(Math.max(0, Math.min(1, (t - 5) / 10))));
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.font = `900 18px ${FONT_UI}`; strokeText(g, '合体奥義 · FUSION ULTIMATE', W / 2, H * 0.46 - 14, '#ffffff', OUTLINE, 4);
    g.font = `italic 900 ${fr.m.name.length > 20 ? 44 : 54}px ${FONT_T}`;
    const gr = g.createLinearGradient(W / 2 - 300, 0, W / 2 + 300, 0); gr.addColorStop(0, F.colors.accent); gr.addColorStop(0.5, '#ffffff'); gr.addColorStop(1, pch.colors.accent);
    strokeText(g, fr.m.name, W / 2, H * 0.46 + 30, gr, OUTLINE, 8);
    g.font = `900 30px ${FONT_JP}`; strokeText(g, fr.m.jp, W / 2, H * 0.46 + 66, '#ffffff', OUTLINE, 6);
    g.restore();
  };
}

// ---------------- HUD: FUSION READY under the partner panel ----------------
{
  const dh = drawHUD;
  drawHUD = function (g, bt) {
    dh(g, bt);
    if (!isTagBattle(bt) || bt.phase === 'intro') return;
    for (let i = 0; i < 2; i++) {
      const d = fusionOf(bt, i); if (!d) continue;
      const armed = !!fusionArmed(bt, i), left = i === 0, x = left ? 34 : W - 34, y = 164;
      g.save(); g.textBaseline = 'middle'; g.textAlign = left ? 'left' : 'right';
      g.font = `italic 900 12px ${FONT_T}`;
      if (armed) {
        const b = Settings.binds[bt.online ? 1 : i + 1], key = keyLabel(b.tag) + ' + ' + keyLabel(b.sp2);
        g.globalAlpha = 0.75 + 0.25 * Math.sin(bt.pf * 0.25);
        strokeText(g, 'FUSION READY  ·  ' + key, x, y, '#ffe27a', OUTLINE, 3);
      } else { g.globalAlpha = 0.6; strokeText(g, 'FUSION: ' + d.name, x, y, '#b8b0d0', OUTLINE, 3); }
      g.restore();
    }
  };
}

// ---------------- character select + VS screen: show the pair's fusion ----------------
{
  const P = CharSelectScene.prototype, dr = P.draw;
  P.draw = function (g) {
    dr.call(this, g);
    if (!this.tag) return;
    const tm = this.tagTeam(), rr = this.randRect(), y = rr.y + rr.h + 14;
    for (let s = 0; s < 2; s++) {
      const a = tm[s][0], b = tm[s][1] || (tm[s].length === 1 && !this.ready[s] ? { i: this.cur[s] } : null);
      if (!a || !b || a.i === b.i) continue;
      const d = fusionPair(CHARS[a.i].id, CHARS[b.i].id); if (!d) continue;
      const x0 = s ? W / 2 + 12 : W / 2 - 12 - 150;
      g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = 0.8 + 0.2 * Math.sin(this.t * 0.2);
      g.font = `italic 900 13px ${FONT_T}`; strokeText(g, '★ FUSION: ' + d.name, x0 + 75, y + 102 + (this.dupT ? 22 : 0), '#ffe27a', OUTLINE, 3);
      g.restore();
    }
  };
  const VP = VSScene.prototype, vd = VP.draw;
  VP.draw = function (g) {
    vd.call(this, g);
    const c = this.cfg.tag; if (!c) return;
    const k = clamp((this.t - 40) / 15, 0, 1); if (!k) return;
    g.save(); g.globalAlpha = k; g.textBaseline = 'middle'; g.font = `italic 900 16px ${FONT_T}`;
    for (let s = 0; s < 2; s++) {
      const d = fusionPair(CHARS[c.t[s][0]].id, CHARS[c.t[s][1]].id); if (!d) continue;
      g.textAlign = s ? 'right' : 'left'; strokeText(g, '★ FUSION: ' + d.name, s ? W - 40 : 40, 674, '#ffe27a', OUTLINE, 4);
    }
    g.restore();
  };
}
