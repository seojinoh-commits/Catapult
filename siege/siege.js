// PROTOTYPE - NOT FOR PRODUCTION
// Question: 유니콘 오버로드처럼 규칙을 짜 두고, 결과는 물리로 나오게 하면 "짠 게 딱 맞아떨어지는" 맛이 나는가?
// Date: 2026-12-20
// The command layer: units follow the rules the player wrote ("condition → action", top row
// first), and the physics in sim.js decides what actually happens. No rendering, no randomness:
// the same plan on the same fortress always plays out the same way.
(function (root) {
'use strict';
const SimApi = typeof module !== 'undefined' && module.exports ? require('./sim.js') : root.CFSim;
const { Sim, speedOf } = SimApi;

/** Conditions: when a rule may fire. label is what the chip shows. */
const COND = {
  always: { label: '항상', test: () => true },
  weak: { label: '약점 있으면', test: b => b.woods().some(w => w.weak) },
  near: { label: '괴물 가까우면', test: b => b.sim.monsters().some(m => m.x - m.hw < b.T.dangerX + b.T.nearDist) },
  shake: { label: '요새 흔들리면', test: b => b.woods().some(w => !w.sleeping && speedOf(w) > 1) },
  broke: { label: '부서진 뒤', test: b => b.broken > 0 },
  late: { label: '4초 뒤', test: b => b.time >= b.T.lateTime },
};
/** Actions: what a unit does. who: which unit type can take it. */
const ACT = {
  shootWeak: { label: '약점 쏘기', who: 'cat' },
  shootFront: { label: '앞 괴물 쏘기', who: 'cat' },
  shootTop: { label: '꼭대기 쏘기', who: 'cat' },
  ironWeak: { label: '쇠공 약점', who: 'cat' },
  rest: { label: '쉬기', who: 'cat' },
  kegWeak: { label: '약점 화약통', who: 'sap' },
  kegFront: { label: '앞 기둥 화약통', who: 'sap' },
  retreat: { label: '후퇴', who: 'sap' },
  hold: { label: '막아서기', who: 'sap' },
  wait: { label: '대기', who: 'sap' },
};
/** What the player owns at the start of a run; the draft adds the rest one by one. */
const START_KIT = { cond: ['always', 'weak'], act: ['shootWeak', 'shootFront', 'rest', 'kegWeak', 'retreat', 'wait'], rows: 2, sappers: 2 };
/** Draft pool: one new chip, a rule row for everyone, or a third sapper. */
const DRAFT = [
  { id: 'c:near', kind: 'cond', key: 'near', text: '"괴물 가까우면" 조건' },
  { id: 'c:shake', kind: 'cond', key: 'shake', text: '"요새 흔들리면" 조건' },
  { id: 'c:broke', kind: 'cond', key: 'broke', text: '"부서진 뒤" 조건' },
  { id: 'c:late', kind: 'cond', key: 'late', text: '"4초 뒤" 조건' },
  { id: 'a:shootTop', kind: 'act', key: 'shootTop', text: '투석기 "꼭대기 쏘기"' },
  { id: 'a:ironWeak', kind: 'act', key: 'ironWeak', text: '투석기 "쇠공 약점" (무겁고 큰 공)' },
  { id: 'a:kegFront', kind: 'act', key: 'kegFront', text: '공병 "앞 기둥 화약통"' },
  { id: 'a:hold', kind: 'act', key: 'hold', text: '공병 "막아서기" (괴물을 잠시 막음)' },
  { id: 'rows', kind: 'rows', text: '모든 유닛 규칙 칸 +1' },
  { id: 'sapper', kind: 'sapper', text: '공병 한 명 더' },
];
/** The starting plan: something sensible to edit, not the answer. */
function defaultPlan(kit) {
  const units = [
    { type: 'cat', rules: [['weak', 'shootWeak'], ['always', 'rest']] },
    { type: 'cat', rules: [['always', 'rest'], ['always', 'rest']] },
    { type: 'sap', rules: [['always', 'wait'], ['always', 'wait']] },
    { type: 'sap', rules: [['always', 'wait'], ['always', 'wait']] },
  ];
  return fitPlan(units, kit);
}
/** Keep a plan in step with the kit: rule rows and sapper count. */
function fitPlan(units, kit) {
  const out = units.map(u => ({ type: u.type, rules: u.rules.slice(0, kit.rows).map(r => r.slice()) }));
  while (out.filter(u => u.type === 'sap').length < kit.sappers) out.push({ type: 'sap', rules: [['always', 'wait']] });
  for (const u of out) while (u.rules.length < kit.rows) u.rules.push(['always', u.type === 'cat' ? 'rest' : 'wait']);
  return out;
}

/**
 * One attack on one fortress. plan: [{type: 'cat'|'sap', rules: [[cond, act], ...]}].
 * tick(dt) until .over is set: 'won', or a loss reason ('reached', 'time', 'idle').
 */
function Battle(level, T, plan) {
  this.T = T; this.sim = new Sim(level, T, {}); this.sim.phase = 'live'; this.sim.devices = [];
  this.time = 0; this.broken = 0; this.over = null; this.overT = 0; this.idleT = 0; this.ruleT = 0;
  let ci = 0, si = 0;
  this.units = plan.map((p, i) => {
    const u = { i, type: p.type, rules: p.rules, active: -1, act: null, alive: true, label: '' };
    if (p.type === 'cat') { u.x = ci === 0 ? T.cat1X : T.cat2X; u.stones = T.catStones; u.ready = T.firstShot + ci * T.reload / 2; u.arm = 0; ci++; }
    else { u.x = T.sapX + si * 0.45; u.home = u.x; u.kegs = 1; u.state = 'idle'; u.busy = 0; u.target = null; u.holdLeft = T.holdTime; u.face = 1; si++; }
    return u;
  });
  const self = this;
  this.sim.holdAt = (m, nx) => self.units.some(u => u.type === 'sap' && u.alive && u.act === 'hold' && u.state === 'hold' && Math.abs(nx - u.x) < m.hw + 0.25);
}
Battle.prototype.woods = function () { return this.sim.bodies.filter(b => b.kind === 'wood'); };
/** The block or monster an action aims at, or null when the action cannot be done now. */
Battle.prototype.targetOf = function (u, act) {
  const ws = this.woods(), ms = this.sim.monsters();
  const low = a => a.slice().sort((p, q) => (p.y - q.y) || (p.x - q.x))[0] || null;
  if (act === 'shootWeak' || act === 'ironWeak' || act === 'kegWeak') return low(ws.filter(w => w.weak));
  if (act === 'shootFront') return ms.slice().sort((p, q) => p.x - q.x)[0] || null;
  if (act === 'shootTop') return ws.slice().sort((p, q) => (q.y + q.hh) - (p.y + p.hh))[0] || null;
  if (act === 'kegFront') return ws.filter(w => w.y - Math.max(w.hw, w.hh) < 0.35).sort((p, q) => p.x - q.x)[0] || null;
  return null;
};
/** Can this unit take this action right now? */
Battle.prototype.can = function (u, act) {
  if (u.type === 'cat') {
    if (act === 'rest') return true;
    return u.stones > 0 && !!this.targetOf(u, act);
  }
  if (act === 'kegWeak' || act === 'kegFront') return u.kegs > 0 && !!this.targetOf(u, act);
  return true; // retreat, hold, wait: always possible
};
/** The first rule whose condition holds and whose action can be done; -1 when none. */
Battle.prototype.pick = function (u) {
  for (let k = 0; k < u.rules.length; k++) {
    const [c, a] = u.rules[k];
    if (COND[c] && COND[c].test(this, u) && ACT[a] && this.can(u, a)) return k;
  }
  return -1;
};
/** Solve a throw from (x0, y0) to (tx, ty): tries flat to high angles, returns [vx, vy] or null. */
Battle.prototype.aim = function (x0, y0, tx, ty, high) {
  const g = this.T.gravity, dx = tx - x0, dy = ty - y0, vmax = this.T.shotSpeedMax;
  const angles = high ? [55, 62, 48, 70, 40] : [28, 22, 35, 42, 50, 58];
  for (const deg of angles) {
    const a = deg * Math.PI / 180, c = Math.cos(a), den = 2 * c * c * (dx * Math.tan(a) - dy);
    if (den <= 0) continue;
    const v = Math.sqrt(g * dx * dx / den);
    if (v <= vmax) return [v * c, v * Math.sin(a)];
  }
  return null;
};
Battle.prototype.fire = function (u, act) {
  const T = this.T, t = this.targetOf(u, act);
  const iron = act === 'ironWeak';
  const ex = Math.abs(Math.cos(t.rot)) * t.hw + Math.abs(Math.sin(t.rot)) * t.hh;
  const tx = t.x - ex * 0.6, ty = t.kind === 'mon' ? t.y : t.y;
  const v = this.aim(u.x, T.launchY, tx, ty, act === 'shootTop');
  if (!v) return false;
  this.sim.launch(u.x + 0.2, T.launchY, v[0], v[1], iron ? T.ironSize : T.shotSize, iron ? T.ironDensity : T.shotDensity);
  u.stones--; u.arm = 1; u.ready = this.time + T.reload;
  return true;
};
/** Rules and units: run every step after the physics. */
Battle.prototype.command = function (dt) {
  const T = this.T, sim = this.sim;
  this.ruleT -= dt;
  const check = this.ruleT <= 0; if (check) this.ruleT = T.ruleTick;
  for (const u of this.units) {
    if (!u.alive) continue;
    if (u.type === 'cat') {
      u.arm = Math.max(0, u.arm - dt * 2);
      if (this.time < u.ready || !check) continue;
      const k = this.pick(u); u.active = k; u.act = k >= 0 ? u.rules[k][1] : null;
      if (k < 0 || u.act === 'rest') { u.label = k < 0 ? '' : ACT.rest.label; continue; }
      u.label = ACT[u.act].label;
      if (!this.fire(u, u.act)) u.ready = this.time + T.ruleTick;
      continue;
    }
    // sapper
    if (u.state === 'plant') {
      u.busy -= dt;
      if (u.busy <= 0) {
        const t = u.target;
        if (t && !t.dead) { sim.plant(t, T.kegFuse); u.kegs--; }
        u.state = 'idle'; u.target = null;
      }
      continue;
    }
    if (check) {
      const k = this.pick(u), act = k >= 0 ? u.rules[k][1] : null;
      if (act !== u.act || (act && act.startsWith('keg') && !u.target)) {
        u.act = act; u.active = k; u.label = act ? ACT[act].label : '';
        u.target = act === 'kegWeak' || act === 'kegFront' ? this.targetOf(u, act) : null;
        u.state = act === 'hold' ? 'walk' : act ? 'walk' : 'idle';
        if (act === 'hold') u.holdLeft = T.holdTime;
      }
      u.active = k;
    }
    let goal = null;
    if (u.act === 'kegWeak' || u.act === 'kegFront') {
      const t = u.target;
      if (!t || t.dead) { u.target = null; u.state = 'idle'; continue; }
      const ex = Math.abs(Math.cos(t.rot)) * t.hw + Math.abs(Math.sin(t.rot)) * t.hh;
      goal = t.x - ex - 0.25;
    } else if (u.act === 'retreat') goal = u.home;
    else if (u.act === 'hold') {
      const front = sim.monsters().filter(m => Math.abs(m.y - m.hh) < 0.15).sort((p, q) => p.x - q.x)[0];
      goal = front ? Math.min(front.x - front.hw - 0.3, u.home + 6) : null;
      if (front && Math.abs(u.x - goal) < 0.15) { u.state = 'hold'; u.holdLeft -= dt; if (u.holdLeft <= 0) this.down(u, 'hold'); continue; }
    }
    if (goal == null) { u.state = 'idle'; continue; }
    const d = goal - u.x;
    if (Math.abs(d) < 0.08) {
      if (u.act === 'kegWeak' || u.act === 'kegFront') { u.state = 'plant'; u.busy = T.plantTime; }
      else u.state = 'idle';
      continue;
    }
    u.face = d > 0 ? 1 : -1; u.state = 'walk';
    u.x += Math.sign(d) * Math.min(Math.abs(d), T.sapSpeed * dt);
  }
};
Battle.prototype.down = function (u, why) { u.alive = false; u.label = ''; this.sim.events.push({ type: 'sapdown', x: u.x, why }); };
/** Sappers are hurt by the world: blasts, falling timber, monsters. */
Battle.prototype.hurt = function (fresh) {
  const T = this.T;
  for (const u of this.units) {
    if (u.type !== 'sap' || !u.alive) continue;
    for (const e of fresh) if (e.type === 'blast' && Math.hypot(e.x - u.x, Math.max(0, e.y - 0.8)) < e.r * T.sapBlast) { this.down(u, 'blast'); break; }
    if (!u.alive) continue;
    for (const b of this.sim.bodies) {
      if (b.isStatic || b.sleeping) continue;
      if (b.kind === 'mon') continue;
      if (Math.abs(b.x - u.x) < 0.2 + b.r * 0.8 && b.y - b.r * 0.8 < 0.8 && speedOf(b) > T.crushSpeed) { this.down(u, 'crush'); break; }
    }
    if (!u.alive) continue;
    if (u.state !== 'hold' && this.sim.monsters().some(m => Math.abs(m.y - m.hh) < 0.15 && Math.abs(m.x - u.x) < m.hw + 0.15)) this.down(u, 'monster');
  }
};
/** One fixed step: physics, then the units, then the judge. */
Battle.prototype.tick = function (dt) {
  if (this.over) { this.overT += dt; return; }
  const sim = this.sim, before = sim.events.length;
  this.time += dt;
  sim.tick(dt);
  const fresh = sim.events.slice(before);
  for (const e of fresh) if (e.type === 'break') this.broken++;
  this.command(dt);
  this.hurt(fresh);
  if (sim.monsters().length === 0) { this.over = 'won'; sim.events.push({ type: 'won' }); return; }
  if (sim.monsters().some(m => m.x - m.hw < this.T.dangerX)) { this.over = 'reached'; sim.events.push({ type: 'lost', why: 'reached' }); return; }
  if (this.time > this.T.battleTime) { this.over = 'time'; sim.events.push({ type: 'lost', why: 'time' }); return; }
  // nothing left to happen: no stone in the air, no fuse burning, no sapper on the move, nothing falling
  const busy = sim.shots.length || (sim.devices || []).some(d => !d.done) ||
    sim.bodies.some(b => !b.isStatic && !b.sleeping && b.kind !== 'mon') ||
    this.units.some(u => u.alive && (u.type === 'cat' ? u.stones > 0 && u.act && u.act !== 'rest' : u.state === 'walk' || u.state === 'plant' || u.state === 'hold')) ||
    sim.monsters().some(m => m.walking);
  this.idleT = busy ? 0 : this.idleT + dt;
  if (this.idleT > this.T.idleEnd) { this.over = 'idle'; sim.events.push({ type: 'lost', why: 'idle' }); }
};

const api = { Battle, COND, ACT, START_KIT, DRAFT, defaultPlan, fitPlan };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Siege = api;
})(typeof window !== 'undefined' ? window : globalThis);
