/* Dimensional Salvage Vortex — visual sample for Graphics & FX A2 / Salvage.
 * Lore: A galaxy-sized high-tech cybernetic entity imprisoned in another dimension (origin of QC & DC).
 * What reaches through the rift is 0.00001% of it — fractal tentacles splitting into smaller and smaller ones.
 *
 * Visuals & Mechanics:
 *  - Pure 2D dimensional rift replacing the yellow DATA EXTRACTION bar above AppFooterNav:
 *      Small gold-rimmed slit on drag → opens wide to void black + neon QC purple (#c084fc) interior + gold rim.
 *  - Doc-Ock inspired 2D interlocking ribbed armor spines (neon blue outer armor, pulsing QC-purple inner slots).
 *  - Morphing 3-fingered actuator heads:
 *      Closed (0) = sleek pointed metallic tentacle tip (sniffing/searching)
 *      Open  (1) = 3 sharp armored fingers splay apart to reveal the glowing RED CAMERA EYE tracking the core!
 *  - Oddly different tentacle sizes (huge trunks, medium arms, small scouts, hair-thin tendrils) + fractal branching.
 *  - Uniform 3D-look translucent glass shield bubble (no icons) around all 6 core shapes.
 *  - ≥ 1 GB drop while held → DECONSTRUCT CORE? modal + live 20s tug loop (40%→70%, recoil jolt 50%→70%).
 *  - < 1 GB low cores (no deconstruct warning) → quiet rift + instant COLOSSAL TITAN TENTACLE snatch on drop!
 *  - Random cosmic events: Standard, Titan Snatch (<1 GB), Fractal Hydra Split, Abyssal Shadow (0.00001%), Micro-Swarm.
 */
'use strict';

const $ = (id) => document.getElementById(id);
const fmt = (n) => Math.floor(n).toLocaleString('en-US');
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
const reduced = () => $('motion').checked || matchMedia('(prefers-reduced-motion: reduce)').matches;
const soundOn = () => $('sound-on').checked;

/* ============================================================================
 * 1. CORE 3D RENDERER (exact coreVisuals.ts port for real cores inside Lab & bubble)
 * ============================================================================ */
const Core3D = (() => {
  const TAU = Math.PI * 2, D = 6, PITCH = 0.35, STILL_T = 1.3;
  const rotX = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c]; };
  const rotY = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; };
  const rotZ = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; };
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const rotAxis = (p, u, a) => {
    const c = Math.cos(a), s = Math.sin(a), d = dot3(u, p), x = cross(u, p);
    return [p[0] * c + x[0] * s + u[0] * d * (1 - c), p[1] * c + x[1] * s + u[1] * d * (1 - c), p[2] * c + x[2] * s + u[2] * d * (1 - c)];
  };
  const view = (p) => rotX(p, PITCH);
  const proj = (p, g) => { const s = D / (D - p[2]); return [g.cx + p[0] * s * g.R, g.cy - p[1] * s * g.R, p[2], s]; };
  const LIGHT = norm([-0.45, 0.75, 0.6]);
  const INV_SQRT2 = 1 / Math.sqrt(2);
  const AXIS_V = [0, 1, 0], AXIS_D = [INV_SQRT2, INV_SQRT2, 0];

  const RB = Math.sqrt(8) / 3;
  const STELLA = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
  const TETRA = {
    v: [[0, 1, 0], ...[90, 210, 330].map((d) => [RB * Math.cos((d * Math.PI) / 180), -1 / 3, RB * Math.sin((d * Math.PI) / 180)])],
    f: [[0, 1, 2], [0, 2, 3], [0, 3, 1], [1, 2, 3]],
    e: [[0, 1], [0, 2], [0, 3], [1, 2], [2, 3], [3, 1]],
    solidScale: 0.62, baseY: 0.3,
    pairA: STELLA, pairB: STELLA.map((v) => [-v[0], -v[1], -v[2]]), pairScale: 0.62 / Math.sqrt(3),
  };
  const CUBE_V = Array.from({ length: 8 }, (_, i) => [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1]);
  const CUBE_E = [];
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) { const x = i ^ j; if (x === 1 || x === 2 || x === 4) CUBE_E.push([i, j]); }
  const CUBE = {
    v: CUBE_V,
    f: [[0, 2, 6, 4], [1, 3, 7, 5], [0, 1, 5, 4], [2, 3, 7, 6], [0, 1, 3, 2], [4, 5, 7, 6]],
    e: CUBE_E,
    solidScale: 0.36, baseY: Math.PI / 4,
    pairA: CUBE_V,
    pairB: CUBE_V.map((v) => [v[0] * Math.cos(Math.PI / 4) + v[2] * Math.sin(Math.PI / 4), v[1], -v[0] * Math.sin(Math.PI / 4) + v[2] * Math.cos(Math.PI / 4)]),
    pairScale: 0.36,
  };

  const makeBands = () => [[], [], []];
  const seg = (b, p, q, g, flat) => {
    const z = (p[2] + q[2]) / 2;
    const i = flat ? 2 : z < -0.2 ? 0 : z < 0.2 ? 1 : 2;
    const a = proj(p, g), c = proj(q, g);
    b[i].push([a[0], a[1], c[0], c[1]]);
  };
  const poly = (b, pts, g) => { for (let i = 0; i < pts.length; i++) seg(b, pts[i], pts[(i + 1) % pts.length], g, false); };
  const ring = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * TAU));

  function strokeBands(ctx, bb, lw, bright, glow) {
    const al = [0.24, 0.55, 1];
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const lines = bb[i];
      if (!lines.length) continue;
      const a = Math.min(1, al[i] * bright);
      const trace = () => {
        ctx.beginPath();
        for (let k = 0; k < lines.length; k++) { const l = lines[k]; ctx.moveTo(l[0], l[1]); ctx.lineTo(l[2], l[3]); }
      };
      if (glow) {
        trace(); ctx.strokeStyle = `rgba(200,235,255,${(a * 0.08).toFixed(3)})`; ctx.lineWidth = lw * 4.5; ctx.stroke();
        trace(); ctx.strokeStyle = `rgba(225,245,255,${(a * 0.16).toFixed(3)})`; ctx.lineWidth = lw * 2.2; ctx.stroke();
      }
      trace(); ctx.strokeStyle = `rgba(255,255,255,${a.toFixed(3)})`; ctx.lineWidth = lw; ctx.stroke();
    }
  }
  function halo(ctx, x, y, r0, r1, a) {
    const grad = ctx.createRadialGradient(x, y, Math.max(0.1, r0), x, y, Math.max(1, r1));
    grad.addColorStop(0, `rgba(255,255,255,${a.toFixed(3)})`);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(x, y, r1, 0, TAU); ctx.fill();
  }
  function spark(ctx, p, r, a, glow) {
    if (glow) halo(ctx, p[0], p[1], 0, r * 3.5, a * 0.5);
    ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
    ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); ctx.fill();
  }

  function drawOmega(ctx, g, t, lw, small, glow) {
    const N = small ? 22 : 36, r = 0.5, spin = t * 0.45;
    const globe = makeBands();
    const lats = small ? [0] : [-0.6, 0, 0.6];
    const mers = small ? [0, Math.PI / 2] : [0, Math.PI / 4, Math.PI / 2, (Math.PI * 3) / 4];
    for (const la of lats) poly(globe, ring(N, (th) => view(rotZ(rotY([r * Math.cos(la) * Math.cos(th), r * Math.sin(la), r * Math.cos(la) * Math.sin(th)], spin), 0.38))), g);
    for (const lo of mers) poly(globe, ring(N, (th) => view(rotZ(rotY([r * Math.cos(th) * Math.cos(lo), r * Math.sin(th), r * Math.cos(th) * Math.sin(lo)], spin), 0.38))), g);
    const tilt = 0.5 + 0.2 * Math.sin(2.3 * t) + 0.08 * Math.sin(5.7 * t);
    const roll = 0.28 * Math.sin(1.7 * t + 0.5);
    const prec = t * 1.3 + 0.35 * Math.sin(1.1 * t);
    const rr = 0.86 + 0.035 * Math.sin(6.1 * t);
    const rt = (p) => view(rotY(rotZ(rotX(p, tilt), roll), prec));
    const rb = makeBands();
    poly(rb, ring(N + 10, (th) => rt([rr * Math.cos(th), 0, rr * Math.sin(th)])), g);
    strokeBands(ctx, globe, lw, 0.82, glow);
    strokeBands(ctx, rb, lw * 1.1, 0.88 + 0.12 * Math.sin(23 * t), glow);
    const a = -t * 2.6, sp = rt([rr * Math.cos(a), 0, rr * Math.sin(a)]);
    spark(ctx, proj(sp, g), lw * 1.7, 0.35 + (0.65 * (sp[2] + 1)) / 2, glow);
  }
  function drawPureOmega(ctx, g, t, lw, small, glow) {
    const N = small ? 32 : 52, R0 = 0.5, rr = 0.88;
    const back = makeBands(), front = makeBands(), sparks = [];
    for (let k = -1; k <= 1; k += 2) {
      const rt = (p) => rotZ(rotX(p, 0.3), k * 0.6);
      const pts = ring(N, (th) => rt([rr * Math.cos(th), 0, rr * Math.sin(th)]));
      for (let i = 0; i < N; i++) {
        const p = pts[i], q = pts[(i + 1) % N];
        seg((p[2] + q[2]) / 2 < 0 ? back : front, p, q, g, true);
      }
      const a = k * t * 1.6 + (k < 0 ? Math.PI : 0);
      sparks.push(rt([rr * Math.cos(a), 0, rr * Math.sin(a)]));
    }
    strokeBands(ctx, back, lw * 1.25, 0.45, glow);
    for (const sp of sparks) if (sp[2] < 0) spark(ctx, proj(sp, g), lw * 1.5, 0.5, glow);
    const c = proj([0, 0, 0], g), sr = R0 * g.R * c[3] * (1 + 0.015 * Math.sin(t * 1.4));
    if (glow) halo(ctx, c[0], c[1], sr * 0.85, sr * 2.1, 0.34);
    const sun = ctx.createRadialGradient(c[0] - sr * 0.3, c[1] - sr * 0.35, 0, c[0], c[1], sr);
    sun.addColorStop(0, '#ffffff'); sun.addColorStop(0.55, '#f6faff'); sun.addColorStop(0.85, '#dde8f4'); sun.addColorStop(1, '#b9c9db');
    ctx.fillStyle = sun; ctx.beginPath(); ctx.arc(c[0], c[1], sr, 0, TAU); ctx.fill();
    strokeBands(ctx, front, lw * 1.25, 1, glow);
    for (const sp of sparks) if (sp[2] >= 0) spark(ctx, proj(sp, g), lw * 1.5, 1, glow);
  }
  function drawPair(ctx, g, t, lw, glow, shape) {
    const j = (k) => 0.035 * (Math.sin(13.1 * t + k) + Math.sin(17.3 * t + 2.1 * k)) * 0.5;
    const a1 = t * 0.96 + j(1), a2 = t * 1.08 + j(2), b = makeBands(), s = shape.pairScale;
    for (const [base, axis, a] of [[shape.pairA, AXIS_V, a1], [shape.pairB, AXIS_D, a2]]) {
      const vs = base.map((v) => view(rotAxis([v[0] * s, v[1] * s, v[2] * s], axis, a)));
      for (const e of shape.e) seg(b, vs[e[0]], vs[e[1]], g, false);
    }
    const near = ((1 + Math.cos(a1)) / 2) * ((1 + Math.cos(a2)) / 2);
    strokeBands(ctx, b, lw, 0.72 + 0.28 * near, glow);
  }
  function drawSolid(ctx, g, t, lw, glow, shape) {
    const turn = shape.baseY - 0.38 * t, s = shape.solidScale;
    const vs = shape.v.map((v) => view(rotY([v[0] * s, v[1] * s, v[2] * s], turn)));
    const c = proj([0, 0, 0], g);
    if (glow) halo(ctx, c[0], c[1], 0, g.R * 1.05, 0.22);
    const faces = [];
    for (const idx of shape.f) {
      const P = idx.map((i) => vs[i]), cen = [0, 0, 0];
      for (const p of P) { cen[0] += p[0] / P.length; cen[1] += p[1] / P.length; cen[2] += p[2] / P.length; }
      const e1 = [P[1][0] - P[0][0], P[1][1] - P[0][1], P[1][2] - P[0][2]];
      const e2 = [P[2][0] - P[0][0], P[2][1] - P[0][1], P[2][2] - P[0][2]];
      let n = norm(cross(e1, e2));
      if (dot3(n, cen) < 0) n = [-n[0], -n[1], -n[2]];
      if (dot3(n, [-cen[0], -cen[1], D - cen[2]]) > 0) faces.push({ P, cz: cen[2], n });
    }
    faces.sort((A, B) => A.cz - B.cz);
    ctx.lineJoin = 'round';
    for (const F of faces) {
      const v = 0.52 + 0.48 * Math.max(0, dot3(F.n, LIGHT)), col = Math.round(255 * v);
      ctx.beginPath();
      F.P.forEach((pt, i) => { const q = proj(pt, g); if (i === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]); });
      ctx.closePath();
      ctx.fillStyle = `rgb(${col},${col},${Math.min(255, col + 8)})`; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = lw * 1.05; ctx.stroke();
    }
  }
  function drawCore(ctx, arch, pure, cx, cy, size, t, glow = true) {
    const g = { cx, cy, R: size * 0.4 }, lw = Math.max(0.85, size / 90), small = size < 64;
    if (arch === 'OMEGA') (pure ? drawPureOmega : drawOmega)(ctx, g, t, lw, small, glow);
    else (pure ? drawSolid : drawPair)(ctx, g, t, lw, glow, arch === 'PHI' ? CUBE : TETRA);
  }
  return { drawCore, STILL_T };
})();

/* ============================================================================
 * 2. EXACT SALVAGE RULES (src/features/decryptor-lab/salvageRules.ts)
 * ============================================================================ */
const SALVAGE_KINDS = {
  OMEGA: { dcPerUnit: 1050, chanceBase: 10, qcBase: 1 },
  DELTA: { dcPerUnit: 1100, chanceBase: 12, qcBase: 2 },
  PHI:   { dcPerUnit: 1150, chanceBase: 14, qcBase: 3 },
};
const MAX_SALVAGE_MB = 65536; // 64 GB verification hold threshold
const LOW_CORE_MB = 1024;     // < 1 GB: no deconstruct confirm warning -> eligible for instant Titan Snatch!

function formatBytes(mb) {
  if (mb < 1024) return `${mb} MB`;
  const gb = mb / 1024;
  return Number.isInteger(gb) ? `${gb} GB` : `${gb.toFixed(1)} GB`;
}
function coreLabel(core) { return `${core.pure ? 'PURE ' : ''}${core.arch} CORE`; }

function salvageQuote(core) {
  const k = SALVAGE_KINDS[core.arch] || SALVAGE_KINDS.OMEGA;
  const mb = core.mb;
  const dc = Math.floor((mb * k.dcPerUnit) / 256);
  const held = mb > MAX_SALVAGE_MB;
  if (mb < 1024) return { dc, qc: null, held };
  const b = mb / 1024 - 1;
  const sizeBonus = Math.floor((Math.floor(b / 4) - Math.floor(b / 12) + 1) / 2);
  const chance = Math.min(100, k.chanceBase + sizeBonus + (core.pure ? 1 : 0));
  const std = Math.floor(b / 12) + k.qcBase;
  const amount = core.pure ? Math.max(1, Math.round(std * (100 / 88))) : std;
  const surgeChance = core.pure ? 40 : 0;
  const surgeAmount = core.pure ? Math.round(amount * 1.2) : null;
  return { dc, qc: { chance, amount, surgeChance, surgeAmount }, held };
}

/* ============================================================================
 * 3. WEB AUDIO SYNTH (Doc-Ock actuator snap, eye focus, Titan snatch, glass recoil)
 * ============================================================================ */
const SoundFX = (() => {
  let ctx = null, noiseBuf = null, humOsc = null, humGain = null;

  function ensure() {
    if (!soundOn()) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (!noiseBuf && ctx) {
      const len = Math.floor(ctx.sampleRate * 0.45);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    return ctx;
  }

  function tone(c, type, f0, f1, dur, gainPeak, off = 0) {
    const t = c.currentTime + off;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(22, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gainPeak, t + Math.min(0.005, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + dur + 0.01);
  }

  function noise(c, freq, q, dur, gainPeak, off = 0) {
    const t = c.currentTime + off;
    const s = c.createBufferSource(); s.buffer = noiseBuf;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(freq, t); f.Q.setValueAtTime(q, t);
    const g = c.createGain(); g.gain.setValueAtTime(gainPeak, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(c.destination);
    s.start(t, Math.random() * 0.15, dur + 0.01);
  }

  function updateHum(openness) {
    if (!soundOn() || openness <= 0.02) {
      if (humGain && ctx) humGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
      return;
    }
    const c = ensure(); if (!c) return;
    if (!humOsc) {
      humOsc = c.createOscillator(); humGain = c.createGain();
      const flt = c.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = 250;
      humOsc.type = 'sawtooth'; humOsc.frequency.value = 50; humGain.gain.value = 0.0001;
      humOsc.connect(flt).connect(humGain).connect(c.destination);
      humOsc.start();
    }
    humOsc.frequency.setTargetAtTime(44 + openness * 42, c.currentTime, 0.08);
    humGain.gain.setTargetAtTime(0.005 + openness * 0.028, c.currentTime, 0.08);
  }

  function playRiftOpen() {
    const c = ensure(); if (!c) return;
    noise(c, 850, 1.4, 0.14, 0.08);
    tone(c, 'sine', 150, 270, 0.18, 0.065);
  }
  // 3-claw actuator unlatches open to reveal the red camera eye!
  function playClawEyeOpen() {
    const c = ensure(); if (!c) return;
    noise(c, 3200, 3.2, 0.018, 0.16);
    tone(c, 'triangle', 340, 190, 0.028, 0.12);
    tone(c, 'sine', 1380, 1620, 0.05, 0.055, 0.018);
    tone(c, 'sine', 2080, 2080, 0.07, 0.04, 0.055);
  }
  function playBubbleTouch() {
    const c = ensure(); if (!c) return;
    noise(c, 2800, 3.0, 0.018, 0.11);
    tone(c, 'sine', 1420, 1180, 0.09, 0.07);
  }
  function playSnapOff() {
    const c = ensure(); if (!c) return;
    noise(c, 1900, 2.0, 0.03, 0.14);
    tone(c, 'triangle', 460, 180, 0.07, 0.09);
  }
  function playShieldRecoil() {
    const c = ensure(); if (!c) return;
    noise(c, 4800, 4.0, 0.02, 0.16);
    tone(c, 'sine', 1120, 1680, 0.16, 0.1);
    tone(c, 'sine', 2240, 1920, 0.2, 0.06, 0.012);
  }
  function playSpitOut() {
    const c = ensure(); if (!c) return;
    tone(c, 'sine', 140, 520, 0.18, 0.14);
    noise(c, 1800, 1.6, 0.08, 0.14, 0.02);
    tone(c, 'sine', 960, 1280, 0.12, 0.07, 0.24);
  }
  function playShatterAndConsume() {
    const c = ensure(); if (!c) return;
    for (let i = 0; i < 6; i++) {
      const off = i * 0.018;
      noise(c, 4200 + i * 550, 5.0, 0.026, 0.14, off);
      tone(c, 'sine', 2200 + i * 340, 1600 + i * 210, 0.07, 0.05, off);
    }
    tone(c, 'sine', 240, 68, 0.42, 0.14, 0.08);
  }
  // Colossal Titan Tentacle instant grab for < 1 GB cores!
  function playTitanSnatch() {
    const c = ensure(); if (!c) return;
    // Fast dimensional rush up
    noise(c, 650, 1.1, 0.18, 0.16, 0);
    tone(c, 'sawtooth', 92, 168, 0.16, 0.09, 0);
    // Heavy metallic 3-claw CLAMP + glass crush at impact (~0.18s)
    noise(c, 2600, 2.2, 0.04, 0.28, 0.17);
    tone(c, 'triangle', 190, 58, 0.09, 0.24, 0.17);
    for (let i = 0; i < 5; i++) {
      noise(c, 4400 + i * 480, 4.5, 0.022, 0.13, 0.18 + i * 0.015);
    }
    // Swift vacuum yank down into void (~0.28s)
    tone(c, 'sine', 210, 48, 0.34, 0.16, 0.26);
  }
  function playPayoutChime(hasQc) {
    const c = ensure(); if (!c) return;
    tone(c, 'sine', 659.25, 659.25, 0.18, 0.09);
    tone(c, 'sine', 880, 880, 0.22, 0.09, 0.06);
    tone(c, 'sine', 1318.5, 1318.5, 0.3, 0.08, 0.12);
    if (hasQc) {
      tone(c, 'sine', 1760, 1760, 0.4, 0.08, 0.16);
      tone(c, 'sine', 2349.3, 2349.3, 0.42, 0.06, 0.21);
    }
  }

  return { updateHum, playRiftOpen, playClawEyeOpen, playBubbleTouch, playSnapOff, playShieldRecoil, playSpitOut, playShatterAndConsume, playTitanSnatch, playPayoutChime };
})();

/* ============================================================================
 * 4. LAB INVENTORY STATE & RENDERING
 * ============================================================================ */
const INITIAL_CORES = [
  { id: 'c0', zone: 'board', slot: 0, arch: 'PHI',   pure: true,  mb: 16384 },
  { id: 'c1', zone: 'stash', slot: 0, arch: 'OMEGA', pure: false, mb: 256 },
  { id: 'c2', zone: 'stash', slot: 1, arch: 'DELTA', pure: false, mb: 1024 },
  { id: 'c3', zone: 'stash', slot: 2, arch: 'OMEGA', pure: true,  mb: 4096 },
  { id: 'c4', zone: 'stash', slot: 3, arch: 'PHI',   pure: false, mb: 65536 },
  { id: 'c5', zone: 'stash', slot: 4, arch: 'DELTA', pure: false, mb: 131584 },
];

const lab = {
  dc: 128400, qc: 120,
  board: [null, null, null, null],
  stash: [null, null, null, null, null, null],
  holds: [],
};
const slotEls = new Map();

function initLabCores() {
  lab.board = [null, null, null, null];
  lab.stash = [null, null, null, null, null, null];
  lab.holds = [];
  for (const c of INITIAL_CORES) {
    const copy = { ...c };
    if (copy.zone === 'board') lab.board[copy.slot] = copy;
    else lab.stash[copy.slot] = copy;
  }
  renderLab();
}

function countCores() { return lab.board.filter(Boolean).length + lab.stash.filter(Boolean).length; }

function updateHud(bumpDc = false, bumpQc = false) {
  $('hud-dc').textContent = fmt(lab.dc);
  $('hud-qc').textContent = fmt(lab.qc);
  $('hud-cores').textContent = String(countCores());
  if (bumpDc) { const w = $('hud-dc-wrap'); w.classList.remove('bump'); void w.offsetWidth; w.classList.add('bump'); }
  if (bumpQc) { const w = $('hud-qc-wrap'); w.classList.remove('bump'); void w.offsetWidth; w.classList.add('bump'); }
}

function renderLab() {
  slotEls.clear();
  const boardWrap = $('board-slots');
  boardWrap.innerHTML = '';
  for (let i = 0; i < 4; i++) {
    const slot = document.createElement('div');
    slot.dataset.zone = 'board'; slot.dataset.index = String(i);
    if (i === 3) {
      slot.className = 'core-slot locked-board';
      slot.innerHTML = '<span>LOCKED</span>';
    } else {
      const core = lab.board[i];
      slot.className = `core-slot${core ? ' has-core' : ''}`;
      if (core) populateSlot(slot, core, i);
      slotEls.set(`board-${i}`, slot);
    }
    boardWrap.appendChild(slot);
  }
  $('btn-merge').disabled = lab.board.filter(Boolean).length < 2;

  const stashWrap = $('stash-grid');
  stashWrap.innerHTML = '';
  for (let i = 0; i < 8; i++) {
    const slot = document.createElement('div');
    if (i >= 6) {
      slot.className = `core-slot locked-stash${i === 7 ? ' future' : ''}`;
      slot.innerHTML = i === 6
        ? '<span class="stash-lock-icon">🔒</span><span class="stash-lock-cost">5,000 Ɖ</span>'
        : '<span class="stash-lock-icon">🔒</span><span class="stash-lock-prev">UNLOCK<br>PREVIOUS</span>';
    } else {
      const core = lab.stash[i];
      slot.dataset.zone = 'stash'; slot.dataset.index = String(i);
      slot.className = `core-slot${core ? ' has-core' : ''}`;
      if (core) populateSlot(slot, core, i + 4);
      slotEls.set(`stash-${i}`, slot);
    }
    stashWrap.appendChild(slot);
  }

  $('hold-card').hidden = lab.holds.length === 0;
  $('hold-rows').innerHTML = lab.holds.map((h) => `
    <div class="hold-row">
      <div><strong>${h.label} · ${formatBytes(h.mb)}</strong><span>QUOTE +${fmt(h.dc)} Ɖ</span></div>
      <span class="hold-badge">VERIFYING</span>
    </div>
  `).join('');
  updateHud();
}

function populateSlot(slot, core, phaseIdx) {
  const c = document.createElement('canvas');
  c.width = 92; c.height = 92;
  Core3D.drawCore(c.getContext('2d'), core.arch, core.pure, 46, 46, 86, Core3D.STILL_T + phaseIdx * 0.73, true);
  const lbl = document.createElement('span');
  lbl.className = 'slot-mb'; lbl.textContent = formatBytes(core.mb);
  slot.append(c, lbl);
  if (core.pure) { const dot = document.createElement('i'); dot.className = 'slot-pure-dot'; slot.appendChild(dot); }
  if (core.mb > MAX_SALVAGE_MB) {
    const tag = document.createElement('span'); tag.className = 'slot-hold-tag'; tag.textContent = '>64G'; slot.appendChild(tag);
  }
  slot.addEventListener('pointerdown', (e) => startUserDrag(e, core));
}

function slotCenterInPhone(zone, idx) {
  const el = slotEls.get(`${zone}-${idx}`), pr = $('phone').getBoundingClientRect();
  if (!el) return { x: pr.width * 0.5, y: 240 };
  const sr = el.getBoundingClientRect();
  return { x: sr.left - pr.left + sr.width * 0.5, y: sr.top - pr.top + sr.height * 0.5 };
}
function hudTargetInPhone(isQc) {
  const pr = $('phone').getBoundingClientRect(), el = $(isQc ? 'hud-qc-wrap' : 'hud-dc-wrap');
  if (!el) return { x: pr.width * 0.5, y: 74 };
  const r = el.getBoundingClientRect();
  return { x: r.left - pr.left + r.width * 0.5, y: r.top - pr.top + r.height * 0.5 };
}

/* ============================================================================
 * 5. COSMIC ENTITY SIMULATION — ODD SIZES, FRACTAL BRANCHING & RANDOM EVENTS
 * ============================================================================ */
const BUBBLE_R = 35;

const sim = {
  phase: 'idle',      // idle | drag | tug | abort | consume | titan-snatch | snapback
  activeEvent: 'standard', // standard | titan | fractal | abyssal | swarm
  dragCore: null,
  pointerId: null,
  coreX: 200, coreY: 200,
  dragElapsed: 0,
  anyEyeOpened: false,
  latchedCount: 0,
  vortexOpen: 0,
  vortexSpin: 0,
  bubbleAlpha: 0,
  bubbleCrack: 0,
  // 20s tug-of-war (40% -> 70%, jolt -> 50%, loop 50% -> 70%)
  pullPct: 0.40,
  tugPhase: 'pull',
  recoilT: 0,
  recoilFlash: 0,
  // Titan Snatch state (< 1 GB instant giant arm!)
  titan: null, // { t, targetX, targetY, grabbed, shattered, pts }
  // Abyssal Shadow (0.00001% colossal silhouette deep inside void)
  abyssDrift: 0,
  // Flight / Consume / Demo
  flight: null,
  consumeT: 0,
  consumeStartPull: 0.5,
  demoAnim: null,
  // Visual FX
  ripples: [],
  shards: [],
  payoutOrbs: [],
  voidMotes: [],
};

function makeArm(cfg) {
  const segs = cfg.segs || 16;
  return {
    ...cfg,
    segs,
    pts: Array.from({ length: segs }, () => ({ x: 200, y: 740 })),
    emerge: 0,
    clawOpen: 0,        // 0 = closed pointed tentacle tip; 1 = 3 fingers splayed wide revealing RED CAMERA EYE!
    eyeOpenedOnce: false,
    eyeFocusFlash: 0,
    headAngle: -Math.PI * 0.5,
    grip: 0,
    snapCooldown: 0,
    reGripTimer: 1.8 + Math.random() * 2.4,
    reGripPhase: 0,
    seed: Math.random() * 100,
  };
}

let tentacles = [];

// Build event-specific oddly-sized & fractal-branching tentacle rosters!
function buildRoster(eventType) {
  if (eventType === 'titan') {
    // Low core (< 1 GB): NO small tentacles appear during drag — eerie quiet rift until the Titan strikes on drop!
    return [];
  }
  if (eventType === 'fractal') {
    // FRACTAL HYDRA SPLIT (Image 3!): One colossal central trunk splitting mid-air into 4 smaller arms + 2 tiny sub-branches!
    return [
      makeArm({ id: 'trunk',   role: 'trunk',   layer: 'back',  anchorOffset:  0.00, thick: 30, segs: 14, hasClaw: false, delay: 0.06 }),
      // 4 medium/small 3-claw arms branching directly out of the trunk's splitter hub!
      makeArm({ id: 'br-1',    role: 'grabber', layer: 'front', parentId: 'trunk', parentIdx: 12, anchorOffset: -0.60, thick: 14,   segs: 15, hasClaw: true, gripAngle: -2.62, delay: 0.25, bowSign: -1 }),
      makeArm({ id: 'br-2',    role: 'grabber', layer: 'front', parentId: 'trunk', parentIdx: 12, anchorOffset:  0.58, thick: 12,   segs: 15, hasClaw: true, gripAngle: -0.52, delay: 0.30, bowSign:  1 }),
      makeArm({ id: 'br-3',    role: 'watcher', layer: 'back',  parentId: 'trunk', parentIdx: 11, anchorOffset: -0.35, thick: 9.5,  segs: 14, hasClaw: true, watchSide: -1,      delay: 0.38, bowSign: -1 }),
      makeArm({ id: 'br-4',    role: 'watcher', layer: 'front', parentId: 'trunk', parentIdx: 11, anchorOffset:  0.38, thick: 8.5,  segs: 14, hasClaw: true, watchSide:  1,      delay: 0.44, bowSign:  1 }),
      makeArm({ id: 'br-top',  role: 'grabber', layer: 'back',  parentId: 'trunk', parentIdx: 13, anchorOffset:  0.02, thick: 10.5, segs: 14, hasClaw: true, gripAngle: -1.57, delay: 0.34, bowSign:  0 }),
      // 3rd-order micro-tentacles splitting off the sub-branches!
      makeArm({ id: 'sub-L',   role: 'whip',    layer: 'front', parentId: 'br-1',  parentIdx: 7,  anchorOffset: -0.4,  thick: 4.5,  segs: 12, hasClaw: false, delay: 0.45 }),
      makeArm({ id: 'sub-R',   role: 'whip',    layer: 'front', parentId: 'br-2',  parentIdx: 7,  anchorOffset:  0.4,  thick: 4.0,  segs: 12, hasClaw: false, delay: 0.50 }),
    ];
  }
  if (eventType === 'swarm') {
    // MICRO-TENTACLE SWARM: 7 frantic hair-thin micro-arms + 2 bigger asymmetric 3-claw arms muscling through!
    const swarm = [];
    for (let i = 0; i < 7; i++) {
      const side = (i - 3) / 3.4;
      swarm.push(makeArm({
        id: `micro-${i}`, role: 'swarm', layer: i % 2 === 0 ? 'back' : 'front',
        anchorOffset: side * 0.72, thick: 3.6 + (i % 3) * 1.1, segs: 13,
        hasClaw: i % 3 === 0, gripAngle: -Math.PI + (i + 0.6) * (Math.PI / 7.2), delay: 0.04 + i * 0.05,
      }));
    }
    swarm.push(
      makeArm({ id: 'big-L', role: 'grabber', layer: 'front', anchorOffset: -0.52, thick: 21, segs: 16, hasClaw: true, gripAngle: -2.55, delay: 0.35 }),
      makeArm({ id: 'eye-R', role: 'watcher', layer: 'front', anchorOffset:  0.56, thick: 12, segs: 15, hasClaw: true, watchSide: 1, delay: 0.38 }),
    );
    return swarm;
  }

  // STANDARD & ABYSSAL SHADOW: dramatically oddly-sized asymmetric arms (from huge 25px trunk down to 4px hair tendrils!)
  // Includes a small sub-branch sprouting off the big left trunk for subtle fractal lore continuity!
  return [
    // Hair-thin plain whip tendrils emerge FIRST to sniff!
    makeArm({ id: 'whip-L',  role: 'whip',    layer: 'back',  anchorOffset: -0.26, thick: 4.4,  segs: 14, hasClaw: false, delay: 0.03 }),
    makeArm({ id: 'whip-R',  role: 'whip',    layer: 'back',  anchorOffset:  0.22, thick: 3.6,  segs: 14, hasClaw: false, delay: 0.06 }),
    // Small & medium 3-claw camera watchers: rise CLOSED like normal tentacles, then SPLAY 3 FINGERS OPEN to reveal RED EYE!
    makeArm({ id: 'watch-R', role: 'watcher', layer: 'front', anchorOffset:  0.56, thick: 13.0, segs: 15, hasClaw: true, watchSide:  1, delay: 0.32 }),
    makeArm({ id: 'watch-L', role: 'watcher', layer: 'back',  anchorOffset: -0.58, thick: 8.2,  segs: 14, hasClaw: true, watchSide: -1, delay: 0.62, secondary: true }),
    // Oddly different grabbers: ONE massive 25px heavy trunk on the left, ONE medium 14px arm on the right, ONE 18px back-crown arm, ONE tiny 7.5px sub-claw branching off the heavy trunk!
    makeArm({ id: 'heavy-L', role: 'grabber', layer: 'front', anchorOffset: -0.46, thick: 25.0, segs: 17, hasClaw: true, gripAngle: -2.62, delay: 0.22 }),
    makeArm({ id: 'sub-br',  role: 'whip',    layer: 'front', parentId: 'heavy-L', parentIdx: 7, anchorOffset: -0.3, thick: 6.2, segs: 12, hasClaw: true, gripAngle: -2.05, delay: 0.45 }),
    makeArm({ id: 'med-R',   role: 'grabber', layer: 'front', anchorOffset:  0.44, thick: 14.5, segs: 16, hasClaw: true, gripAngle: -0.52, delay: 0.28 }),
    makeArm({ id: 'crown-M', role: 'grabber', layer: 'back',  anchorOffset:  0.04, thick: 17.5, segs: 15, hasClaw: true, gripAngle: -1.57, delay: 0.30 }),
  ];
}

function chooseEventForCore(core) {
  const mode = $('event-mode').value;
  if (mode === 'titan') return core.mb < LOW_CORE_MB ? 'titan' : 'standard';
  if (mode !== 'auto') return mode;
  // Auto / Random mode:
  // Cores < 1 GB (no deconstruct warning) trigger the quiet rift -> colossal instant Titan Snatch!
  if (core.mb < LOW_CORE_MB) return 'titan';
  // Cores >= 1 GB roll among the living cosmic events!
  const r = Math.random();
  if (r < 0.44) return 'standard';
  if (r < 0.66) return 'fractal';
  if (r < 0.85) return 'abyssal';
  return 'swarm';
}

let canvas, ctx, phoneW = 402, phoneH = 820, dpr = 1;

function resizeCanvas() {
  const pr = $('phone').getBoundingClientRect();
  phoneW = Math.max(1, Math.round(pr.width));
  phoneH = Math.max(1, Math.round(pr.height));
  dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(phoneW * dpr);
  canvas.height = Math.round(phoneH * dpr);
}

function vortexGeo() {
  const open = sim.vortexOpen;
  const cx = phoneW * 0.5;
  const footerTop = phoneH - 64;
  const rx = lerp(24, 150, Math.pow(open, 0.85));
  const ry = lerp(6, 56, Math.pow(open, 1.05));
  const cy = footerTop - lerp(20, 68, open);
  return { cx, cy, rx, ry, footerTop };
}

function setEntityStatus(label, beat) {
  $('entity-state').textContent = label;
  document.querySelectorAll('#beat-list li').forEach((li) => {
    li.classList.toggle('active', li.dataset.beat === beat);
  });
}

/* ==================== DRAG, DROP, TITAN SNATCH & MODAL ACTIONS ==================== */
function startUserDrag(e, core) {
  if (sim.phase !== 'idle' || e.button !== 0) return;
  e.preventDefault();
  beginDrag(core, e.pointerId);
  const p = phonePoint(e);
  sim.coreX = p.x; sim.coreY = p.y;
}

function beginDrag(core, pointerId = null) {
  sim.demoAnim = null;
  sim.titan = null;
  sim.phase = 'drag';
  sim.dragCore = core;
  sim.pointerId = pointerId;
  sim.dragElapsed = 0;
  sim.anyEyeOpened = false;
  sim.latchedCount = 0;
  sim.bubbleAlpha = 0.05;
  sim.bubbleCrack = 0;
  sim.abyssDrift = Math.random() * 10;

  sim.activeEvent = chooseEventForCore(core);
  tentacles = buildRoster(sim.activeEvent);

  const c = slotCenterInPhone(core.zone, core.slot);
  sim.coreX = c.x; sim.coreY = c.y;

  const vg = vortexGeo();
  for (const tn of tentacles) {
    const ax = vg.cx + tn.anchorOffset * 48;
    for (const pt of tn.pts) { pt.x = ax; pt.y = vg.cy + 4; }
  }

  const srcEl = slotEls.get(`${core.zone}-${core.slot}`);
  if (srcEl) srcEl.classList.add('dragging-source');
  SoundFX.playRiftOpen();

  if (sim.activeEvent === 'titan') {
    setEntityStatus('QUIET RIFT (<1GB · DROP NEAR)', 'titan');
  } else {
    setEntityStatus(eventTag() + 'SNIFFING', 'sniff');
  }
}

function eventTag() {
  if (sim.activeEvent === 'fractal') return 'FRACTAL · ';
  if (sim.activeEvent === 'abyssal') return 'ABYSSAL · ';
  if (sim.activeEvent === 'swarm') return 'SWARM · ';
  return '';
}

function phonePoint(e) {
  const pr = $('phone').getBoundingClientRect();
  return { x: clamp(e.clientX - pr.left, 34, pr.width - 34), y: clamp(e.clientY - pr.top, 64, pr.height - 84) };
}

function findDropSlot(x, y) {
  const pr = $('phone').getBoundingClientRect();
  for (const [key, el] of slotEls.entries()) {
    const r = el.getBoundingClientRect();
    const lx = r.left - pr.left, ly = r.top - pr.top;
    if (x >= lx && x <= lx + r.width && y >= ly && y <= ly + r.height) {
      const [zone, idxStr] = key.split('-');
      return { zone, index: Number(idxStr), el };
    }
  }
  return null;
}

window.addEventListener('pointermove', (e) => {
  if (sim.phase !== 'drag' || sim.pointerId !== e.pointerId) return;
  const p = phonePoint(e);
  sim.coreX = p.x; sim.coreY = p.y;
  slotEls.forEach((el) => el.classList.remove('drop-target'));
  if (sim.latchedCount === 0) {
    const hit = findDropSlot(p.x, p.y);
    if (hit && !(hit.zone === sim.dragCore.zone && hit.index === sim.dragCore.slot)) {
      const occupied = hit.zone === 'board' ? lab.board[hit.index] : lab.stash[hit.index];
      if (!occupied) hit.el.classList.add('drop-target');
    }
  }
});

function releaseDrag() {
  if (sim.phase !== 'drag' || !sim.dragCore) return;
  sim.pointerId = null;
  slotEls.forEach((el) => el.classList.remove('drop-target'));
  const vg = vortexGeo();
  const d = dist(sim.coreX, sim.coreY, vg.cx, vg.cy);

  // LOW CORE (< 1 GB) with NO deconstruct warning dropped near vortex -> INSTANT COLOSSAL TITAN SNATCH!
  if (sim.dragCore.mb < LOW_CORE_MB && (sim.activeEvent === 'titan' || sim.latchedCount > 0) && (d < 235 || sim.coreY > vg.footerTop - 220)) {
    triggerTitanSnatch();
    return;
  }

  // Standard / >= 1 GB core dropped while tentacles are holding -> open DECONSTRUCT CORE? modal + 20s tug loop!
  if (sim.latchedCount > 0) {
    enterTugConfirm();
    return;
  }

  // Otherwise move to empty slot or snap back home
  const hit = findDropSlot(sim.coreX, sim.coreY);
  let destZone = sim.dragCore.zone, destSlot = sim.dragCore.slot;
  if (hit) {
    const occupied = hit.zone === 'board' ? lab.board[hit.index] : lab.stash[hit.index];
    if (!occupied) { destZone = hit.zone; destSlot = hit.index; }
  }
  const target = slotCenterInPhone(destZone, destSlot);
  sim.phase = 'snapback';
  sim.flight = {
    fromX: sim.coreX, fromY: sim.coreY, toX: target.x, toY: target.y,
    ctrlX: (sim.coreX + target.x) * 0.5, ctrlY: Math.min(sim.coreY, target.y) - 24,
    t: 0, dur: reduced() ? 0.01 : 0.24, kind: 'snap', destZone, destSlot,
  };
  setEntityStatus('RETRACTING', 'idle');
}

window.addEventListener('pointerup', (e) => { if (sim.pointerId === e.pointerId) releaseDrag(); });
window.addEventListener('pointercancel', (e) => { if (sim.pointerId === e.pointerId) releaseDrag(); });

// ONE COLOSSAL TITAN TENTACLE (bigger than the core!) lunges out, snatches <1GB core instantly, and vanishes!
function triggerTitanSnatch() {
  const vg = vortexGeo();
  sim.phase = 'titan-snatch';
  tentacles = [];
  sim.titan = {
    t: 0,
    dur: reduced() ? 0.08 : 0.78,
    targetX: clamp(sim.coreX, 75, phoneW - 75),
    targetY: clamp(sim.coreY, vg.footerTop - 265, vg.footerTop - 95),
    startX: sim.coreX,
    startY: sim.coreY,
    grabbed: false,
    pts: Array.from({ length: 16 }, () => ({ x: vg.cx, y: vg.cy + 14 })),
    clawOpen: 0.1,
    headAngle: -Math.PI * 0.5,
  };
  SoundFX.playTitanSnatch();
  setEntityStatus('TITAN SNATCH!!', 'titan');
}

function enterTugConfirm() {
  sim.phase = 'tug';
  sim.pullPct = 0.40;
  sim.tugPhase = 'pull';
  sim.recoilT = 0;
  sim.recoilFlash = 0;
  for (const tn of tentacles) {
    if (tn.role === 'grabber' || tn.role === 'swarm') { tn.grip = 1; tn.emerge = 1; tn.snapCooldown = 0; }
    if (tn.role === 'watcher' || tn.role === 'trunk') { tn.emerge = 1; }
  }
  setEntityStatus(eventTag() + 'PULLING (40%→70%)', 'tug');
  openDeconstructModal(sim.dragCore);
}

function openDeconstructModal(core) {
  const q = salvageQuote(core);
  const mc = $('modal-core-canvas'), mctx = mc.getContext('2d');
  mctx.clearRect(0, 0, mc.width, mc.height);
  Core3D.drawCore(mctx, core.arch, core.pure, 28, 28, 52, Core3D.STILL_T, true);

  $('dc-core-name').textContent = coreLabel(core);
  $('dc-core-size').textContent = formatBytes(core.mb);
  $('dc-pull-meter').textContent = '40% IN';

  let rowsHtml = `<div><span>Salvage:</span><strong class="val-dc">+${fmt(q.dc)} Ɖ</strong></div>`;
  if (q.qc) {
    rowsHtml += `<div><span>Bonus chance:</span><strong class="val-qc">${q.qc.chance}% · +${q.qc.amount} ⟠</strong></div>`;
    if (q.qc.surgeAmount != null && q.qc.surgeChance > 0) {
      rowsHtml += `<div><span>Pure surge:</span><strong class="val-surge">${q.qc.surgeChance}% · +${q.qc.surgeAmount} ⟠</strong></div>`;
    }
  }
  $('dc-stat-rows').innerHTML = rowsHtml;

  const holdEl = $('dc-hold-note');
  if (q.held) {
    holdEl.hidden = false;
    holdEl.textContent = 'Over 64 GB — held for admin verification before payout.';
    $('dc-warning-copy').innerHTML = 'This data core leaves your stash for <strong>verification</strong>. Its salvage is credited once cleared. Proceed?';
  } else {
    holdEl.hidden = true;
    $('dc-warning-copy').innerHTML = 'This data core will be <strong>destroyed</strong> for its salvage. It cannot be recovered. Proceed with extraction?';
  }

  const wrap = $('deconstruct-modal-wrap');
  wrap.classList.add('open');
  wrap.setAttribute('aria-hidden', 'false');
  $('lab-screen').inert = true;
}

function closeDeconstructModal() {
  const wrap = $('deconstruct-modal-wrap');
  if (wrap.contains(document.activeElement)) document.activeElement.blur();
  wrap.classList.remove('open');
  wrap.setAttribute('aria-hidden', 'true');
  $('lab-screen').inert = false;
}

function abortDeconstruct() {
  if (sim.phase !== 'tug' || !sim.dragCore) return;
  closeDeconstructModal();
  for (const tn of tentacles) { tn.grip = 0; tn.snapCooldown = 0.7; }
  const home = slotCenterInPhone(sim.dragCore.zone, sim.dragCore.slot);
  const vg = vortexGeo();
  sim.phase = 'abort';
  sim.flight = {
    fromX: sim.coreX, fromY: sim.coreY, toX: home.x, toY: home.y,
    ctrlX: lerp(sim.coreX, home.x, 0.45) + (home.x < vg.cx ? -38 : 38),
    ctrlY: Math.min(sim.coreY, home.y) - 90,
    t: 0, dur: reduced() ? 0.01 : 0.48, kind: 'spit',
    destZone: sim.dragCore.zone, destSlot: sim.dragCore.slot,
  };
  sim.ripples.push({ x: sim.coreX, y: sim.coreY, r0: 14, r1: 72, life: 0, maxLife: 0.36, color: '#facc15', width: 2.5 });
  SoundFX.playSpitOut();
  setEntityStatus('SPITTING BACK', 'resolve');
}

function spawnGlassShatter(cx, cy, count = 18) {
  if (reduced()) return;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.28;
    const spd = 80 + Math.random() * 165;
    sim.shards.push({
      x: cx + Math.cos(a) * BUBBLE_R * 0.8, y: cy + Math.sin(a) * BUBBLE_R * 0.8,
      vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 35,
      rot: a, vrot: (Math.random() - 0.5) * 11, size: 5 + Math.random() * 6.5,
      life: 0, maxLife: 0.42 + Math.random() * 0.22,
    });
  }
  sim.ripples.push({ x: cx, y: cy, r0: BUBBLE_R * 0.75, r1: BUBBLE_R * 2.2, life: 0, maxLife: 0.34, color: '#e0f2fe', width: 2.4 });
}

function confirmDeconstruct() {
  if (sim.phase !== 'tug' || !sim.dragCore) return;
  closeDeconstructModal();
  sim.phase = 'consume';
  sim.consumeT = 0;
  sim.consumeStartPull = sim.pullPct;
  sim.bubbleCrack = 0.01;
  spawnGlassShatter(sim.coreX, sim.coreY, 18);
  SoundFX.playShatterAndConsume();
  setEntityStatus('CONSUMING CORE', 'resolve');
}

function completeConsumption(wasTitan = false) {
  const core = sim.dragCore;
  if (!core) return;
  const q = salvageQuote(core);

  if (core.zone === 'board') lab.board[core.slot] = null;
  else lab.stash[core.slot] = null;

  const vg = vortexGeo();
  if (q.held) {
    lab.holds.unshift({ label: coreLabel(core).replace(' CORE', ''), mb: core.mb, dc: q.dc });
    renderLab();
    showToast(`<span class="t-hold">◷ QUEUED FOR VERIFICATION · ${formatBytes(core.mb)}</span>`);
    sim.ripples.push({ x: vg.cx, y: vg.cy, r0: 18, r1: 120, life: 0, maxLife: 0.45, color: '#f59e0b', width: 2.5 });
  } else {
    const rollMode = $('qc-roll-mode').value;
    let qcPaid = 0, surged = false;
    if (q.qc) {
      const hitQc = rollMode === 'force-qc' || rollMode === 'force-surge' || (Math.random() * 100 < q.qc.chance);
      if (hitQc) {
        if (q.qc.surgeAmount != null && (rollMode === 'force-surge' || Math.random() * 100 < q.qc.surgeChance)) {
          qcPaid = q.qc.surgeAmount; surged = true;
        } else {
          qcPaid = q.qc.amount;
        }
      }
    }

    renderLab();
    const dcTarget = hudTargetInPhone(false), qcTarget = hudTargetInPhone(true);
    const dcCount = reduced() ? 0 : (wasTitan ? 16 : 14);
    for (let i = 0; i < dcCount; i++) {
      sim.payoutOrbs.push({
        x0: vg.cx + (Math.random() - 0.5) * 44, y0: vg.cy - 6,
        ctrlX: vg.cx + (Math.random() - 0.5) * 190, ctrlY: lerp(vg.cy, dcTarget.y, 0.45) + (Math.random() - 0.5) * 60,
        x1: dcTarget.x, y1: dcTarget.y, t: -i * 0.022, dur: 0.54 + Math.random() * 0.16,
        color: '#facc15', size: 4.2,
      });
    }
    if (qcPaid > 0 && !reduced()) {
      for (let i = 0; i < (surged ? 12 : 8); i++) {
        sim.payoutOrbs.push({
          x0: vg.cx + (Math.random() - 0.5) * 38, y0: vg.cy - 8,
          ctrlX: vg.cx + (Math.random() - 0.5) * 200, ctrlY: lerp(vg.cy, qcTarget.y, 0.42) + (Math.random() - 0.5) * 60,
          x1: qcTarget.x, y1: qcTarget.y, t: -0.08 - i * 0.03, dur: 0.6 + Math.random() * 0.16,
          color: '#c084fc', size: 5.0,
        });
      }
    }
    sim.ripples.push({ x: vg.cx, y: vg.cy, r0: 14, r1: wasTitan ? 165 : 145, life: 0, maxLife: 0.5, color: qcPaid ? '#c084fc' : '#facc15', width: 3 });
    SoundFX.playPayoutChime(qcPaid > 0);

    setTimeout(() => {
      lab.dc += q.dc; lab.qc += qcPaid;
      updateHud(true, qcPaid > 0);
    }, reduced() ? 0 : 540);

    showToast(`${wasTitan ? '<span class="t-qc">TITAN SNATCH · </span>' : ''}<span class="t-dc">+${fmt(q.dc)} Ɖ</span>${qcPaid ? `<span class="t-qc">+${qcPaid} ⟠${surged ? ' SURGE!' : ''}</span>` : ''}`);
  }

  sim.dragCore = null;
  sim.titan = null;
  sim.phase = 'idle';
  sim.bubbleAlpha = 0;
  for (const tn of tentacles) tn.grip = 0;
  setEntityStatus('DORMANT', 'idle');
}

let toastTimer = null;
function showToast(html) {
  const el = $('payout-toast');
  el.innerHTML = html; el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2700);
}

/* ============================================================================
 * 6. PHYSICS UPDATE (Vortex, Odd-Sized & Fractal Arms, 3-Claw Eye Reveal, Titan Snatch)
 * ============================================================================ */
function tugPosition(pct, vg) {
  const y40 = vg.cy - vg.ry * 1.18;
  const y100 = vg.cy + vg.ry * 0.62;
  return { x: vg.cx, y: lerp(y40, y100, clamp((pct - 0.40) / 0.60, 0, 1)) };
}

function updateSimulation(dt, nowSec) {
  const vg = vortexGeo();

  if (sim.demoAnim && sim.phase === 'drag') {
    const d = sim.demoAnim;
    d.t += dt;
    const p = clamp(d.t / d.dur, 0, 1), e = 1 - Math.pow(1 - p, 3);
    sim.coreX = lerp(d.fromX, d.toX, e);
    sim.coreY = lerp(d.fromY, d.toY, e);
    if (p >= 1) { const done = d.onDone; sim.demoAnim = null; if (done) done(); }
  }

  // 1. Vortex openness
  let targetOpen = 0, coreDist = 999;
  if (sim.phase === 'drag' && sim.dragCore) {
    sim.dragElapsed += dt;
    coreDist = dist(sim.coreX, sim.coreY, vg.cx, vg.cy);
    if (sim.activeEvent === 'titan') {
      // Quiet eerie small-to-medium gold rift for < 1 GB core (lulls player before the giant Titan strike!)
      const prox = clamp((300 - coreDist) / 210, 0, 1);
      targetOpen = 0.22 + prox * 0.34;
    } else {
      const prox = clamp((340 - coreDist) / 225, 0, 1);
      const hungerBoost = sim.dragCore.pure || sim.dragCore.mb >= 16384 ? 0.08 : 0;
      targetOpen = clamp(0.24 + prox * 0.76 + hungerBoost * prox, 0.24, 1);
    }
    sim.bubbleAlpha = lerp(sim.bubbleAlpha, 1, 1 - Math.exp(-dt * 14));
  } else if (sim.phase === 'tug') {
    targetOpen = 0.94 + Math.sin(nowSec * 3.2) * 0.04;
    sim.bubbleAlpha = 1;
  } else if (sim.phase === 'consume') {
    targetOpen = sim.consumeT < 0.72 ? 1.05 : lerp(1.05, 0, (sim.consumeT - 0.72) / 0.28);
  } else if (sim.phase === 'titan-snatch' && sim.titan) {
    const u = sim.titan.t / sim.titan.dur;
    targetOpen = u < 0.72 ? 1.12 : lerp(1.12, 0, (u - 0.72) / 0.28);
  } else {
    targetOpen = 0;
  }

  sim.vortexOpen = reduced() ? targetOpen : lerp(sim.vortexOpen, targetOpen, 1 - Math.exp(-dt * (sim.phase === 'titan-snatch' ? 18 : 6.5)));
  sim.vortexSpin += dt * (1.2 + sim.vortexOpen * 3.6);
  sim.abyssDrift += dt * 0.45;
  SoundFX.updateHum(sim.vortexOpen);

  if (sim.vortexOpen > 0.22 && !reduced() && Math.random() < sim.vortexOpen * 0.55) {
    sim.voidMotes.push({
      a: Math.random() * Math.PI * 2, r: 1.15 + Math.random() * 0.5,
      va: 1.8 + Math.random() * 1.4, vr: 0.7 + Math.random() * 0.5,
      color: Math.random() > 0.35 ? '#c084fc' : (Math.random() > 0.4 ? '#facc15' : '#38bdf8'),
      size: 1.3 + Math.random() * 1.8,
    });
  }
  for (let i = sim.voidMotes.length - 1; i >= 0; i--) {
    const m = sim.voidMotes[i]; m.a += m.va * dt; m.r -= m.vr * dt;
    if (m.r <= 0.08) sim.voidMotes.splice(i, 1);
  }

  // 2. TITAN SNATCH ANIMATION (< 1 GB core: one giant arm > core blasts up, grabs instantly, vanishes!)
  if (sim.phase === 'titan-snatch' && sim.titan) {
    const ti = sim.titan;
    ti.t += dt;
    const u = clamp(ti.t / ti.dur, 0, 1);
    const rootX = vg.cx, rootY = vg.cy + vg.ry * 0.72;

    let tipX, tipY;
    if (u < 0.26) {
      // Lightning lunge straight up at the core with 3 giant jaws snapping WIDE open!
      const p = clamp(u / 0.26, 0, 1);
      const e = 1 - Math.pow(1 - p, 3);
      tipX = lerp(rootX, ti.targetX, e);
      tipY = lerp(rootY - 12, ti.targetY + 26, e);
      ti.clawOpen = lerp(0.15, 1.0, e);
      ti.headAngle = Math.atan2(ti.targetY - rootY, ti.targetX - rootX);
    } else if (u < 0.42) {
      // VIOLENT CLAMP onto the core + shatter the glass bubble + phone micro-shake!
      if (!ti.grabbed) {
        ti.grabbed = true;
        sim.bubbleCrack = 1;
        sim.bubbleAlpha = 0;
        spawnGlassShatter(ti.targetX, ti.targetY, 24);
        sim.ripples.push({ x: ti.targetX, y: ti.targetY, r0: 16, r1: 115, life: 0, maxLife: 0.35, color: '#ff2244', width: 3 });
        if (!reduced()) {
          $('phone').classList.add('shake');
          setTimeout(() => $('phone').classList.remove('shake'), 360);
        }
      }
      const p = (u - 0.26) / 0.16;
      tipX = ti.targetX + Math.sin(p * 28) * 3;
      tipY = ti.targetY + 18 + Math.cos(p * 24) * 2;
      ti.clawOpen = lerp(1.0, 0.22, p);
      sim.coreX = tipX; sim.coreY = tipY - 18;
    } else {
      // Savage yank straight back down into the void & vanish!
      const p = clamp((u - 0.42) / 0.58, 0, 1);
      const easeIn = p * p * (2.4 - 1.4 * p);
      tipX = lerp(ti.targetX, rootX, easeIn);
      tipY = lerp(ti.targetY + 18, rootY + 54, easeIn);
      ti.clawOpen = 0.2;
      sim.coreX = tipX; sim.coreY = tipY - 14;
    }

    // Build curved colossal spine from deep inside rift -> tip (so 4-5 thick ribbed vertebrae roar up behind the jaw!)
    const midX = lerp(rootX, tipX, 0.45) + (ti.targetX < vg.cx ? -22 : 22);
    const midY = lerp(rootY, tipY, 0.52);
    for (let i = 0; i < ti.pts.length; i++) {
      const f = i / (ti.pts.length - 1), v = 1 - f;
      ti.pts[i].x = v * v * rootX + 2 * v * f * midX + f * f * tipX;
      ti.pts[i].y = v * v * rootY + 2 * v * f * midY + f * f * tipY;
    }

    if (u >= 1) completeConsumption(true);
    updateEffectsOnly(dt);
    return;
  }

  // 3. 20s Tug-of-War Loop (40% -> 70%, jump to 50%, loop 50% -> 70%)
  if (sim.phase === 'tug' && sim.dragCore) {
    const speedMult = $('fast-tug').checked ? 4 : 1;
    const baseRate = (0.30 / 20.0) * speedMult;
    if (sim.tugPhase === 'pull') {
      const pulse = 0.72 + 0.56 * Math.pow(0.5 + 0.5 * Math.sin(nowSec * 2.6), 2);
      sim.pullPct += baseRate * pulse * dt;
      if (sim.pullPct >= 0.70) {
        sim.pullPct = 0.70; sim.tugPhase = 'recoil'; sim.recoilT = 0; sim.recoilFlash = 1;
        sim.ripples.push({ x: sim.coreX, y: sim.coreY, r0: BUBBLE_R * 0.7, r1: BUBBLE_R * 2.35, life: 0, maxLife: 0.42, color: '#e0f2fe', width: 2.6 });
        sim.ripples.push({ x: sim.coreX, y: sim.coreY, r0: BUBBLE_R * 0.5, r1: BUBBLE_R * 1.7, life: 0, maxLife: 0.32, color: '#38bdf8', width: 1.6 });
        SoundFX.playShieldRecoil();
      }
    } else {
      sim.recoilT += dt / 0.28;
      sim.pullPct = lerp(0.70, 0.50, 1 - Math.pow(1 - clamp(sim.recoilT, 0, 1), 3));
      if (sim.recoilT >= 1) { sim.pullPct = 0.50; sim.tugPhase = 'pull'; }
    }
    sim.recoilFlash = Math.max(0, sim.recoilFlash - dt * 2.8);
    const tp = tugPosition(sim.pullPct, vg);
    const strain = clamp((sim.pullPct - 0.45) / 0.25, 0, 1);
    const jitter = reduced() ? 0 : (1.2 + strain * 2.4);
    sim.coreX = tp.x + Math.sin(nowSec * 31) * jitter;
    sim.coreY = tp.y + Math.cos(nowSec * 27) * jitter * 0.65;

    const pctInt = Math.round(sim.pullPct * 100);
    const meter = $('dc-pull-meter');
    meter.textContent = sim.tugPhase === 'recoil' ? '50% RESIST!' : `${pctInt}% IN`;
    meter.classList.toggle('recoil', sim.recoilFlash > 0.15);
    setEntityStatus(eventTag() + (sim.tugPhase === 'recoil' ? 'SHIELD JOLT (70→50%)' : `PULLING (${pctInt}%)`), 'tug');
  }

  // 4. Consume sequence
  if (sim.phase === 'consume' && sim.dragCore) {
    sim.consumeT += dt / (reduced() ? 0.05 : 0.92);
    sim.bubbleCrack = clamp(sim.consumeT * 3.5, 0, 1);
    sim.bubbleAlpha = clamp(1 - sim.consumeT * 3.2, 0, 1);
    const p = clamp((sim.consumeT - 0.14) / 0.68, 0, 1);
    sim.pullPct = lerp(sim.consumeStartPull, 1.18, p * p * p);
    const tp = tugPosition(sim.pullPct, vg);
    sim.coreX = tp.x; sim.coreY = tp.y;
    if (sim.consumeT >= 1) completeConsumption(false);
  }

  // 5. Abort spit-out / Snapback flight
  if ((sim.phase === 'abort' || sim.phase === 'snapback') && sim.flight) {
    const f = sim.flight;
    f.t += dt / f.dur;
    const u = clamp(f.t, 0, 1), e = 1 - Math.pow(1 - u, 3), v = 1 - e;
    sim.coreX = v * v * f.fromX + 2 * v * e * f.ctrlX + e * e * f.toX;
    sim.coreY = v * v * f.fromY + 2 * v * e * f.ctrlY + e * e * f.toY;
    sim.bubbleAlpha = clamp(1 - Math.max(0, (u - 0.55) / 0.45), 0, 1);
    if (u >= 1) {
      const core = sim.dragCore;
      if (core && (f.destZone !== core.zone || f.destSlot !== core.slot)) {
        if (core.zone === 'board') lab.board[core.slot] = null; else lab.stash[core.slot] = null;
        core.zone = f.destZone; core.slot = f.destSlot;
        if (core.zone === 'board') lab.board[core.slot] = core; else lab.stash[core.slot] = core;
      }
      sim.flight = null; sim.dragCore = null; sim.phase = 'idle'; sim.bubbleAlpha = 0;
      renderLab();
      const landedEl = core ? slotEls.get(`${core.zone}-${core.slot}`) : null;
      if (landedEl && f.kind === 'spit') {
        landedEl.classList.add('spit-landed');
        setTimeout(() => landedEl.classList.remove('spit-landed'), 450);
      }
      setEntityStatus('DORMANT', 'idle');
    }
  }

  // 6. Update Odd-Sized & Fractal-Branching Tentacles
  const byId = new Map(tentacles.map((t) => [t.id, t]));
  let latched = 0;
  const activeCore = sim.dragCore && ['drag', 'tug', 'consume'].includes(sim.phase);

  for (const tn of tentacles) {
    if (tn.snapCooldown > 0) tn.snapCooldown = Math.max(0, tn.snapCooldown - dt);

    // Anchor: either inside the dark void OR branching directly out of a parent fractal trunk!
    let anchorX, anchorY;
    const parent = tn.parentId ? byId.get(tn.parentId) : null;
    if (parent && parent.pts[tn.parentIdx]) {
      anchorX = parent.pts[tn.parentIdx].x;
      anchorY = parent.pts[tn.parentIdx].y;
    } else {
      anchorX = vg.cx + tn.anchorOffset * vg.rx * 0.84;
      anchorY = vg.cy + vg.ry * (tn.layer === 'front' ? 0.12 : -0.06);
    }

    // Determine emergence, 3-claw opening (closed tip -> open camera eye!), and grip
    let wantEmerge = 0, wantClawOpen = 0;

    if (sim.phase === 'drag' && activeCore) {
      const elapsed = Math.max(0, sim.dragElapsed - (tn.delay || 0));
      if (tn.role === 'trunk') {
        wantEmerge = clamp(elapsed / 0.35, 0.1, 1);
      } else if (tn.role === 'whip') {
        wantEmerge = clamp(elapsed / 0.32, 0.15, 1);
        // Sub-branch with tiny claw stays closed until close
        wantClawOpen = tn.hasClaw && coreDist < 215 ? 0.7 : 0;
      } else if (tn.role === 'watcher') {
        const proxOk = !tn.secondary || coreDist < 265;
        if (elapsed > 0 && proxOk) {
          wantEmerge = clamp(elapsed / 0.42, 0, 1);
          // First ~0.35s: rises CLOSED like a sleek pointed tentacle; THEN 3 fingers SPLAY OPEN revealing RED CAMERA EYE!
          if (elapsed > 0.34) {
            wantClawOpen = 0.84;
            if (!tn.eyeOpenedOnce) {
              tn.eyeOpenedOnce = true;
              tn.eyeFocusFlash = 1;
              if (!sim.anyEyeOpened) {
                sim.anyEyeOpened = true;
                SoundFX.playClawEyeOpen();
              }
            }
          }
        }
      } else if (tn.role === 'grabber' || tn.role === 'swarm') {
        const prox = tn.role === 'swarm' ? clamp((340 - coreDist) / 110, 0.35, 1) : clamp((305 - coreDist) / 135, 0, 1);
        wantEmerge = elapsed > 0 ? prox * clamp(elapsed / 0.3, 0, 1) : 0;
        // Latch onto the glass bubble!
        if (tn.snapCooldown <= 0) {
          const latchR = tn.role === 'swarm' ? 215 : 192;
          if (tn.grip < 0.5 && coreDist <= latchR && wantEmerge > 0.45) {
            tn.grip = 1;
            if (tn.role === 'grabber' || Math.random() < 0.4) SoundFX.playBubbleTouch();
            const gx = sim.coreX + Math.cos(tn.gripAngle) * BUBBLE_R;
            const gy = sim.coreY + Math.sin(tn.gripAngle) * BUBBLE_R;
            sim.ripples.push({ x: gx, y: gy, r0: 4, r1: 26, life: 0, maxLife: 0.28, color: '#c084fc', width: 1.5 });
          } else if (tn.grip >= 0.5 && coreDist > 250) {
            tn.grip = 0; tn.snapCooldown = 0.45;
            if (tn.role === 'grabber') SoundFX.playSnapOff();
          }
        }
        // Closed while creeping up; splays 3 fingers WIDE while reaching/lunging; clamps snugly on grip!
        wantClawOpen = tn.grip >= 0.5 ? 0.52 : (wantEmerge > 0.35 ? 0.96 : 0.0);
      }
    } else if (sim.phase === 'tug') {
      wantEmerge = 1;
      if (tn.role === 'grabber' || tn.role === 'swarm') { tn.grip = 1; wantClawOpen = 0.54; }
      else if (tn.role === 'watcher') { wantClawOpen = 0.88; }
      else if (tn.hasClaw) { wantClawOpen = 0.65; }
    } else if (sim.phase === 'consume') {
      wantEmerge = sim.consumeT < 0.72 ? 1 : 0;
      if (tn.role === 'grabber' || tn.role === 'swarm') { tn.grip = sim.consumeT < 0.7 ? 1 : 0; wantClawOpen = 0.22; }
      else if (tn.role === 'watcher') { wantClawOpen = 0.95; }
    } else {
      wantEmerge = 0; wantClawOpen = 0; tn.grip = 0;
    }

    // Child fractal branches only emerge as their parent emerges
    if (parent) wantEmerge *= clamp((parent.emerge - 0.35) / 0.5, 0, 1);

    tn.emerge = lerp(tn.emerge, wantEmerge, 1 - Math.exp(-dt * (wantEmerge > tn.emerge ? 7 : 9)));
    tn.clawOpen = lerp(tn.clawOpen, wantClawOpen, 1 - Math.exp(-dt * 12));
    tn.eyeFocusFlash = Math.max(0, tn.eyeFocusFlash - dt * 2.5);
    if ((tn.role === 'grabber' || tn.role === 'swarm') && tn.grip >= 0.5) latched++;

    // Target tip position
    let tx = anchorX, ty = anchorY;
    if (tn.emerge < 0.03) {
      tx = anchorX; ty = anchorY + 6;
    } else if (tn.role === 'trunk') {
      // Master fractal trunk rises vertically from the center of the void and sways with slow cosmic weight
      tx = vg.cx + Math.sin(nowSec * 1.4) * 10 + (activeCore ? clamp((sim.coreX - vg.cx) * 0.14, -24, 24) : 0);
      ty = vg.cy - (48 + sim.vortexOpen * 42) * tn.emerge;
    } else if (tn.role === 'whip') {
      // Sniffing tendrils search the air first, then curl playfully toward the glass shield bubble
      const sniffPhase = clamp(1 - (sim.dragElapsed - 0.25) / 0.95, 0, 1);
      const sx = anchorX + Math.sin(nowSec * 3.4 + tn.seed) * 44 + Math.cos(nowSec * 6.8 + tn.seed) * 14;
      const sy = anchorY - (56 + Math.sin(nowSec * 2.4 + tn.seed) * 18) * tn.emerge;
      if (activeCore && (coreDist < 225 || sim.phase === 'tug')) {
        const side = tn.gripAngle != null ? tn.gripAngle : (tn.anchorOffset < 0 ? Math.PI * 0.9 : Math.PI * 0.1);
        const bx = sim.coreX + Math.cos(side + Math.sin(nowSec * 4.5 + tn.seed) * 0.22) * (BUBBLE_R + 4);
        const by = sim.coreY + Math.sin(side + Math.sin(nowSec * 4.5 + tn.seed) * 0.22) * (BUBBLE_R + 4);
        const blend = sim.phase === 'tug' ? 0.92 : clamp((230 - coreDist) / 110, 0, 0.85) * (1 - sniffPhase * 0.7);
        tx = lerp(sx, bx, blend); ty = lerp(sy, by, blend);
      } else {
        const dirBias = activeCore ? clamp((sim.coreX - anchorX) * 0.24, -34, 34) : 0;
        tx = sx + dirBias * (1 - sniffPhase);
        ty = sy - (activeCore ? Math.sin(nowSec * 7.4 + tn.seed) * 7 : 0);
      }
    } else if (tn.role === 'watcher') {
      const side = tn.watchSide || (tn.anchorOffset < 0 ? -1 : 1);
      const hx = anchorX + side * (24 + sim.vortexOpen * 34) + Math.sin(nowSec * 1.9 + tn.seed) * 7;
      const hy = anchorY - (66 + sim.vortexOpen * 66) + Math.cos(nowSec * 2.3 + tn.seed) * 6;
      const leanX = activeCore ? clamp((sim.coreX - hx) * 0.22, -28, 28) : 0;
      const leanY = activeCore ? clamp((sim.coreY - hy) * 0.15, -22, 18) : 0;
      tx = lerp(anchorX, hx + leanX, tn.emerge);
      ty = lerp(anchorY, hy + leanY, tn.emerge);
    } else if (tn.role === 'grabber' || tn.role === 'swarm') {
      let creepLift = 0;
      if (sim.phase === 'tug' && tn.role === 'grabber' && !reduced()) {
        tn.reGripTimer -= dt;
        if (tn.reGripTimer <= 0) { tn.reGripPhase = 1; tn.reGripTimer = 2.6 + Math.random() * 2.8; }
        if (tn.reGripPhase > 0) { tn.reGripPhase = Math.max(0, tn.reGripPhase - dt * 2.2); creepLift = Math.sin(tn.reGripPhase * Math.PI) * 14; }
      } else tn.reGripPhase = 0;

      if (tn.grip >= 0.5 && activeCore) {
        const surfAngle = tn.gripAngle + Math.sin(nowSec * (tn.role === 'swarm' ? 7 : 2.4) + tn.seed) * (tn.role === 'swarm' ? 0.18 : 0.08);
        const recoilPush = sim.recoilFlash * 10;
        // Larger claws stand off proportionally along the bubble rim so the core inside stays crisp & unobstructed!
        const headClearance = tn.hasClaw ? Math.max(0, (tn.thick - 11) * 0.72) : 0;
        const rContact = (sim.phase === 'consume' ? BUBBLE_R * (1 - clamp(sim.consumeT * 0.8, 0, 0.7)) : BUBBLE_R + headClearance) + recoilPush + creepLift * 0.5;
        tx = sim.coreX + Math.cos(surfAngle) * rContact;
        ty = sim.coreY + Math.sin(surfAngle) * rContact - creepLift;
        if (creepLift > 2) tn.clawOpen = lerp(tn.clawOpen, 0.88, 1 - Math.exp(-dt * 12));
      } else {
        const dx = (activeCore ? sim.coreX : vg.cx) - anchorX;
        const dy = (activeCore ? sim.coreY : vg.cy - 90) - anchorY;
        const d = Math.hypot(dx, dy) || 1;
        const reachLen = Math.min(d * 0.74, (tn.role === 'swarm' ? 195 : 220) * tn.emerge * 0.86);
        tx = anchorX + (dx / d) * reachLen + Math.sin(nowSec * 3.8 + tn.seed) * 10;
        ty = anchorY + (dy / d) * reachLen + Math.cos(nowSec * 3.1 + tn.seed) * 8;
      }
    }

    // Solve organic spline points
    const n = tn.segs;
    const bow = tn.bowSign != null ? tn.bowSign * 44 : tn.anchorOffset * (tn.role === 'grabber' ? 78 : 54);
    const midX = lerp(anchorX, tx, 0.42) + bow * tn.emerge;
    const midY = lerp(anchorY, ty, 0.44) - (tn.role === 'grabber' ? 42 : 26) * tn.emerge;
    const waveAmp = tn.grip >= 0.5 ? 2.2 : (tn.role === 'whip' || tn.role === 'swarm' ? 10.5 : (tn.role === 'trunk' ? 3 : 6.0));
    const waveFreq = tn.role === 'whip' || tn.role === 'swarm' ? 5.2 : 3.0;

    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), v = 1 - u;
      let gx = v * v * anchorX + 2 * v * u * midX + u * u * tx;
      let gy = v * v * anchorY + 2 * v * u * midY + u * u * ty;
      const env = Math.sin(u * Math.PI);
      gx += Math.sin(u * 5.2 - nowSec * waveFreq + tn.seed) * waveAmp * env * tn.emerge;
      gy += Math.cos(u * 4.4 - nowSec * waveFreq * 0.8 + tn.seed) * waveAmp * 0.35 * env * tn.emerge;
      const follow = 1 - Math.exp(-dt * (i === 0 ? 45 : lerp(22, 13, u)));
      tn.pts[i].x = reduced() ? gx : lerp(tn.pts[i].x, gx, follow);
      tn.pts[i].y = reduced() ? gy : lerp(tn.pts[i].y, gy, follow);
    }

    // Rotate 3-claw head: tracks the core smoothly when camera eye is open, else follows spine tangent!
    const tip = tn.pts[n - 1], prev = tn.pts[n - 2];
    const spineAng = Math.atan2(tip.y - prev.y, tip.x - prev.x);
    const desiredAng = (tn.hasClaw && tn.clawOpen > 0.25 && activeCore)
      ? Math.atan2(sim.coreY - tip.y, sim.coreX - tip.x)
      : spineAng;
    let diff = desiredAng - tn.headAngle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    tn.headAngle += diff * (1 - Math.exp(-dt * 16));
  }

  sim.latchedCount = latched;
  if (sim.phase === 'drag' && sim.activeEvent !== 'titan') {
    if (latched > 0) setEntityStatus(`${eventTag()}HOLDING (${latched} · DROP TO EXTRACT)`, 'latch');
    else if (sim.anyEyeOpened) setEntityStatus(`${eventTag()}3-CLAW EYE TRACKING`, 'eye');
    else setEntityStatus(`${eventTag()}SNIFFING (CLAWS CLOSED)`, 'sniff');
  }

  updateEffectsOnly(dt);
}

function updateEffectsOnly(dt) {
  for (let i = sim.ripples.length - 1; i >= 0; i--) { sim.ripples[i].life += dt; if (sim.ripples[i].life >= sim.ripples[i].maxLife) sim.ripples.splice(i, 1); }
  for (let i = sim.shards.length - 1; i >= 0; i--) {
    const s = sim.shards[i]; s.life += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 260 * dt; s.rot += s.vrot * dt;
    if (s.life >= s.maxLife) sim.shards.splice(i, 1);
  }
  for (let i = sim.payoutOrbs.length - 1; i >= 0; i--) { sim.payoutOrbs[i].t += dt / sim.payoutOrbs[i].dur; if (sim.payoutOrbs[i].t >= 1) sim.payoutOrbs.splice(i, 1); }
}

/* ============================================================================
 * 7. PURE-2D RENDERER — DOC-OCK RIBBED ARMS, 3-CLAW RED EYE, FRACTAL & ABYSSAL VOID
 * ============================================================================ */
function drawVortexBack(vg, nowSec) {
  if (sim.vortexOpen <= 0.01) return;
  const { cx, cy, rx, ry } = vg;
  const open = sim.vortexOpen;
  const purpleMix = clamp((open - 0.22) / 0.52, 0, 1);

  ctx.save();
  const aura = ctx.createRadialGradient(cx, cy, rx * 0.2, cx, cy, rx * 1.45);
  aura.addColorStop(0, `rgba(192, 132, 252, ${(0.34 * purpleMix).toFixed(3)})`);
  aura.addColorStop(0.55, `rgba(250, 204, 21, ${(0.24 * open).toFixed(3)})`);
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx * 1.45, ry * 1.85, 0, 0, Math.PI * 2); ctx.fill();

  const pit = ctx.createRadialGradient(cx, cy, ry * 0.08, cx, cy, rx);
  pit.addColorStop(0, '#020106');
  pit.addColorStop(0.48, purpleMix > 0.12 ? `rgba(48, 12, 86, ${(0.95 * purpleMix).toFixed(3)})` : '#0d0914');
  pit.addColorStop(0.84, purpleMix > 0.12 ? `rgba(168, 85, 247, ${(0.78 * purpleMix).toFixed(3)})` : 'rgba(234, 179, 8, 0.55)');
  pit.addColorStop(1, 'rgba(250, 204, 21, 0.92)');
  ctx.fillStyle = pit;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();

  ctx.save();
  ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.96, ry * 0.96, 0, 0, Math.PI * 2); ctx.clip();

  // ABYSSAL SHADOW RANDOM EVENT (0.00001% glimpse of the galaxy-sized entity drifting deep inside the void!)
  if (sim.activeEvent === 'abyssal' && purpleMix > 0.2) {
    const sweep = Math.sin(sim.abyssDrift * 0.85);
    const driftX = cx + sweep * rx * 0.42;
    const driftY = cy + ry * 0.14;
    ctx.save();
    ctx.globalAlpha = 0.86 * purpleMix;
    // Enormous curved armored vertebrae silhouette crossing the abyss below
    ctx.strokeStyle = '#070312';
    ctx.lineWidth = 44;
    ctx.beginPath();
    ctx.moveTo(driftX - 190, driftY + 36);
    ctx.quadraticCurveTo(driftX, driftY - 38, driftX + 190, driftY + 26);
    ctx.stroke();

    // High-contrast distant neon-blue collar notches + glowing QC-purple energy slots along the mega-limb
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.52)';
    ctx.setLineDash([14, 7]);
    ctx.lineWidth = 40;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.65)';
    ctx.setLineDash([8, 13]);
    ctx.lineWidth = 14;
    ctx.stroke();
    ctx.setLineDash([]);

    // Colossal ominous crimson optical eye peering up through the unobstructed left/right purple abyss!
    const eyeX = cx + (sweep >= 0 ? 1 : -1) * rx * 0.48;
    const eyeY = cy + ry * 0.12;
    const pulse = 0.85 + 0.15 * Math.sin(nowSec * 3.5);
    const eyeGlow = ctx.createRadialGradient(eyeX, eyeY, 2, eyeX, eyeY, 34 * pulse);
    eyeGlow.addColorStop(0, 'rgba(255, 40, 75, 0.95)');
    eyeGlow.addColorStop(0.28, 'rgba(255, 20, 58, 0.72)');
    eyeGlow.addColorStop(0.62, 'rgba(155, 10, 42, 0.34)');
    eyeGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = eyeGlow;
    ctx.beginPath(); ctx.arc(eyeX, eyeY, 34 * pulse, 0, Math.PI * 2); ctx.fill();
    // Slit pupil + specular glint
    ctx.fillStyle = '#190207';
    ctx.beginPath(); ctx.ellipse(eyeX, eyeY, 5.5, 9.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 220, 228, 0.88)';
    ctx.beginPath(); ctx.arc(eyeX + 4.5, eyeY - 3.5, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  for (let a = 0; a < 5; a++) {
    ctx.beginPath();
    for (let j = 0; j <= 38; j++) {
      const u = j / 38, ang = (a / 5) * Math.PI * 2 + u * 4.4 - sim.vortexSpin, rNorm = (1 - u) * 0.95;
      const x = cx + Math.cos(ang) * rx * rNorm, y = cy + Math.sin(ang) * ry * rNorm;
      if (j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = a % 2 === 0
      ? `rgba(192, 132, 252, ${(0.22 + purpleMix * 0.65).toFixed(3)})`
      : (purpleMix < 0.45 ? 'rgba(250, 204, 21, 0.65)' : 'rgba(56, 189, 248, 0.42)');
    ctx.lineWidth = lerp(1.5, 3.0, open); ctx.lineCap = 'round'; ctx.stroke();
  }

  ctx.fillStyle = sim.activeEvent === 'abyssal' ? 'rgba(2,1,7,0.68)' : '#020107';
  ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.35, ry * 0.35, 0, 0, Math.PI * 2); ctx.fill();

  for (const m of sim.voidMotes) {
    ctx.fillStyle = m.color; ctx.globalAlpha = clamp(m.r, 0, 0.9);
    ctx.beginPath(); ctx.arc(cx + Math.cos(m.a) * rx * m.r, cy + Math.sin(m.a) * ry * m.r, m.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  ctx.strokeStyle = '#facc15'; ctx.lineWidth = lerp(2.0, 3.2, open);
  ctx.shadowColor = '#eab308'; ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;

  if (purpleMix > 0.1) {
    ctx.strokeStyle = `rgba(192, 132, 252, ${(0.85 * purpleMix).toFixed(3)})`; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.88, ry * 0.86, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = `rgba(250, 204, 21, ${(0.6 * open).toFixed(3)})`; ctx.lineWidth = 1.5;
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + nowSec * 0.6;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx + 6, ry + 5, 0, ang, ang + 0.24); ctx.stroke();
  }
  ctx.restore();
}

function drawVortexFrontLip(vg) {
  if (sim.vortexOpen <= 0.08) return;
  const { cx, cy, rx, ry } = vg, open = sim.vortexOpen;
  const purpleMix = clamp((open - 0.22) / 0.52, 0, 1);

  ctx.save();
  const lip = ctx.createLinearGradient(cx, cy, cx, cy + ry * 1.1);
  lip.addColorStop(0, `rgba(14, 5, 28, ${(0.55 * open).toFixed(3)})`);
  lip.addColorStop(0.65, `rgba(5, 2, 12, ${(0.92 * open).toFixed(3)})`);
  lip.addColorStop(1, 'rgba(5, 2, 12, 0)');
  ctx.fillStyle = lip;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx * 1.02, ry * 1.02, 0, 0.04, Math.PI - 0.04); ctx.fill();

  ctx.strokeStyle = '#facc15'; ctx.lineWidth = lerp(2.0, 3.4, open);
  ctx.shadowColor = '#eab308'; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0.08, Math.PI - 0.08); ctx.stroke();
  if (purpleMix > 0.12) {
    ctx.strokeStyle = `rgba(192, 132, 252, ${(0.88 * purpleMix).toFixed(3)})`;
    ctx.shadowColor = '#c084fc'; ctx.shadowBlur = 8; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.9, ry * 0.88, 0, 0.14, Math.PI - 0.14); ctx.stroke();
  }
  ctx.restore();
}

/* ==================== DOC-OCK INTERLOCKING RIBBED CYBER-ARMOR SPINE ==================== */
function drawArmoredSpine(pts, thick, emerge, gripped, seed, nowSec, fadeRoot = true) {
  const n = pts.length;
  if (n < 2 || emerge <= 0.03) return;

  // Arc-length table so every interlocking vertebra collar stays uniformly spaced around bends!
  const cum = [0];
  for (let i = 1; i < n; i++) cum.push(cum[i - 1] + dist(pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y));
  const totalLen = cum[n - 1];
  if (totalLen < 2) return;

  const sampleAt = (d) => {
    let j = 1;
    while (j < n - 1 && cum[j] < d) j++;
    const segLen = cum[j] - cum[j - 1] || 1;
    const f = clamp((d - cum[j - 1]) / segLen, 0, 1);
    const a = pts[j - 1], b = pts[j];
    return { x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f), ang: Math.atan2(b.y - a.y, b.x - a.x), u: d / totalLen };
  };

  ctx.save();
  // 1. Dark inner flexible conduit + glowing QC-purple (#c084fc) energy spine underneath the ribs
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < n; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.strokeStyle = '#050a14';
  ctx.lineWidth = Math.max(2.2, thick * 0.56 * emerge);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(192, 132, 252, 0.75)';
  ctx.lineWidth = Math.max(1.2, thick * 0.24 * emerge);
  ctx.shadowColor = '#c084fc';
  ctx.shadowBlur = gripped ? 10 : 5;
  ctx.stroke();
  ctx.shadowBlur = 0;

  // 2. Repeating Doc-Ock interlocked cyber-armor vertebrae collars along exact arc-length!
  const step = clamp(thick * 0.44, 3.8, 16);
  const pulsePos = (nowSec * (gripped ? 2.4 : 1.35) + seed * 0.19) % 1;
  const collarCount = Math.max(3, Math.floor(totalLen / step));

  for (let k = 0; k <= collarCount; k++) {
    const d = (k / collarCount) * totalLen;
    const s = sampleAt(d);
    const rootAlpha = fadeRoot ? clamp(s.u / 0.2, 0, 1) : 1;
    if (rootAlpha <= 0.04) continue;

    // Smooth taper from heavy root toward articulated tip
    const taper = Math.pow(1 - s.u, 0.55) * 0.48 + 0.52;
    const halfH = Math.max(1.8, thick * 0.52 * taper * emerge);
    const halfW = Math.max(1.4, step * 0.44);

    // Neural QC-purple energy pulse wave lighting up center slots!
    const pulseDist = Math.abs(s.u - pulsePos);
    const pulseHit = Math.max(0, 1 - Math.min(pulseDist, 1 - pulseDist) * 7);

    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.ang);
    ctx.globalAlpha = rootAlpha;

    // Chamfered 2D metallic armor collar (exact Image 1 & 2 notched rib silhouette!)
    ctx.beginPath();
    ctx.moveTo(-halfW, -halfH * 0.76);
    ctx.lineTo(-halfW * 0.35, -halfH);
    ctx.lineTo(halfW * 0.65, -halfH);
    ctx.lineTo(halfW, -halfH * 0.68);
    ctx.lineTo(halfW, halfH * 0.68);
    ctx.lineTo(halfW * 0.65, halfH);
    ctx.lineTo(-halfW * 0.35, halfH);
    ctx.lineTo(-halfW, halfH * 0.76);
    ctx.closePath();

    ctx.fillStyle = '#091221';
    ctx.fill();

    // Neon-blue outer armor edges (#38bdf8 / #00f3ff) — top & bottom ribbed tooth caps!
    ctx.strokeStyle = gripped ? '#00f3ff' : '#38bdf8';
    ctx.lineWidth = thick > 18 ? 1.55 : (thick > 9 ? 1.25 : 1.0);
    ctx.stroke();

    // Recessed glowing NEON QC PURPLE (#c084fc) energy slot window down the center of each vertebra!
    const slotH = halfH * 0.42;
    const slotW = halfW * 0.66;
    ctx.fillStyle = pulseHit > 0.25 ? '#f3e8ff' : '#c084fc';
    if (pulseHit > 0.35) { ctx.shadowColor = '#c084fc'; ctx.shadowBlur = 7; }
    ctx.fillRect(-slotW * 0.6, -slotH, slotW * 1.2, slotH * 2);
    ctx.shadowBlur = 0;

    ctx.restore();
  }
  ctx.restore();
}

/* ==================== MORPHING 3-FINGER DOC-OCK HEAD (CLOSED CONE ↔ OPEN RED CAMERA EYE) ==================== */
function drawThreeClawHead(x, y, ang, thick, clawOpen, focusFlash, emerge, hasTrackTarget) {
  if (emerge <= 0.06) return;
  const sc = clamp(thick / 14, 0.45, 3.6) * emerge;
  const open = clamp(clawOpen, 0, 1);
  // Red camera eye is COMPLETELY HIDDEN while the 3 fingers are closed, unveiling smoothly as they open!
  const eyeReveal = clamp((open - 0.14) / 0.42, 0, 1);

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.scale(sc, sc);

  // 1. Faint crimson optical tracking cone ONLY when the 3 fingers are open exposing the red eye!
  if (eyeReveal > 0.25 && hasTrackTarget) {
    const beamLen = 58 + eyeReveal * 36;
    const cone = ctx.createLinearGradient(4, 0, 4 + beamLen, 0);
    cone.addColorStop(0, `rgba(255, 30, 66, ${(0.34 * eyeReveal + focusFlash * 0.3).toFixed(3)})`);
    cone.addColorStop(1, 'rgba(255, 30, 66, 0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(4, -2.5);
    ctx.lineTo(4 + beamLen, -14);
    ctx.lineTo(4 + beamLen, 14);
    ctx.lineTo(4, 2.5);
    ctx.closePath();
    ctx.fill();
  }

  // 2. Central actuator hub collar (dark armor + neon-blue bevel)
  ctx.fillStyle = '#091221';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-6, -7.2);
  ctx.lineTo(3, -8.2);
  ctx.lineTo(6, -5.8);
  ctx.lineTo(6, 5.8);
  ctx.lineTo(3, 8.2);
  ctx.lineTo(-6, 7.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 3. Center RED CAMERA EYE (inside the palm — only glows when the 3 armored jaws part!)
  if (eyeReveal > 0.02) {
    ctx.save();
    ctx.globalAlpha = eyeReveal;
    const rEye = 4.9 * (0.65 + 0.35 * eyeReveal);
    ctx.fillStyle = '#2c030a';
    ctx.strokeStyle = '#ff2244';
    ctx.lineWidth = 1.3;
    ctx.shadowColor = '#ff1e42';
    ctx.shadowBlur = 11 + focusFlash * 10;
    ctx.beginPath(); ctx.arc(4.2, 0, rEye, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    const iris = ctx.createRadialGradient(5.2, 0, 0.4, 4.2, 0, rEye);
    iris.addColorStop(0, '#ff8aa0');
    iris.addColorStop(0.45, '#ff1e42');
    iris.addColorStop(1, '#7a0619');
    ctx.fillStyle = iris;
    ctx.beginPath(); ctx.arc(4.2, 0, rEye * 0.86, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;

    // Dark lens pupil + sharp white camera glass glint
    ctx.fillStyle = '#140105';
    ctx.beginPath(); ctx.arc(5.1, 0, rEye * 0.36, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(6.0, -1.6, 1.15, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // 4. THE THREE ARMORED DOC-OCK CLAW FINGERS (Images 1 & 2!)
  //    open = 0 → all 3 blades fold flat together into a sleek sealed tapered beak!
  //    open = 1 → upper + lower jaws hinge wide (~68°) and the 3rd central blade extends/tilts forward!
  const spread = open * 1.16; // 0 rad (closed cone) -> ~66 deg (wide open radial claw!)

  // Upper & Lower primary triangular claw blades
  for (const sign of [-1, 1]) {
    ctx.save();
    ctx.translate(2.5, sign * (2.6 + open * 3.8));
    ctx.rotate(sign * spread);

    ctx.beginPath();
    ctx.moveTo(-3.5, sign * 3.6);
    ctx.lineTo(10, sign * 3.0);
    ctx.lineTo(22, sign * -0.8);     // sharp faceted claw tip!
    ctx.lineTo(13, sign * -2.6);
    ctx.lineTo(0, sign * -2.0);
    ctx.closePath();

    ctx.fillStyle = '#0a1426';
    ctx.fill();
    ctx.strokeStyle = open > 0.35 ? '#00f3ff' : '#38bdf8';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Inner QC-purple mechanical seam highlight on each blade
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.85)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(1, sign * 0.4);
    ctx.lineTo(15, sign * -0.6);
    ctx.stroke();
    ctx.restore();
  }

  // 3rd Central Fore-Jaw Blade (closes right over the center sealing the eye like Image 2; tilts/shortens outward when open like Image 1!)
  ctx.save();
  const thirdShiftX = lerp(3.0, 9.5, open);
  const thirdScaleY = lerp(1.0, 0.56, open);
  const thirdShiftY = lerp(0, 4.8, open); // swings slightly to the side-front as the 3rd radial finger!
  ctx.translate(thirdShiftX, thirdShiftY);
  ctx.rotate(open * 0.24);
  ctx.scale(1, thirdScaleY);

  ctx.beginPath();
  ctx.moveTo(-3, -4.4);
  ctx.lineTo(11, -3.2);
  ctx.lineTo(20, 0);
  ctx.lineTo(11, 3.2);
  ctx.lineTo(-3, 4.4);
  ctx.closePath();
  ctx.fillStyle = '#0d1a30';
  ctx.fill();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // Armor panel detail ticks on the 3rd jaw (matches Image 2's faceted beak!)
  ctx.strokeStyle = 'rgba(192, 132, 252, 0.72)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(2, 0); ctx.lineTo(14, 0);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

function drawTentacle(tn, nowSec) {
  if (tn.emerge <= 0.03) return;
  drawArmoredSpine(tn.pts, tn.thick, tn.emerge, tn.grip >= 0.5, tn.seed, nowSec, !tn.parentId);

  const tip = tn.pts[tn.pts.length - 1];
  if (tn.role === 'trunk') {
    // Glowing QC-purple fractal splitter junction hub where sub-tentacles branch out!
    ctx.save();
    ctx.fillStyle = '#091221';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(tip.x, tip.y, 13 * tn.emerge, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c084fc';
    ctx.shadowColor = '#c084fc'; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.arc(tip.x, tip.y, 6 * tn.emerge, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else if (tn.hasClaw) {
    drawThreeClawHead(tip.x, tip.y, tn.headAngle, tn.thick, tn.clawOpen, tn.eyeFocusFlash, tn.emerge, !!sim.dragCore);
  } else {
    // Plain razor-thin whip tendril tip (smallest fractal sub-branch)
    ctx.save();
    ctx.fillStyle = '#e9d5ff'; ctx.shadowColor = '#c084fc'; ctx.shadowBlur = 7;
    ctx.beginPath(); ctx.arc(tip.x, tip.y, Math.max(1.8, tn.thick * 0.45) * tn.emerge, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

function drawTitanArm(nowSec) {
  if (sim.phase !== 'titan-snatch' || !sim.titan) return;
  const ti = sim.titan;
  // COLOSSAL 58px thick Doc-Ock cyber arm — physically BIGGER than the entire core, with full ribbed neck connected to the void!
  drawArmoredSpine(ti.pts, 58, 1, true, 7, nowSec, false);
  const tip = ti.pts[ti.pts.length - 1];
  drawThreeClawHead(tip.x, tip.y, ti.headAngle, 46, ti.clawOpen, 1.0, 1.0, !ti.grabbed);
}

/* ==================== CORE INSIDE 3D-LOOK TRANSLUCENT GLASS SHIELD BUBBLE ==================== */
function drawDraggedCoreWithGlassShield(vg, nowSec) {
  if (!sim.dragCore) return;
  const x = sim.coreX, y = sim.coreY;
  const sinking = sim.phase === 'tug' || sim.phase === 'consume' || (sim.phase === 'titan-snatch' && sim.titan?.grabbed);
  const consumeScale = sim.phase === 'consume'
    ? clamp(1 - Math.max(0, (sim.consumeT - 0.35) / 0.65), 0, 1)
    : (sim.phase === 'titan-snatch' && sim.titan ? clamp(1 - Math.max(0, (sim.titan.t / sim.titan.dur - 0.58) / 0.36), 0, 1) : 1);
  if (consumeScale <= 0.02) return;

  ctx.save();
  if (sinking) {
    ctx.beginPath(); ctx.rect(0, 0, phoneW, vg.cy + vg.ry * 0.58); ctx.clip();
  }
  ctx.translate(x, y);
  ctx.scale(consumeScale, consumeScale);

  // Actual spinning live 3D core inside the glass sphere
  Core3D.drawCore(ctx, sim.dragCore.arch, sim.dragCore.pure, 0, 0, 54, nowSec * 1.15, true);

  // Translucent 3D-look Glass Shield Bubble (ZERO icons on the shield!)
  if (sim.bubbleAlpha > 0.02) {
    const a = sim.bubbleAlpha, R = BUBBLE_R;
    const strain = sim.phase === 'tug' ? clamp((sim.pullPct - 0.40) / 0.30, 0, 1) : 0;
    ctx.save();
    ctx.globalAlpha = a;

    const sphere = ctx.createRadialGradient(-R * 0.28, -R * 0.28, R * 0.12, 0, 0, R);
    sphere.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
    sphere.addColorStop(0.45, 'rgba(186, 230, 253, 0.04)');
    sphere.addColorStop(0.78, `rgba(125, 211, 252, ${(0.18 + strain * 0.14 + sim.recoilFlash * 0.28).toFixed(3)})`);
    sphere.addColorStop(0.95, `rgba(224, 242, 254, ${(0.48 + strain * 0.22 + sim.recoilFlash * 0.35).toFixed(3)})`);
    sphere.addColorStop(1, 'rgba(255, 255, 255, 0.72)');
    ctx.fillStyle = sphere;
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = sim.recoilFlash > 0.15 ? '#ffffff' : (sim.latchedCount > 0 ? 'rgba(216, 243, 255, 0.88)' : 'rgba(186, 230, 253, 0.72)');
    ctx.lineWidth = 1.6 + sim.recoilFlash * 1.4;
    ctx.shadowColor = sim.recoilFlash > 0.1 ? '#ffffff' : '#38bdf8';
    ctx.shadowBlur = 8 + strain * 8 + sim.recoilFlash * 14;
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke();
    ctx.shadowBlur = 0;

    // Clean upper-left curved glass specular crescent + dot
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.74)'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, R * 0.78, Math.PI * 1.12, Math.PI * 1.42); ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath(); ctx.arc(-R * 0.62, -R * 0.34, 2.2, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = sim.vortexOpen > 0.4 ? 'rgba(192, 132, 252, 0.55)' : 'rgba(250, 204, 21, 0.45)';
    ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.arc(0, 0, R * 0.86, Math.PI * 0.14, Math.PI * 0.44); ctx.stroke();

    if (sim.bubbleCrack > 0.02) {
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6;
      for (const a0 of [0.2, 1.3, 2.5, 3.8, 5.1]) {
        const len = R * clamp(sim.bubbleCrack * 1.1, 0, 1);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a0) * len * 0.55, Math.sin(a0) * len * 0.55); ctx.lineTo(Math.cos(a0 + 0.18) * len, Math.sin(a0 + 0.18) * len); ctx.stroke();
      }
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawEffects() {
  for (const r of sim.ripples) {
    const p = r.life / r.maxLife, rad = lerp(r.r0, r.r1, 1 - Math.pow(1 - p, 3));
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = r.color; ctx.globalAlpha = (1 - p) * 0.85; ctx.lineWidth = r.width * (1 - p * 0.6);
    ctx.beginPath(); ctx.arc(r.x, r.y, rad, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }
  for (const s of sim.shards) {
    const p = s.life / s.maxLife;
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot); ctx.globalAlpha = 1 - p;
    ctx.fillStyle = 'rgba(224, 242, 254, 0.85)'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, -s.size); ctx.lineTo(s.size * 0.6, s.size * 0.5); ctx.lineTo(-s.size * 0.5, s.size * 0.7); ctx.closePath();
    ctx.fill(); ctx.stroke(); ctx.restore();
  }
  for (const o of sim.payoutOrbs) {
    if (o.t < 0) continue;
    const u = clamp(o.t, 0, 1), e = u * u * (3 - 2 * u), v = 1 - e;
    const x = v * v * o.x0 + 2 * v * e * o.ctrlX + e * e * o.x1;
    const y = v * v * o.y0 + 2 * v * e * o.ctrlY + e * e * o.y1;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = o.color; ctx.shadowColor = o.color; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(x, y, o.size * (1 - u * 0.35), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, o.size * 0.42, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

/* ============================================================================
 * 8. MAIN ANIMATION LOOP
 * ============================================================================ */
let lastMs = performance.now();

function frame(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - lastMs) / 1000));
  lastMs = now;
  const nowSec = reduced() ? 0 : now / 1000;

  updateSimulation(dt, nowSec);

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, phoneW, phoneH);

  const vg = vortexGeo();
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, phoneW, vg.footerTop);
  ctx.clip();

  drawVortexBack(vg, nowSec);
  for (const tn of tentacles) if (tn.layer === 'back') drawTentacle(tn, nowSec);
  drawDraggedCoreWithGlassShield(vg, nowSec);
  drawTitanArm(nowSec);
  drawVortexFrontLip(vg);
  for (const tn of tentacles) if (tn.layer === 'front') drawTentacle(tn, nowSec);

  ctx.restore();
  drawEffects();

  requestAnimationFrame(frame);
}

/* ============================================================================
 * 9. DEMO CONTROLS & WIRING
 * ============================================================================ */
function pickQuickCore() {
  // If user selected Titan Snatch event, automatically use the < 1 GB core so they see the giant snatch!
  if ($('event-mode').value === 'titan' && Number($('quick-core').value) !== 1) {
    $('quick-core').value = '1';
  }
  const idx = Number($('quick-core').value);
  const spec = INITIAL_CORES[idx] || INITIAL_CORES[0];
  let live = lab.board.find((c) => c && c.id === spec.id) || lab.stash.find((c) => c && c.id === spec.id);
  if (!live) {
    initLabCores();
    live = lab.board.find((c) => c && c.id === spec.id) || lab.stash.find((c) => c && c.id === spec.id);
  }
  return live;
}

$('demo-sniff').onclick = () => {
  if (sim.phase === 'tug') closeDeconstructModal();
  sim.phase = 'idle'; sim.dragCore = null; sim.titan = null;
  renderLab();
  const core = pickQuickCore();
  if (!core) return;
  beginDrag(core, null);
  sim.demoAnim = {
    fromX: sim.coreX, fromY: sim.coreY, toX: phoneW * 0.34, toY: phoneH * 0.42, t: 0, dur: 0.72,
    onDone: () => {
      sim.demoAnim = { fromX: sim.coreX, fromY: sim.coreY, toX: phoneW * 0.68, toY: phoneH * 0.44, t: 0, dur: 1.8 };
    },
  };
};

$('demo-latch').onclick = () => {
  if (sim.phase === 'tug' || sim.phase === 'titan-snatch') return;
  if (sim.phase !== 'drag' || !sim.dragCore) {
    const core = pickQuickCore();
    if (!core) return;
    beginDrag(core, null);
  }
  const vg = vortexGeo();
  sim.dragElapsed = Math.max(sim.dragElapsed, 0.75);
  sim.demoAnim = {
    fromX: sim.coreX, fromY: sim.coreY, toX: vg.cx, toY: vg.footerTop - 140,
    t: 0, dur: reduced() ? 0.05 : 0.85,
    onDone: () => {
      setTimeout(() => { if (sim.phase === 'drag') releaseDrag(); }, reduced() ? 0 : (sim.activeEvent === 'titan' ? 160 : 420));
    },
  };
};

$('event-mode').onchange = () => {
  if ($('event-mode').value === 'titan') $('quick-core').value = '1';
};

$('dc-btn-abort').onclick = abortDeconstruct;
$('dc-close-x').onclick = abortDeconstruct;
$('dc-btn-confirm').onclick = confirmDeconstruct;

$('reset-lab').onclick = () => {
  closeDeconstructModal();
  sim.phase = 'idle'; sim.dragCore = null; sim.demoAnim = null; sim.flight = null; sim.titan = null;
  sim.vortexOpen = 0; sim.bubbleAlpha = 0; sim.ripples = []; sim.shards = []; sim.payoutOrbs = [];
  tentacles = [];
  lab.dc = 128400; lab.qc = 120;
  initLabCores();
  setEntityStatus('DORMANT', 'idle');
};

$('motion').checked = matchMedia('(prefers-reduced-motion: reduce)').matches;
$('motion').onchange = () => document.body.classList.toggle('reduce-motion', $('motion').checked);
window.addEventListener('resize', resizeCanvas);

/* Boot */
canvas = $('vortex-canvas');
ctx = canvas.getContext('2d');
resizeCanvas();
initLabCores();
setEntityStatus('DORMANT', 'idle');
requestAnimationFrame(frame);
