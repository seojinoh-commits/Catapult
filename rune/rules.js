// PROTOTYPE - NOT FOR PRODUCTION
// Question: 무기 칸에 룬을 끼워 맞춘 것이 전투에서 눈에 보이게 터질 때, '짠 게 딱 맞아떨어지는' 맛이 나는가?
// Date: 2026-12-21
// The rules, with no drawing: runes, combos, the build a grid makes, and the fight. index.html
// draws them; node can run them (tests, the demo's solver). T is a plain object of tuning values.
(function (root) {
'use strict';

/** The six runes. power 1 each; a neighbouring 증폭 multiplies it. */
const RUNES = {
  fire: { name: '불꽃', color: '#ff6a2a', glyph: '火', says: '피해 +1, 맞은 적이 탄다' },
  frost: { name: '서리', color: '#7fd4ff', glyph: '氷', says: '맞은 적이 느려진다' },
  bolt: { name: '번개', color: '#ffe45c', glyph: '雷', says: '맞으면 옆 적에게 튄다' },
  split: { name: '분열', color: '#9cff8a', glyph: '分', says: '화살이 한 발 더' },
  haste: { name: '가속', color: '#c9a0ff', glyph: '速', says: '더 빨리 쏜다' },
  amp: { name: '증폭', color: '#ffffff', glyph: '增', says: '붙은 룬의 힘 ×2' },
};
const KINDS = Object.keys(RUNES);

/** Two runes side by side make a combo. Order does not matter. */
const COMBOS = [
  { a: 'fire', b: 'frost', id: 'steam', name: '증기 폭발', says: '맞은 자리가 터진다' },
  { a: 'fire', b: 'bolt', id: 'firechain', name: '불사슬', says: '튄 번개도 불을 붙인다' },
  { a: 'frost', b: 'bolt', id: 'icechain', name: '얼음 사슬', says: '튄 번개가 얼리고 한 번 더 튄다' },
  { a: 'split', b: 'haste', id: 'volley', name: '연발', says: '연사가 한층 더 빨라진다' },
];

/** The weapon grows: which cells are open at each stage (1 = open). */
const SHAPES = [
  { name: '단검', rows: ['11', '11'] },
  { name: '장검', rows: ['111', '111'] },
  { name: '대검', rows: ['111', '111', '110'] },
];

/** Waves: monsters by kind and base count (× tune.waveSize). The last is the boss. Size and
 * look are here; hp and speed are scaled by config.js. */
const MONSTERS = {
  slime: { name: '슬라임', hp: 4, speed: 42, r: 20, color: '#6fae5a' },
  runner: { name: '고블린', hp: 3, speed: 95, r: 16, color: '#a35cc4' },
  brute: { name: '오우거', hp: 16, speed: 26, r: 30, color: '#7b4a8f' },
  boss: { name: '룬 먹는 거인', hp: 0, speed: 11, r: 58, color: '#5a2d6b' },
};
const WAVES = [
  { slime: 8 },
  { slime: 8, runner: 5 },
  { slime: 8, runner: 8, brute: 1 },
  { slime: 10, runner: 10, brute: 3 },
  { runner: 12, brute: 5, slime: 6 },
  { boss: 1, slime: 10, runner: 6 },
];

function cells(shape) {
  const out = [];
  shape.rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === '1') out.push([x, y]); }));
  return out;
}
const key = (x, y) => x + ',' + y;

/**
 * The build a grid makes. grid: { 'x,y': kind }. Returns the stats, the power of each rune,
 * and every combo link (the two cells and the combo), so the forge can draw them.
 */
function computeBuild(grid, T) {
  const at = (x, y) => grid[key(x, y)];
  const power = {}, links = [];
  for (const k in grid) {
    const [x, y] = k.split(',').map(Number), kind = grid[k];
    let p = 1;
    if (kind !== 'amp') for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (at(x + dx, y + dy) === 'amp') p *= T.ampFactor;
    power[k] = p;
    for (const [dx, dy] of [[1, 0], [0, 1]]) { // each touching pair once
      const o = at(x + dx, y + dy); if (!o) continue;
      const c = COMBOS.find(c => (c.a === kind && c.b === o) || (c.b === kind && c.a === o));
      if (c) links.push({ from: [x, y], to: [x + dx, y + dy], combo: c });
    }
  }
  const sum = kind => Object.keys(grid).filter(k => grid[k] === kind).reduce((s, k) => s + power[k], 0);
  const n = id => links.filter(l => l.combo.id === id).length;
  const fire = sum('fire'), frost = sum('frost'), bolt = sum('bolt'), split = sum('split'), haste = sum('haste');
  const s = {
    damage: T.baseDamage + fire * T.fireDamage,
    burn: fire * T.burnDps,
    slow: Math.min(T.frostCap, frost * T.frostSlow),
    chains: Math.floor(bolt * T.chainPerBolt) + n('icechain'),
    shots: 1 + Math.floor(split),
    rate: T.baseRate * (1 + haste * T.hasteRate) * (1 + n('volley') * T.volleyRate),
    steam: n('steam'), fireChain: n('firechain') > 0, iceChain: n('icechain') > 0,
  };
  s.dps = s.damage * s.rate * s.shots; // a rough number for the panel
  return { stats: s, power, links };
}

/** One wave's fight. step(dt, aim, firing): aim is an angle in radians from the archer. */
function Fight(wave, stats, T, rng, W, H) {
  this.T = T; this.s = stats; this.rng = rng; this.W = W; this.H = H; this.wave = wave;
  this.hero = { x: T.wallX - 70, y: H * 0.58 };
  this.mons = []; this.shots = []; this.events = []; this.t = 0; this.cool = 0;
  this.hearts = null; // set by the run
  // the spawn list: spread over waveTime, shuffled by the seeded rng
  const list = [];
  for (const k in WAVES[wave]) { const n = k === 'boss' ? 1 : Math.round(WAVES[wave][k] * T.waveSize); for (let i = 0; i < n; i++) list.push(k); }
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  if (list.includes('boss')) { list.splice(list.indexOf('boss'), 1); list.unshift('boss'); }
  this.queue = list.map((k, i) => ({ k, at: 0.6 + i * T.waveTime / list.length }));
  this.total = list.length; this.done = false;
}
Fight.prototype.spawn = function (k) {
  const M = MONSTERS[k], g = 1 + this.wave * this.T.hpGrowth, top = this.H * 0.22, bot = this.H - 40;
  const hp = k === 'boss' ? this.T.bossHp : M.hp * g;
  this.mons.push({ k, x: this.W + M.r, y: top + M.r + this.rng() * (bot - top - 2 * M.r), hp, max: hp, r: M.r, speed: M.speed * this.T.monsterSpeed, burn: 0, burnT: 0, slowT: 0, hitT: 0, dead: false });
};
Fight.prototype.damage = function (m, d, why) {
  if (m.dead) return;
  m.hp -= d; m.hitT = 0.12; this.events.push({ type: 'dmg', x: m.x, y: m.y, d, why });
  if (m.hp <= 0) { m.dead = true; this.events.push({ type: 'kill', x: m.x, y: m.y, k: m.k }); }
};
/** A shot lands on m: damage, burn, slow, the steam burst, the chain. */
Fight.prototype.land = function (m, d) {
  const s = this.s, T = this.T;
  this.damage(m, d, 'hit');
  if (s.burn > 0) { m.burn = s.burn; m.burnT = T.burnTime; }
  if (s.slow > 0) m.slowT = T.frostTime;
  if (s.steam > 0) {
    const R = T.steamRadius * Math.sqrt(s.steam);
    this.events.push({ type: 'steam', x: m.x, y: m.y, r: R });
    for (const o of this.mons) if (o !== m && !o.dead && Math.hypot(o.x - m.x, o.y - m.y) < R + o.r) this.damage(o, d * T.steamDamage, 'steam');
  }
  let from = m; const hitSet = new Set([m]);
  for (let i = 0; i < s.chains; i++) {
    let best = null, bd = T.chainRange;
    for (const o of this.mons) { if (o.dead || hitSet.has(o)) continue; const dd = Math.hypot(o.x - from.x, o.y - from.y); if (dd < bd) { bd = dd; best = o; } }
    if (!best) break;
    this.events.push({ type: 'chain', x1: from.x, y1: from.y, x2: best.x, y2: best.y, fire: s.fireChain, ice: s.iceChain });
    this.damage(best, d * T.chainDamage, 'chain');
    if (s.fireChain && s.burn > 0) { best.burn = s.burn; best.burnT = T.burnTime; }
    if (s.iceChain) best.slowT = T.frostTime;
    hitSet.add(best); from = best;
  }
};
Fight.prototype.step = function (dt, aim, firing) {
  const T = this.T, s = this.s; this.t += dt;
  while (this.queue.length && this.queue[0].at <= this.t) this.spawn(this.queue.shift().k);
  // shooting
  this.cool -= dt;
  if (firing && this.cool <= 0) {
    this.cool = 1 / s.rate;
    const spread = T.shotSpread * Math.PI / 180;
    for (let i = 0; i < s.shots; i++) {
      const a = aim + (i - (s.shots - 1) / 2) * spread;
      this.shots.push({ x: this.hero.x + 30, y: this.hero.y - 18, vx: Math.cos(a) * T.shotSpeed, vy: Math.sin(a) * T.shotSpeed, life: 2 });
    }
    this.events.push({ type: 'shoot', n: s.shots });
  }
  for (const p of this.shots) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
    if (p.x > this.W + 40 || p.y < -40 || p.y > this.H + 40 || p.x < -40) p.life = 0;
    for (const m of this.mons) if (!m.dead && p.life > 0 && Math.hypot(m.x - p.x, m.y - p.y) < m.r + 6) { p.life = 0; this.land(m, s.damage); }
  }
  this.shots = this.shots.filter(p => p.life > 0);
  // monsters
  for (const m of this.mons) {
    if (m.dead) continue;
    if (m.burnT > 0) { m.burnT -= dt; this.damage(m, m.burn * dt, 'burn'); }
    m.slowT = Math.max(0, m.slowT - dt); m.hitT = Math.max(0, m.hitT - dt);
    const sp = m.speed * (m.slowT > 0 ? 1 - s.slow : 1);
    m.x -= sp * dt;
    if (m.x < T.wallX) { m.dead = true; this.events.push({ type: 'breach', x: m.x, y: m.y, k: m.k }); }
  }
  this.mons = this.mons.filter(m => !m.dead);
  if (!this.queue.length && !this.mons.length && !this.done) { this.done = true; this.events.push({ type: 'cleared' }); }
};
/** The monster the demo (and a tap with no drag) aims at: the one nearest the wall. */
Fight.prototype.target = function () {
  let best = null; for (const m of this.mons) if (!best || m.x < best.x) best = m; return best;
};
Fight.prototype.aimAt = function (m) {
  // lead the target a little
  const t = Math.hypot(m.x - this.hero.x, m.y - this.hero.y) / this.T.shotSpeed;
  const sp = m.speed * (m.slowT > 0 ? 1 - this.s.slow : 1);
  return Math.atan2(m.y - (this.hero.y - 18), m.x - sp * t - (this.hero.x + 30));
};

/** A score for a build: rough damage per second plus what the combos and slow are worth. */
function score(b) {
  const s = b.stats;
  return s.dps * (1 + 0.6 * s.chains) * (1 + s.slow) + s.burn * 2 + s.steam * 3 * s.damage + (s.fireChain ? 2 : 0);
}
/** The demo's forge hand: place runes one by one where they help most, then try swaps. */
function autoPlace(runes, shape, T) {
  const open = cells(shape).map(([x, y]) => key(x, y)), grid = {};
  for (const r of runes) {
    let best = null, bs = -1;
    for (const k of open) { if (grid[k]) continue; grid[k] = r; const sc = score(computeBuild(grid, T)); if (sc > bs) { bs = sc; best = k; } delete grid[k]; }
    if (best) grid[best] = r;
  }
  for (let pass = 0; pass < 3; pass++) for (const a of open) for (const b of open) { // swaps, empty cells included
    if (a >= b) continue; const sa = grid[a], sb = grid[b]; if (!sa && !sb) continue;
    const before = score(computeBuild(grid, T));
    if (sb) grid[a] = sb; else delete grid[a]; if (sa) grid[b] = sa; else delete grid[b];
    if (score(computeBuild(grid, T)) <= before) { if (sa) grid[a] = sa; else delete grid[a]; if (sb) grid[b] = sb; else delete grid[b]; }
  }
  return grid;
}

const api = { RUNES, KINDS, COMBOS, SHAPES, MONSTERS, WAVES, cells, key, computeBuild, score, autoPlace, Fight };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RF = api;
})(typeof window !== 'undefined' ? window : globalThis);
