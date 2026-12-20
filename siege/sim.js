// PROTOTYPE - NOT FOR PRODUCTION
// Question: 유니콘 오버로드처럼 규칙을 짜 두고, 결과는 물리로 나오게 하면 "짠 게 딱 맞아떨어지는" 맛이 나는가?
// Date: 2026-12-20
// The headless simulation: boxes on a fixed step (a Box2D-Lite style solver with warm starting),
// sleeping structures, breakable wood, monsters that die from hits and march one step per shot.
// The build changes the shot's physics: bounce, split in flight, heavy, blast on impact.
// No rendering and no randomness here: the same shot always gives the same result.
(function (root) {
'use strict';

let nextId = 1;

/** Make a box body. o: {x, y, w, h, density, rot, kind, weak, isStatic, friction} (metres, y up). */
function makeBody(o) {
  const b = {
    id: nextId++, x: o.x, y: o.y, rot: o.rot || 0, vx: 0, vy: 0, av: 0,
    hw: o.w / 2, hh: o.h / 2, kind: o.kind || 'wood', weak: !!o.weak, mon: o.mon || null,
    friction: o.friction == null ? 0.6 : o.friction, sleeping: !o.isStatic, still: 0,
    hitImp: 0, dead: false, marchTarget: null, isStatic: !!o.isStatic,
  };
  if (o.isStatic) { b.invMass = 0; b.invI = 0; b.mass = 0; } // static: never moves
  else {
    const m = o.w * o.h * o.density;
    b.mass = m; b.invMass = 1 / m;
    b.invI = 1 / (m * (o.w * o.w + o.h * o.h) / 12);
  }
  b.r = Math.hypot(b.hw, b.hh);
  return b;
}

// ---- Box-box contact: clip the incident edge against the reference face ----------------
function incident(hx, hy, px, py, c, s, nx, ny) {
  const n1 = -(c * nx + s * ny), n2 = -(-s * nx + c * ny);
  let v0, v1, f0, f1;
  if (Math.abs(n1) > Math.abs(n2)) {
    if (n1 >= 0) { v0 = [hx, -hy]; f0 = [0, 0, 3, 4]; v1 = [hx, hy]; f1 = [0, 0, 4, 1]; }
    else { v0 = [-hx, hy]; f0 = [0, 0, 1, 2]; v1 = [-hx, -hy]; f1 = [0, 0, 2, 3]; }
  } else {
    if (n2 >= 0) { v0 = [hx, hy]; f0 = [0, 0, 4, 1]; v1 = [-hx, hy]; f1 = [0, 0, 1, 2]; }
    else { v0 = [-hx, -hy]; f0 = [0, 0, 2, 3]; v1 = [hx, -hy]; f1 = [0, 0, 3, 4]; }
  }
  return [
    { x: px + c * v0[0] - s * v0[1], y: py + s * v0[0] + c * v0[1], fp: f0 },
    { x: px + c * v1[0] - s * v1[1], y: py + s * v1[0] + c * v1[1], fp: f1 },
  ];
}
function clip(vin, nx, ny, off, edge) {
  const out = [];
  const d0 = nx * vin[0].x + ny * vin[0].y - off, d1 = nx * vin[1].x + ny * vin[1].y - off;
  if (d0 <= 0) out.push(vin[0]);
  if (d1 <= 0) out.push(vin[1]);
  if (d0 * d1 < 0) {
    const t = d0 / (d0 - d1);
    const p = { x: vin[0].x + t * (vin[1].x - vin[0].x), y: vin[0].y + t * (vin[1].y - vin[0].y) };
    if (d0 > 0) { p.fp = vin[0].fp.slice(); p.fp[0] = edge; p.fp[2] = 0; }
    else { p.fp = vin[1].fp.slice(); p.fp[1] = edge; p.fp[3] = 0; }
    out.push(p);
  }
  return out;
}
function collide(A, B) {
  const hAx = A.hw, hAy = A.hh, hBx = B.hw, hBy = B.hh;
  const cA = Math.cos(A.rot), sA = Math.sin(A.rot), cB = Math.cos(B.rot), sB = Math.sin(B.rot);
  const dpx = B.x - A.x, dpy = B.y - A.y;
  const dAx = cA * dpx + sA * dpy, dAy = -sA * dpx + cA * dpy;
  const dBx = cB * dpx + sB * dpy, dBy = -sB * dpx + cB * dpy;
  const c11 = cA * cB + sA * sB, c12 = -cA * sB + sA * cB, c21 = -sA * cB + cA * sB, c22 = sA * sB + cA * cB;
  const a11 = Math.abs(c11), a12 = Math.abs(c12), a21 = Math.abs(c21), a22 = Math.abs(c22);
  const fAx = Math.abs(dAx) - hAx - (a11 * hBx + a12 * hBy);
  const fAy = Math.abs(dAy) - hAy - (a21 * hBx + a22 * hBy);
  if (fAx > 0 || fAy > 0) return null;
  const fBx = Math.abs(dBx) - (a11 * hAx + a21 * hAy) - hBx;
  const fBy = Math.abs(dBy) - (a12 * hAx + a22 * hAy) - hBy;
  if (fBx > 0 || fBy > 0) return null;
  let axis = 0, sep = fAx;
  let nx = dAx > 0 ? cA : -cA, ny = dAx > 0 ? sA : -sA;
  const rt = 0.95, at = 0.01;
  if (fAy > rt * sep + at * hAy) { axis = 1; sep = fAy; nx = dAy > 0 ? -sA : sA; ny = dAy > 0 ? cA : -cA; }
  if (fBx > rt * sep + at * hBx) { axis = 2; sep = fBx; nx = dBx > 0 ? cB : -cB; ny = dBx > 0 ? sB : -sB; }
  if (fBy > rt * sep + at * hBy) { axis = 3; sep = fBy; nx = dBy > 0 ? -sB : sB; ny = dBy > 0 ? cB : -cB; }
  let fnx, fny, front, snx, sny, side, negSide, posSide, negEdge, posEdge, inc;
  if (axis === 0) {
    fnx = nx; fny = ny; front = A.x * fnx + A.y * fny + hAx; snx = -sA; sny = cA;
    side = A.x * snx + A.y * sny; negSide = -side + hAy; posSide = side + hAy; negEdge = 3; posEdge = 1;
    inc = incident(hBx, hBy, B.x, B.y, cB, sB, fnx, fny);
  } else if (axis === 1) {
    fnx = nx; fny = ny; front = A.x * fnx + A.y * fny + hAy; snx = cA; sny = sA;
    side = A.x * snx + A.y * sny; negSide = -side + hAx; posSide = side + hAx; negEdge = 2; posEdge = 4;
    inc = incident(hBx, hBy, B.x, B.y, cB, sB, fnx, fny);
  } else if (axis === 2) {
    fnx = -nx; fny = -ny; front = B.x * fnx + B.y * fny + hBx; snx = -sB; sny = cB;
    side = B.x * snx + B.y * sny; negSide = -side + hBy; posSide = side + hBy; negEdge = 3; posEdge = 1;
    inc = incident(hAx, hAy, A.x, A.y, cA, sA, fnx, fny);
  } else {
    fnx = -nx; fny = -ny; front = B.x * fnx + B.y * fny + hBy; snx = cB; sny = sB;
    side = B.x * snx + B.y * sny; negSide = -side + hBx; posSide = side + hBx; negEdge = 2; posEdge = 4;
    inc = incident(hAx, hAy, A.x, A.y, cA, sA, fnx, fny);
  }
  const cp1 = clip(inc, -snx, -sny, negSide, negEdge); if (cp1.length < 2) return null;
  const cp2 = clip(cp1, snx, sny, posSide, posEdge); if (cp2.length < 2) return null;
  const out = [];
  for (const v of cp2) {
    const s = fnx * v.x + fny * v.y - front;
    if (s <= 0) {
      let f = v.fp; if (axis >= 2) f = [f[2], f[3], f[0], f[1]];
      out.push({ px: v.x - s * fnx, py: v.y - s * fny, nx, ny, sep: s,
        key: f[0] | (f[1] << 4) | (f[2] << 8) | (f[3] << 12), Pn: 0, Pt: 0 });
    }
  }
  return out.length ? out : null;
}

// ---- The world --------------------------------------------------------------------------
/**
 * One fortress: physics plus the rules (breaking, killing, marching, settling).
 * @param {object} level  {blocks:[{x,y,w,h,weak}], monsters:[{x,kind,y?}]} in metres, ground top y=0
 * @param {object} T      tuning values (plain numbers)
 * @param {object} build  upgrade levels: {bounce, split, heavy, blast} (0 = not owned)
 */
function Sim(level, T, build) {
  this.T = T; this.build = build || {}; this.bodies = []; this.arbs = new Map(); this.events = [];
  this.time = 0; this.phase = 'aim'; this.phaseT = 0; this.firstBreak = false; this.shots = [];
  this.splitDone = false; this.blasted = false;
  this.ground = makeBody({ x: 10, y: -2, w: 80, h: 4, isStatic: true, kind: 'ground', friction: 0.8 });
  this.bodies.push(this.ground);
  for (const b of level.blocks) {
    this.bodies.push(makeBody({ x: b.x, y: b.y, w: b.w, h: b.h, density: T.woodDensity, weak: b.weak, kind: 'wood', rot: b.rot || 0 }));
  }
  for (const m of level.monsters) {
    const k = MON[m.kind];
    this.bodies.push(makeBody({ x: m.x, y: (m.y || 0) + k.h / 2, w: k.w, h: k.h, density: k.density, kind: 'mon', mon: m.kind, friction: 0.9 }));
  }
}
/** Monster kinds: size in metres, density, hit points scale. */
const MON = {
  grunt: { w: 0.55, h: 0.7, density: 2.2, hp: 1 },
  brute: { w: 0.9, h: 1.05, density: 2.2, hp: 2.6 },
};

Object.defineProperty(Sim.prototype, 'shot', { get() { return this.shots[0] || null; } });
Sim.prototype.lvl = function (k) { return this.build[k] || 0; };
Sim.prototype.monsters = function () { return this.bodies.filter(b => b.kind === 'mon' && !b.dead); };
Sim.prototype.wake = function (b) { if (b.sleeping) { b.sleeping = false; b.still = 0; } };
function speedOf(b) { return Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.av) * b.r; }

/** Fire the shot from the cup: angle in radians (0 = right, up positive), speed in m/s. */
Sim.prototype.fire = function (angle, speed) {
  const T = this.T, h = this.lvl('heavy');
  const size = T.shotSize * (1 + T.heavySize * h), dens = T.shotDensity * (1 + T.heavyMass * h);
  const s = makeBody({ x: T.launchX, y: T.launchY, w: size, h: size, density: dens, kind: 'shot', friction: this.lvl('bounce') ? 0.2 : 0.5 });
  s.sleeping = false; s.vx = Math.cos(angle) * speed; s.vy = Math.sin(angle) * speed; s.av = -2;
  this.bodies.push(s); this.shots = [s]; this.phase = 'flight'; this.phaseT = 0; this.firstBreak = false;
  this.splitDone = false; this.blasted = false;
  this.events.push({ type: 'launch' });
};

/** Split the flying stone into several smaller ones (the split upgrade; one tap in flight). */
Sim.prototype.split = function () {
  const n = this.lvl('split'); const s = this.shot;
  if (!n || this.splitDone || !s || this.phase !== 'flight' || this.phaseT < 0.08) return false;
  this.splitDone = true;
  const count = 1 + 2 * n, sp = Math.hypot(s.vx, s.vy), base = Math.atan2(s.vy, s.vx), T = this.T;
  const size = s.hw * 2 * T.splitSize, dens = s.mass / (s.hw * s.hw * 4) ;
  this.remove(s, 'split');
  for (let i = 0; i < count; i++) {
    const a = base + (i - (count - 1) / 2) * T.splitSpread * Math.PI / 180;
    const q = makeBody({ x: s.x, y: s.y, w: size, h: size, density: dens, kind: 'shot', friction: this.lvl('bounce') ? 0.2 : 0.5 });
    q.sleeping = false; q.vx = Math.cos(a) * sp; q.vy = Math.sin(a) * sp; q.av = s.av;
    this.bodies.push(q); this.shots.push(q);
  }
  this.events.push({ type: 'split', x: s.x, y: s.y, n: count });
  return true;
};
/** Blast: a push outward from the first big impact (the blast upgrade). */
Sim.prototype.blast = function (x, y) {
  const n = this.lvl('blast'), T = this.T; if (!n || this.blasted) return;
  this.blasted = true;
  const R = T.blastRadius * (1 + 0.35 * (n - 1)), P = T.blastPower * (1 + 0.5 * (n - 1));
  for (const b of this.bodies) {
    if (b.isStatic || b.kind === 'shot') continue;
    const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy);
    if (d > R) continue;
    const k = P * (1 - d / R), ux = d > 1e-4 ? dx / d : 0, uy = d > 1e-4 ? dy / d : 1;
    this.wake(b); b.vx += ux * k * b.invMass; b.vy += (uy * k + k * 0.3) * b.invMass; b.av += (ux > 0 ? -1 : 1) * k * b.invI * 0.05;
    b.blastImp = Math.max(b.blastImp || 0, k);
  }
  this.events.push({ type: 'blast', x, y, r: R });
};

/** A push outward from (x, y): radius R in m, impulse P at the centre. Wakes and hurts what it reaches. */
Sim.prototype.blastAt = function (x, y, R, P) {
  for (const b of this.bodies) {
    if (b.isStatic) continue;
    const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy);
    if (d > R + b.r * 0.5) continue;
    const k = P * Math.max(0, 1 - d / (R + b.r * 0.5)), ux = d > 1e-4 ? dx / d : 0, uy = d > 1e-4 ? dy / d : 1;
    this.wake(b); b.vx += ux * k * b.invMass; b.vy += (uy * k + k * 0.3) * b.invMass; b.av += (ux > 0 ? -1 : 1) * k * b.invI * 0.05;
    b.blastImp = Math.max(b.blastImp || 0, k);
  }
  for (const d of this.devices || []) if (!d.done && Math.hypot(d.x - x, d.y - y) < R) d.queued = true; // the chain
  this.events.push({ type: 'blast', x, y, r: R });
};

// ---- Sapper devices: placed while time stands still, one spark lit, the rest go off in a chain ----
/**
 * Start a turn. devices: [{type: 'keg'|'wedge'|'ram'|'weight', host: body id or null, x, y, dir}];
 * spark: index of the device that is lit. Every other device goes off when its block is struck
 * hard or shaken loose (falls fast), when a blast reaches it, or (a weight) when a blast reaches the point it hangs from.
 */
Sim.prototype.ignite = function (devices, spark) {
  this.devices = devices.map((d, i) => Object.assign({}, d, { done: false, queued: i === spark,
    body: d.host != null ? this.bodies.find(b => b.id === d.host) : null }));
  this.phase = 'flight'; this.phaseT = 0; this.firstBreak = false; this.shots = [];
  this.events.push({ type: 'ignite' });
};
Sim.prototype.trigger = function (d) {
  const T = this.T; d.done = true;
  const b = d.body && !d.body.dead ? d.body : null;
  if (b) { d.x = b.x; d.y = b.y; }
  this.events.push({ type: 'device', dev: d.type, x: d.x, y: d.y });
  if (d.type === 'keg') {
    if (b) { this.events.push({ type: 'break', x: b.x, y: b.y, rot: b.rot, hw: b.hw, hh: b.hh, weak: b.weak, first: !this.firstBreak }); this.firstBreak = true; this.remove(b, 'keg'); }
    this.blastAt(d.x, d.y, T.kegRadius, T.kegPower);
  } else if (d.type === 'wedge') {
    if (b) { this.events.push({ type: 'break', x: b.x, y: b.y, rot: b.rot, hw: b.hw, hh: b.hh, weak: true, first: !this.firstBreak }); this.firstBreak = true; this.remove(b, 'wedge'); }
  } else if (d.type === 'ram') {
    if (b) { this.wake(b); b.vx += d.dir * T.ramSpeed; b.av += -d.dir * T.ramSpin; b.blastImp = Math.max(b.blastImp || 0, T.ramHit); }
  } else if (d.type === 'weight') {
    const w = makeBody({ x: d.x, y: d.y, w: T.weightSize, h: T.weightSize, density: T.weightDensity, kind: 'shot', friction: 0.6 });
    w.sleeping = false; w.vy = -1; this.bodies.push(w); this.shots.push(w);
  }
};

/** Points of the first part of the flight, from the same integrator the world uses. */
Sim.prototype.preview = function (angle, speed, steps, dt) {
  let x = this.T.launchX, y = this.T.launchY, vx = Math.cos(angle) * speed, vy = Math.sin(angle) * speed;
  const pts = [];
  for (let i = 0; i < steps; i++) { vy += -this.T.gravity * dt; x += vx * dt; y += vy * dt; pts.push([x, y]); }
  return pts;
};

Sim.prototype.physics = function (dt) {
  const T = this.T, bodies = this.bodies, inv = 1 / dt;
  for (const b of bodies) {
    b.im = b.sleeping ? 0 : b.invMass; b.iI = b.sleeping ? 0 : b.invI; b.hitImp = 0; b.pre = speedOf(b);
  }
  // pairs, in body order: deterministic
  const arbs = new Map();
  for (let i = 0; i < bodies.length; i++) {
    const A = bodies[i];
    for (let j = i + 1; j < bodies.length; j++) {
      const B = bodies[j];
      if (A.im === 0 && B.im === 0) continue;
      if (A.kind !== 'ground' && B.kind !== 'ground') {
        const dx = A.x - B.x, dy = A.y - B.y, rr = A.r + B.r;
        if (dx * dx + dy * dy > rr * rr) continue;
      } else {
        const o = A.kind === 'ground' ? B : A;
        if (o.y - o.r > 0.05) continue;
      }
      const cs = collide(A, B);
      if (!cs) continue;
      if (A.sleeping && B.pre > T.wakeSpeed) { this.wake(A); A.im = A.invMass; A.iI = A.invI; }
      if (B.sleeping && A.pre > T.wakeSpeed) { this.wake(B); B.im = B.invMass; B.iI = B.invI; }
      const key = A.id * 100000 + B.id, old = this.arbs.get(key);
      if (old) for (const c of cs) { const o = old.c.find(q => q.key === c.key); if (o) { c.Pn = o.Pn; c.Pt = o.Pt; } }
      const bl = this.lvl('bounce');
      const e = bl && (A.kind === 'shot' || B.kind === 'shot') ? Math.min(0.95, T.bounceBase + T.bounceStep * (bl - 1)) : 0;
      arbs.set(key, { a: A, b: B, c: cs, e, f: Math.sqrt(A.friction * B.friction) });
    }
  }
  this.arbs = arbs;
  for (const b of bodies) if (b.im) { b.vy -= T.gravity * dt; }
  // pre-step
  for (const arb of arbs.values()) {
    const A = arb.a, B = arb.b;
    for (const c of arb.c) {
      const r1x = c.px - A.x, r1y = c.py - A.y, r2x = c.px - B.x, r2y = c.py - B.y;
      const rn1 = r1x * c.nx + r1y * c.ny, rn2 = r2x * c.nx + r2y * c.ny;
      c.mn = 1 / (A.im + B.im + A.iI * (r1x * r1x + r1y * r1y - rn1 * rn1) + B.iI * (r2x * r2x + r2y * r2y - rn2 * rn2));
      const tx = c.ny, ty = -c.nx;
      const rt1 = r1x * tx + r1y * ty, rt2 = r2x * tx + r2y * ty;
      c.mt = 1 / (A.im + B.im + A.iI * (r1x * r1x + r1y * r1y - rt1 * rt1) + B.iI * (r2x * r2x + r2y * r2y - rt2 * rt2));
      c.bias = -T.biasFactor * inv * Math.min(0, c.sep + T.slop);
      if (arb.e) { // a bouncing stone: keep part of the closing speed
        const vn0 = (B.vx - B.av * r2y - A.vx + A.av * r1y) * c.nx + (B.vy + B.av * r2x - A.vy - A.av * r1x) * c.ny;
        if (vn0 < -1) c.bias = Math.max(c.bias, -arb.e * vn0);
      }
      c.r1x = r1x; c.r1y = r1y; c.r2x = r2x; c.r2y = r2y;
      const Px = c.Pn * c.nx + c.Pt * tx, Py = c.Pn * c.ny + c.Pt * ty;
      A.vx -= A.im * Px; A.vy -= A.im * Py; A.av -= A.iI * (r1x * Py - r1y * Px);
      B.vx += B.im * Px; B.vy += B.im * Py; B.av += B.iI * (r2x * Py - r2y * Px);
    }
  }
  for (let it = 0; it < T.iterations; it++) {
    for (const arb of arbs.values()) {
      const A = arb.a, B = arb.b;
      for (const c of arb.c) {
        let dvx = B.vx - B.av * c.r2y - A.vx + A.av * c.r1y;
        let dvy = B.vy + B.av * c.r2x - A.vy - A.av * c.r1x;
        const vn = dvx * c.nx + dvy * c.ny;
        let dPn = c.mn * (-vn + c.bias);
        const Pn0 = c.Pn; c.Pn = Math.max(Pn0 + dPn, 0); dPn = c.Pn - Pn0;
        let Px = dPn * c.nx, Py = dPn * c.ny;
        A.vx -= A.im * Px; A.vy -= A.im * Py; A.av -= A.iI * (c.r1x * Py - c.r1y * Px);
        B.vx += B.im * Px; B.vy += B.im * Py; B.av += B.iI * (c.r2x * Py - c.r2y * Px);
        dvx = B.vx - B.av * c.r2y - A.vx + A.av * c.r1y;
        dvy = B.vy + B.av * c.r2x - A.vy - A.av * c.r1x;
        const tx = c.ny, ty = -c.nx;
        const vt = dvx * tx + dvy * ty;
        let dPt = c.mt * (-vt);
        const maxPt = arb.f * c.Pn, Pt0 = c.Pt;
        c.Pt = Math.max(-maxPt, Math.min(Pt0 + dPt, maxPt)); dPt = c.Pt - Pt0;
        Px = dPt * tx; Py = dPt * ty;
        A.vx -= A.im * Px; A.vy -= A.im * Py; A.av -= A.iI * (c.r1x * Py - c.r1y * Px);
        B.vx += B.im * Px; B.vy += B.im * Py; B.av += B.iI * (c.r2x * Py - c.r2y * Px);
      }
    }
  }
  for (const b of bodies) if (b.im) { b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.av * dt; }
  // impulses that count: only from a body moving into it (the shot, a falling plank), never the ground
  for (const arb of arbs.values()) {
    let p = 0; for (const c of arb.c) p += c.Pn;
    const A = arb.a, B = arb.b;
    if (B.kind !== 'ground' && (B.kind === 'shot' || B.pre > T.breakMinSpeed)) A.hitImp = Math.max(A.hitImp, p);
    if (A.kind !== 'ground' && (A.kind === 'shot' || A.pre > T.breakMinSpeed)) B.hitImp = Math.max(B.hitImp, p);
    if ((A.kind === 'shot' || B.kind === 'shot') && p > T.impactFx) {
      const c = arb.c[0]; const other = A.kind === 'shot' ? B.kind : A.kind;
      this.events.push({ type: 'impact', x: c.px, y: c.py, imp: p, other });
      if (other !== 'shot' && p > T.blastTrigger) this.pendingBlast = [c.px, c.py];
    }
  }
  // sleep
  for (const b of bodies) {
    if (b.isStatic || b.sleeping) continue;
    if (speedOf(b) < T.sleepSpeed) { b.still += dt; if (b.still > T.sleepTime) { b.sleeping = true; b.vx = b.vy = b.av = 0; } }
    else b.still = 0;
  }
};

Sim.prototype.remove = function (b, why) {
  b.dead = true;
  // whatever rested on it or leaned on it wakes up (sleeping pairs have no contact record)
  for (const q of this.bodies) {
    if (q === b || q.isStatic) continue;
    const dx = q.x - b.x, dy = q.y - b.y, rr = q.r + b.r + 0.08;
    if (dx * dx + dy * dy < rr * rr) this.wake(q);
  }
  this.bodies = this.bodies.filter(q => q !== b);
  if (b.kind === 'shot') this.shots = this.shots.filter(q => q !== b);
};

/** One fixed step of the rules and physics. */
Sim.prototype.tick = function (dt) {
  const T = this.T;
  this.time += dt; this.phaseT += dt;
  if (this.phase === 'flight' || this.phase === 'live') {
    const live = this.phase === 'live';
    this.physics(dt);
    if (live) this.walk(dt);
    if (this.pendingBlast) { this.blast(this.pendingBlast[0], this.pendingBlast[1]); this.pendingBlast = null; }
    if (this.devices) {
      for (const d of this.devices) {
        if (d.done) continue;
        if (d.body && !d.body.dead) { d.x = d.body.x; d.y = d.body.y; }
        if (d.fuse != null) { d.fuse -= dt; if (d.fuse <= 0) d.queued = true; continue; } // a planted keg: only its fuse or a blast sets it off
        if (d.body && (d.body.dead || d.body.hitImp > this.T.chainImp || Math.hypot(d.body.vx, d.body.vy) > this.T.chainSpeed)) d.queued = true;
      }
      for (const d of this.devices) if (!d.done && d.queued) this.trigger(d);
    }
    for (const b of this.bodies) if (b.blastImp) { b.hitImp = Math.max(b.hitImp, b.blastImp); b.blastImp = 0; }
    for (const b of this.bodies.slice()) {
      if (b.isStatic) continue;
      const out = b.y < -3 || b.x < -2 || b.x > (T.worldRight || 17);
      if (b.kind === 'wood') {
        const str = b.weak ? T.weakStrength : T.woodStrength;
        if (b.hitImp > str || out) {
          this.events.push({ type: 'break', x: b.x, y: b.y, rot: b.rot, hw: b.hw, hh: b.hh, weak: b.weak, first: !this.firstBreak && !out });
          if (!out) this.firstBreak = true;
          this.remove(b, 'break');
        }
      } else if (b.kind === 'mon') {
        if (b.hitImp > T.monsterHp * MON[b.mon].hp || out) {
          this.events.push({ type: 'kill', x: b.x, y: b.y, mon: b.mon });
          this.remove(b, 'kill');
        }
      } else if (b.kind === 'shot') {
        if (out || (b.sleeping && this.phaseT > 0.3)) { this.events.push({ type: 'shotgone', x: b.x, y: b.y }); this.remove(b, 'gone'); }
      }
    }
    const awake = this.bodies.some(b => !b.isStatic && !b.sleeping);
    if (live) { /* the battle never settles on its own: siege.js decides when it ends */ }
    else if (!awake || this.phaseT > T.settleCap) {
      for (const b of this.bodies) if (!b.isStatic) { b.sleeping = true; b.vx = b.vy = b.av = 0; }
      for (const q of this.shots.slice()) this.remove(q, 'gone');
      if (this.monsters().length === 0) { this.phase = 'won'; this.events.push({ type: 'won' }); }
      else this.startMarch();
    }
  } else if (this.phase === 'march') {
    let moving = false;
    for (const m of this.monsters()) {
      if (m.marchTarget == null) continue;
      const nx = Math.max(m.marchTarget, m.x - T.marchSpeed * dt);
      if (this.blocked(m, nx)) { m.marchTarget = null; continue; }
      m.x = nx; if (m.x <= m.marchTarget + 1e-6) m.marchTarget = null; else moving = true;
    }
    if (!moving) {
      this.phase = 'aim';
      if (this.monsters().some(m => m.x - m.hw < T.dangerX)) { this.phase = 'lost'; this.events.push({ type: 'lost', why: 'reached' }); }
      this.events.push({ type: 'turn' });
    }
  }
};
/** Monsters standing on the ground step toward the catapult. */
Sim.prototype.startMarch = function () {
  const T = this.T; let any = false;
  for (const m of this.monsters()) {
    const grounded = Math.abs(m.y - m.hh) < 0.12 || (m.y - m.r < 0.1 && Math.abs(Math.sin(m.rot)) > 0.1);
    if (grounded) { m.rot = 0; m.y = m.hh; m.marchTarget = m.x - T.marchStep; any = true; }
  }
  this.phase = 'march'; this.phaseT = 0;
  if (any) this.events.push({ type: 'march' });
};
/** Live phase: monsters standing on the ground walk toward the camp in real time. */
Sim.prototype.walk = function (dt) {
  const T = this.T;
  for (const m of this.monsters()) {
    const grounded = Math.abs(m.y - m.hh) < 0.12 && Math.abs(Math.sin(m.rot)) < 0.2;
    if (!grounded || (!m.sleeping && speedOf(m) > 0.6)) { m.walking = false; continue; }
    const nx = m.x - T.walkSpeed * dt;
    if (this.blocked(m, nx) || (this.holdAt && this.holdAt(m, nx))) { m.walking = false; continue; }
    m.x = nx; m.rot = 0; m.walking = true;
  }
};
/** Fire a stone from (x, y) with a velocity; used by the catapults of the live battle. */
Sim.prototype.launch = function (x, y, vx, vy, size, density) {
  const s = makeBody({ x, y, w: size, h: size, density, kind: 'shot', friction: 0.5 });
  s.sleeping = false; s.vx = vx; s.vy = vy; s.av = -2;
  this.bodies.push(s); this.shots.push(s);
  this.events.push({ type: 'launch', x, y });
  return s;
};
/** Plant a keg on a block: it goes off when its fuse runs out or a blast reaches it. */
Sim.prototype.plant = function (host, fuse) {
  const d = { type: 'keg', host: host.id, body: host, x: host.x, y: host.y, fuse, done: false, queued: false };
  (this.devices = this.devices || []).push(d);
  this.events.push({ type: 'plant', x: host.x, y: host.y });
  return d;
};
Sim.prototype.blocked = function (m, nx) {
  for (const b of this.bodies) {
    if (b === m || b.isStatic || b.kind === 'shot') continue;
    if (b.kind === 'mon') continue; // monsters shuffle past each other
    const ex = Math.abs(Math.cos(b.rot)) * b.hw + Math.abs(Math.sin(b.rot)) * b.hh;
    const ey = Math.abs(Math.sin(b.rot)) * b.hw + Math.abs(Math.cos(b.rot)) * b.hh;
    if (Math.abs(b.x - nx) < ex + m.hw - 0.02 && Math.abs(b.y - m.y) < ey + m.hh - 0.04) return true;
  }
  return false;
};

const api = { Sim, MON, makeBody, collide, speedOf };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CFSim = api;
})(typeof window !== 'undefined' ? window : globalThis);
