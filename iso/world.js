// PROTOTYPE - NOT FOR PRODUCTION
// Question: 투석기 뒤 위에서 비스듬히 보며 궤적 끝(떨어질 곳)을 노리면, 옆모습이 아니어도 노리는 손맛이 사는가?
// Date: 2026-12-20
// The headless 3D world: cannon-es bodies on a fixed step, wood that snaps, monsters that die
// from hits and march toward the catapult after every shot. No rendering and no randomness:
// the same shot always gives the same result. Runs in the page (window.CANNON) and in node.
(function (root) {
'use strict';
const CANNON = root.CANNON || (typeof require !== 'undefined' ? require(process.env.CANNON_PATH || 'cannon-es') : null);

/** Monster kinds: size in metres (w, h, d), density, hit points scale. */
const MON = {
  grunt: { w: 0.6, h: 0.8, d: 0.5, density: 1.2, hp: 1 },
  brute: { w: 1.0, h: 1.2, d: 0.8, density: 1.2, hp: 2.5 },
};
const STEP = 1 / 60;

/**
 * One fortress and its shots. T: tuning values (plain numbers). tick() advances one fixed step.
 * phase: 'aim' → 'flight' (after fire) → 'march' → 'aim' | 'won' | 'lost'.
 */
function World3(level, T) {
  this.T = T; this.events = []; this.phase = 'aim'; this.phaseT = 0; this.time = 0; this.firstBreak = false; this.hit = false;
  const w = this.world = new CANNON.World({ gravity: new CANNON.Vec3(0, -T.gravity, 0) });
  w.allowSleep = true; w.solver.iterations = T.iterations;
  w.defaultContactMaterial.friction = T.friction; w.defaultContactMaterial.restitution = 0.05;
  const ground = new CANNON.Body({ mass: 0, shape: new CANNON.Plane() });
  ground.quaternion.setFromEuler(-Math.PI / 2, 0, 0); ground.kind = 'ground'; w.addBody(ground);
  this.bodies = [];
  for (const b of level.blocks) this.add(this.box(b.x, b.y, b.z, b.w, b.h, b.d, b.stone ? T.stoneBlockDensity : 1, 'wood', { weak: !!b.weak, stone: !!b.stone }));
  for (const m of level.monsters) {
    const k = MON[m.kind];
    this.add(this.box(m.x, (m.y || 0) + k.h / 2, m.z, k.w, k.h, k.d, k.density, 'mon', { mon: m.kind }));
  }
  this.shot = null;
}
World3.prototype.box = function (x, y, z, w, h, d, density, kind, extra) {
  const b = new CANNON.Body({ mass: w * h * d * density, shape: new CANNON.Box(new CANNON.Vec3(w / 2, h / 2, d / 2)) });
  b.position.set(x, y, z); b.kind = kind; b.size = [w, h, d]; b.hitImp = 0; b.dead = false;
  b.sleepSpeedLimit = this.T.sleepSpeed; b.sleepTimeLimit = this.T.sleepTime;
  Object.assign(b, extra || {});
  b.sleep(); // a fortress stands still until something hits it
  b.addEventListener('collide', e => this.onCollide(b, e.body, e.contact));
  return b;
};
/** A contact as it begins, before the solver: impulse = reduced mass × closing speed. */
World3.prototype.onCollide = function (b, other, c) {
  const T = this.T, v = Math.abs(c.getImpactVelocityAlongNormal());
  const ma = b.mass || 1e9, mb = other.mass || 1e9, imp = (ma * mb) / (ma + mb) * v;
  const os = other.velocity.length();
  if (other.kind !== 'ground' && (other.kind === 'shot' || os > T.breakMinSpeed)) b.hitImp = Math.max(b.hitImp || 0, imp);
  if (other.kind === 'shot' && imp > 0.8) {
    if (!this.hit) { this.hit = true; this.events.push({ type: 'hit', x: b.position.x, y: b.position.y, z: b.position.z }); }
    this.events.push({ type: 'impact', imp, other: b.kind });
  }
};
World3.prototype.add = function (b) { this.world.addBody(b); this.bodies.push(b); return b; };
World3.prototype.remove = function (b) {
  b.dead = true; this.world.removeBody(b); this.bodies = this.bodies.filter(q => q !== b);
  // whatever rested on it wakes up
  for (const q of this.bodies) if (q.position.distanceTo(b.position) < 3.2) q.wakeUp();
};
World3.prototype.monsters = function () { return this.bodies.filter(b => b.kind === 'mon'); };
World3.prototype.woods = function () { return this.bodies.filter(b => b.kind === 'wood'); };
/** Launch velocity for a yaw (degrees, + right) and a pull 0..1. */
World3.prototype.velocity = function (yawDeg, pull) {
  const T = this.T, v = T.speedMin + (T.speedMax - T.speedMin) * pull;
  const e = T.elev * Math.PI / 180, y = yawDeg * Math.PI / 180;
  return [Math.sin(y) * Math.cos(e) * v, Math.sin(e) * v, -Math.cos(y) * Math.cos(e) * v];
};
/** Points along the first part of the flight (for the dotted aim line). */
World3.prototype.preview = function (yawDeg, pull, secs, n) {
  const [vx, vy, vz] = this.velocity(yawDeg, pull), g = this.T.gravity, out = [];
  for (let i = 1; i <= n; i++) { const t = secs * i / n; out.push([vx * t, this.T.launchY + vy * t - g * t * t / 2, -0.6 + vz * t]); }
  return out;
};
World3.prototype.fire = function (yawDeg, pull) {
  if (this.phase !== 'aim') return;
  const T = this.T, r = T.stoneR;
  const s = new CANNON.Body({ mass: 4 / 3 * Math.PI * r * r * r * T.stoneDensity, shape: new CANNON.Sphere(r) });
  s.position.set(0, T.launchY, -0.6); s.kind = 'shot'; s.hitImp = 0; s.linearDamping = 0.01; s.angularDamping = 0.3;
  s.sleepSpeedLimit = T.sleepSpeed * 2; s.sleepTimeLimit = T.sleepTime;
  const [vx, vy, vz] = this.velocity(yawDeg, pull); s.velocity.set(vx, vy, vz);
  s.addEventListener('collide', e => { if (e.body.kind === 'ground') { s.linearDamping = 0.7; s.angularDamping = 0.9; } }); // no bowling along the grass
  this.world.addBody(s); this.shot = s;
  this.phase = 'flight'; this.phaseT = 0; this.firstBreak = false; this.hit = false;
  this.events.push({ type: 'launch' });
};
function speed(b) { return b.velocity.length() + b.angularVelocity.length() * 0.3; }
/** One fixed step of the rules and physics. */
World3.prototype.tick = function () {
  const T = this.T; this.time += STEP; this.phaseT += STEP;
  if (this.phase === 'flight') {
    for (const b of this.bodies) b.hitImp = 0;
    this.world.step(STEP); // contacts are measured in onCollide, before the solver changes the speeds
    for (const b of this.bodies.slice()) {
      const out = b.position.y < -3;
      if (b.kind === 'wood' && (b.hitImp > (b.weak ? T.weakStrength : b.stone ? T.stoneStrength : T.woodStrength) || out)) {
        this.events.push({ type: 'break', x: b.position.x, y: b.position.y, z: b.position.z, size: b.size, q: b.quaternion.clone(), weak: b.weak, stone: b.stone, first: !this.firstBreak });
        this.firstBreak = true; this.remove(b);
      } else if (b.kind === 'mon' && (b.hitImp > T.monsterHp * MON[b.mon].hp || out)) {
        this.events.push({ type: 'kill', x: b.position.x, y: b.position.y, z: b.position.z, mon: b.mon });
        this.remove(b);
      }
    }
    const s = this.shot;
    if (s && (s.position.y < -3 || s.position.z < -80 || Math.abs(s.position.x) > 60)) { this.world.removeBody(s); this.shot = null; }
    const awake = this.bodies.some(b => b.sleepState !== CANNON.Body.SLEEPING) || (this.shot && this.shot.sleepState !== CANNON.Body.SLEEPING && this.phaseT < T.settleCap);
    if ((!awake && this.phaseT > 0.5) || this.phaseT > T.settleCap) this.settle();
  } else if (this.phase === 'march') {
    let moving = false;
    for (const m of this.monsters()) {
      if (m.marchTo == null) continue;
      const nz = Math.min(m.marchTo, m.position.z + T.marchSpeed * STEP);
      if (this.blocked(m, nz)) { m.marchTo = null; continue; }
      m.position.z = nz; m.velocity.set(0, 0, 0);
      if (nz >= m.marchTo - 1e-6) m.marchTo = null; else moving = true;
    }
    if (!moving) {
      for (const m of this.monsters()) m.sleep();
      this.phase = 'aim'; this.phaseT = 0;
      if (this.monsters().some(m => m.position.z > T.dangerZ)) { this.phase = 'lost'; this.events.push({ type: 'lost', why: 'reached' }); }
      this.events.push({ type: 'turn' });
    }
  }
};
World3.prototype.settle = function () {
  const T = this.T;
  for (const b of this.bodies) { b.velocity.set(0, 0, 0); b.angularVelocity.set(0, 0, 0); b.sleep(); }
  if (this.shot) { this.world.removeBody(this.shot); this.shot = null; }
  if (this.monsters().length === 0) { this.phase = 'won'; this.events.push({ type: 'won' }); return; }
  // monsters standing upright on the ground step toward the catapult
  let any = false;
  for (const m of this.monsters()) {
    const k = MON[m.mon], up = new CANNON.Vec3(0, 1, 0), mu = m.quaternion.vmult(up);
    if (Math.abs(m.position.y - k.h / 2) < 0.2 && mu.y > 0.8) { m.quaternion.set(0, 0, 0, 1); m.position.y = k.h / 2; m.marchTo = m.position.z + T.marchStep; any = true; }
  }
  this.phase = 'march'; this.phaseT = 0;
  if (any) this.events.push({ type: 'march' });
};
/** Is the next step of this monster blocked by a block standing in its way? */
World3.prototype.blocked = function (m, nz) {
  const k = MON[m.mon];
  for (const b of this.woods()) {
    const hx = b.size[0] / 2, hy = b.size[1] / 2, hz = b.size[2] / 2;
    if (Math.abs(b.position.x - m.position.x) < hx + k.w / 2 - 0.05 && Math.abs(b.position.y - m.position.y) < hy + k.h / 2 - 0.05 &&
        Math.abs(b.position.z - nz) < hz + k.d / 2 - 0.02 && b.position.z > m.position.z) return true;
  }
  return false;
};

const api = { World3, MON, STEP };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CF3 = api;
})(typeof window !== 'undefined' ? window : globalThis);
