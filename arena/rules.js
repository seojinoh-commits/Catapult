// PROTOTYPE - NOT FOR PRODUCTION
// Question: 짠 룬이 내 컨트롤(피하기·완벽 회피·휙 조준·몰기)에 붙어 터질 때, 위기를 넘기는 맛이 나는가?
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
  slime: { name: '슬라임', hp: 4, speed: 70, r: 20, color: '#6fae5a' },
  runner: { name: '고블린', hp: 3, speed: 120, r: 16, color: '#a35cc4' },
  brute: { name: '오우거', hp: 16, speed: 55, r: 30, color: '#7b4a8f' },
  boss: { name: '룬 먹는 거인', hp: 0, speed: 35, r: 58, color: '#5a2d6b' },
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

/**
 * One wave in the arena, seen from above. The hero moves, rolls and flicks aimed rune bolts;
 * standing still, plain arrows fly at the nearest monster. Monsters chase and show where they
 * will strike (a telegraph) before they strike. A roll through a strike as it lands is a perfect
 * dodge: the build's combos burst around the hero.
 * input: { move: [dx, dy] (unit) | null, roll: bool, flick: angle | null }
 */
function Arena(wave, stats, T, rng, W, H) {
  this.T = T; this.s = stats; this.rng = rng; this.W = W; this.H = H; this.wave = wave;
  this.box = { x0: 40, y0: 130, x1: W - 40, y1: H - 24 };
  this.hero = { x: W / 2, y: (this.box.y0 + this.box.y1) / 2, r: 18, vx: 0, vy: 1, rollT: 0, rollDx: 0, rollDy: 0, rollFrom: null, inv: 0, moving: false };
  this.mons = []; this.shots = []; this.warns = []; this.events = []; this.t = 0; this.cool = 0; this.flickCool = 0;
  const list = [];
  for (const k in WAVES[wave]) { const n = k === 'boss' ? 1 : Math.round(WAVES[wave][k] * T.waveSize); for (let i = 0; i < n; i++) list.push(k); }
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  if (list.includes('boss')) { list.splice(list.indexOf('boss'), 1); list.unshift('boss'); }
  this.queue = list.map((k, i) => ({ k, at: 0.8 + i * T.waveTime / list.length }));
  this.total = list.length; this.done = false;
}
Arena.prototype.spawn = function (k) {
  const M = MONSTERS[k], g = 1 + this.wave * this.T.hpGrowth, b = this.box, side = Math.floor(this.rng() * 4), u = this.rng();
  const hp = k === 'boss' ? this.T.bossHp : M.hp * g * this.T.monsterHp;
  // from an edge, away from the hero's side when possible
  let x = side === 0 ? b.x0 + 10 : side === 1 ? b.x1 - 10 : b.x0 + u * (b.x1 - b.x0), y = side === 2 ? b.y0 + 10 : side === 3 ? b.y1 - 10 : b.y0 + u * (b.y1 - b.y0);
  if (Math.hypot(x - this.hero.x, y - this.hero.y) < 220) { x = this.W - x; y = b.y0 + b.y1 - y; }
  const face = Math.atan2(this.hero.y - y, this.hero.x - x);
  this.mons.push({ k, x, y, hp, max: hp, r: M.r, speed: M.speed * this.T.monsterSpeed, burn: 0, burnT: 0, slowT: 0, hitT: 0, dead: false, face, cd: 1 + this.rng() * this.T.attackCd, busy: 0, spawnT: 0.6 });
  this.events.push({ type: 'spawn', x, y, k });
};
Arena.prototype.damage = function (m, d, why) {
  if (m.dead) return;
  m.hp -= d; m.hitT = 0.1; this.events.push({ type: 'dmg', x: m.x, y: m.y, d, why });
  if (m.hp <= 0) { m.dead = true; this.events.push({ type: 'kill', x: m.x, y: m.y, k: m.k }); this.warns = this.warns.filter(w => w.owner !== m); }
};
/** A hit on m: damage, burn, slow, the steam burst, the chain. Same rules as the forge says. */
Arena.prototype.land = function (m, d) {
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
/** Is point (x, y) inside telegraph w? */
function inWarn(w, x, y, r) {
  if (w.shape === 'circle') return Math.hypot(x - w.x, y - w.y) < w.r + r * 0.5;
  const dx = w.x2 - w.x1, dy = w.y2 - w.y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const px = x - w.x1, py = y - w.y1, along = px * ux + py * uy, across = Math.abs(-px * uy + py * ux);
  return along > -r && along < L + r && across < w.w / 2 + r * 0.5;
}
Arena.prototype.attack = function (m) {
  const T = this.T, h = this.hero, K = m.k;
  if (K === 'runner') { // a dash along a line through the hero
    const a = Math.atan2(h.y - m.y, h.x - m.x), L = T.dashLength;
    this.warns.push({ owner: m, shape: 'line', x1: m.x, y1: m.y, x2: m.x + Math.cos(a) * L, y2: m.y + Math.sin(a) * L, w: m.r * 2.2, t: 0, dur: T.warnRunner });
    m.busy = T.warnRunner;
  } else if (K === 'boss') { // a ring round itself and a slam where the hero stands
    this.warns.push({ owner: m, shape: 'circle', x: m.x, y: m.y, r: T.bossRing, t: 0, dur: T.warnBoss });
    this.warns.push({ owner: m, shape: 'circle', x: h.x, y: h.y, r: 90, t: 0, dur: T.warnBoss * 0.8 });
    m.busy = T.warnBoss;
  } else { // a slam in front of it
    const r = K === 'brute' ? T.ogreSlam : T.slimeSlam, reach = K === 'brute' ? r * 0.7 : r * 0.4;
    this.warns.push({ owner: m, shape: 'circle', x: m.x + Math.cos(m.face) * reach, y: m.y + Math.sin(m.face) * reach, r, t: 0, dur: K === 'brute' ? T.warnOgre : T.warnSlime });
    m.busy = K === 'brute' ? T.warnOgre : T.warnSlime;
  }
  m.cd = T.attackCd * (0.8 + this.rng() * 0.4);
};
Arena.prototype.resolve = function (w) {
  const h = this.hero, T = this.T;
  this.events.push({ type: 'slam', w });
  const wasIn = h.rollFrom && inWarn(w, h.rollFrom[0], h.rollFrom[1], h.r);
  if (h.rollT > 0 && (wasIn || inWarn(w, h.x, h.y, h.r))) { this.perfect(w); return; }
  if (inWarn(w, h.x, h.y, h.r) && h.inv <= 0) { h.inv = T.invulnTime; this.events.push({ type: 'hurt', x: h.x, y: h.y }); }
  if (w.shape === 'line' && w.owner && !w.owner.dead) { w.owner.x = w.x2; w.owner.y = w.y2; this.clamp(w.owner); }
};
/** A perfect dodge: the build bursts around the hero, time slows, the flick is ready again. */
Arena.prototype.perfect = function (w) {
  const h = this.hero, T = this.T, R = T.perfectRadius, d = this.s.damage * T.perfectDamage;
  this.events.push({ type: 'perfect', x: h.x, y: h.y, r: R });
  for (const m of this.mons.slice()) if (!m.dead && Math.hypot(m.x - h.x, m.y - h.y) < R + m.r) this.land(m, d);
  this.flickCool = 0; h.inv = Math.max(h.inv, 0.4);
  if (w.shape === 'line' && w.owner && !w.owner.dead) { w.owner.x = w.x2; w.owner.y = w.y2; this.clamp(w.owner); }
};
Arena.prototype.clamp = function (o) { const b = this.box; o.x = Math.max(b.x0 + o.r, Math.min(b.x1 - o.r, o.x)); o.y = Math.max(b.y0 + o.r, Math.min(b.y1 - o.r, o.y)); };
/** The monster nearest the hero. */
Arena.prototype.target = function () { let best = null, bd = 1e9; for (const m of this.mons) { if (m.spawnT > 0) continue; const d = Math.hypot(m.x - this.hero.x, m.y - this.hero.y); if (d < bd) { bd = d; best = m; } } return best; };
Arena.prototype.shoot = function (a, big) {
  const T = this.T, s = this.s, h = this.hero, n = big ? 1 : s.shots, spread = T.shotSpread * Math.PI / 180;
  for (let i = 0; i < n; i++) {
    const aa = a + (i - (n - 1) / 2) * spread, sp = big ? T.flickSpeed : T.shotSpeed;
    this.shots.push({ x: h.x + Math.cos(aa) * 20, y: h.y + Math.sin(aa) * 20, vx: Math.cos(aa) * sp, vy: Math.sin(aa) * sp, life: 1.6, big, hit: new Set() });
  }
  this.events.push({ type: big ? 'flick' : 'shoot', a });
};
Arena.prototype.step = function (dt, input) {
  const T = this.T, s = this.s, h = this.hero, b = this.box; this.t += dt;
  while (this.queue.length && this.queue[0].at <= this.t) this.spawn(this.queue.shift().k);
  // the hero: roll, move, or stand and shoot
  h.inv = Math.max(0, h.inv - dt); this.flickCool = Math.max(0, this.flickCool - dt);
  if (h.rollT > 0) {
    h.rollT -= dt; const v = T.rollDist / T.rollTime; h.x += h.rollDx * v * dt; h.y += h.rollDy * v * dt;
    if (h.rollT <= 0) h.rollFrom = null;
  } else if (input.roll) {
    let dx = input.move ? input.move[0] : h.vx, dy = input.move ? input.move[1] : h.vy; const L = Math.hypot(dx, dy) || 1;
    h.rollDx = dx / L; h.rollDy = dy / L; h.rollT = T.rollTime; h.rollFrom = [h.x, h.y]; this.events.push({ type: 'roll' });
  } else if (input.move) {
    h.x += input.move[0] * T.heroSpeed * dt; h.y += input.move[1] * T.heroSpeed * dt; h.vx = input.move[0]; h.vy = input.move[1];
  }
  h.moving = !!input.move || h.rollT > 0;
  this.clamp(h);
  if (input.flick != null && this.flickCool <= 0 && h.rollT <= 0) { this.shoot(input.flick, true); this.flickCool = T.flickCd; }
  this.cool -= dt;
  if (!h.moving && this.cool <= 0) { const m = this.target(); if (m) { this.shoot(Math.atan2(m.y - h.y, m.x - h.x), false); this.cool = 1 / s.rate; } }
  // shots
  for (const p of this.shots) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
    if (p.x < b.x0 || p.x > b.x1 || p.y < b.y0 || p.y > b.y1) p.life = 0;
    for (const m of this.mons) {
      if (m.dead || p.life <= 0 || p.hit.has(m) || m.spawnT > 0 || Math.hypot(m.x - p.x, m.y - p.y) > m.r + (p.big ? 12 : 6)) continue;
      let d = s.damage * (p.big ? T.flickDamage : 1);
      const back = (m.k === 'brute' || m.k === 'boss') && Math.cos(Math.atan2(p.vy, p.vx) - m.face) > 0.5; // from behind: the shot travels the way it faces
      if (back) { d *= T.backMult; this.events.push({ type: 'weak', x: m.x, y: m.y }); }
      this.land(m, d); p.hit.add(m);
      if (!p.big) p.life = 0;
    }
  }
  this.shots = this.shots.filter(p => p.life > 0);
  // telegraphs
  for (const w of this.warns) { w.t += dt; if (w.t >= w.dur) this.resolve(w); }
  this.warns = this.warns.filter(w => w.t < w.dur);
  // monsters: chase, turn slowly, strike when close
  for (const m of this.mons) {
    if (m.dead) continue;
    if (m.spawnT > 0) { m.spawnT -= dt; continue; }
    if (m.burnT > 0) { m.burnT -= dt; this.damage(m, m.burn * dt, 'burn'); if (m.dead) continue; }
    m.slowT = Math.max(0, m.slowT - dt); m.hitT = Math.max(0, m.hitT - dt); m.cd -= dt;
    const slow = m.slowT > 0 ? 1 - s.slow : 1, want = Math.atan2(h.y - m.y, h.x - m.x), turn = (m.k === 'brute' || m.k === 'boss' ? T.ogreTurn : 8) * slow * dt;
    let da = want - m.face; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    if (m.busy > 0) { m.busy -= dt; continue; }
    m.face += Math.max(-turn, Math.min(turn, da));
    const dist = Math.hypot(h.x - m.x, h.y - m.y), range = m.k === 'runner' ? T.dashLength * 0.8 : m.k === 'boss' ? 260 : m.k === 'brute' ? T.ogreSlam * 1.3 : T.slimeSlam * 1.1;
    if (dist < range && m.cd <= 0) { this.attack(m); continue; }
    if (dist > m.r + h.r + 6) { m.x += Math.cos(m.face) * m.speed * slow * dt; m.y += Math.sin(m.face) * m.speed * slow * dt; }
  }
  // keep monsters from stacking into one blob
  for (let i = 0; i < this.mons.length; i++) for (let j = i + 1; j < this.mons.length; j++) {
    const a = this.mons[i], c = this.mons[j], dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || 1, min = (a.r + c.r) * 0.8;
    if (d < min) { const push = (min - d) / 2; a.x -= dx / d * push; a.y -= dy / d * push; c.x += dx / d * push; c.y += dy / d * push; }
  }
  for (const m of this.mons) this.clamp(m);
  this.mons = this.mons.filter(m => !m.dead);
  if (!this.queue.length && !this.mons.length && !this.done) { this.done = true; this.events.push({ type: 'cleared' }); }
};
/** The demo's hands: roll through a strike about to land, keep away from crowds, flick at an ogre's back. */
Arena.prototype.autoInput = function () {
  const h = this.hero, T = this.T, b = this.box, inp = { move: null, roll: false, flick: null };
  for (const w of this.warns) if (inWarn(w, h.x, h.y, h.r + 10) && w.dur - w.t < T.rollTime * 0.9 && h.rollT <= 0) {
    const cx = w.shape === 'circle' ? w.x : (w.x1 + w.x2) / 2, cy = w.shape === 'circle' ? w.y : (w.y1 + w.y2) / 2;
    let dx = h.x - cx, dy = h.y - cy; if (w.shape === 'line') { const L = Math.hypot(w.x2 - w.x1, w.y2 - w.y1) || 1; dx = -(w.y2 - w.y1) / L; dy = (w.x2 - w.x1) / L; }
    const L = Math.hypot(dx, dy) || 1; inp.move = [dx / L, dy / L]; inp.roll = true; return inp;
  }
  let ax = 0, ay = 0, near = 0;
  for (const m of this.mons) { const d = Math.hypot(m.x - h.x, m.y - h.y); if (d < 170) { ax += (h.x - m.x) / d; ay += (h.y - m.y) / d; near++; } }
  for (const w of this.warns) if (inWarn(w, h.x, h.y, h.r + 30)) { const cx = w.shape === 'circle' ? w.x : w.x1, cy = w.shape === 'circle' ? w.y : w.y1; const d = Math.hypot(h.x - cx, h.y - cy) || 1; ax += (h.x - cx) / d * 2; ay += (h.y - cy) / d * 2; near++; }
  if (near) { ax += ((b.x0 + b.x1) / 2 - h.x) / 400; ay += ((b.y0 + b.y1) / 2 - h.y) / 300; const L = Math.hypot(ax, ay) || 1; inp.move = [ax / L, ay / L]; }
  if (this.flickCool <= 0) for (const m of this.mons) if ((m.k === 'brute' || m.k === 'boss') && m.spawnT <= 0) { const a = Math.atan2(m.y - h.y, m.x - h.x); inp.flick = a; break; }
  return inp;
};
Arena.inWarn = inWarn;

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

const api = { RUNES, KINDS, COMBOS, SHAPES, MONSTERS, WAVES, cells, key, computeBuild, score, autoPlace, Arena, inWarn };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RF = api;
})(typeof window !== 'undefined' ? window : globalThis);
