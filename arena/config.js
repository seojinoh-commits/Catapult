// PROTOTYPE - NOT FOR PRODUCTION
// Question: 짠 룬이 내 컨트롤(피하기·완벽 회피·휙 조준·몰기)에 붙어 터질 때, 위기를 넘기는 맛이 나는가?
// Date: 2026-12-21
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html) and rules.js takes them as a plain object.
window.CONFIG = {
  seed: 7, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  // --- the shot (px, seconds) ---
  baseDamage: { value: 1, min: 0.5, max: 5, step: 0.5 },
  baseRate: { value: 2.2, min: 0.5, max: 8, step: 0.1 },          // shots per second with no runes
  shotSpeed: { value: 760, min: 200, max: 1600, step: 20 },       // px/s
  shotSpread: { value: 9, min: 2, max: 30, step: 1 },             // degrees between split shots
  // --- runes: what one rune of power 1 gives ---
  fireDamage: { value: 1, min: 0, max: 5, step: 0.25 },           // + damage per hit
  burnDps: { value: 1.2, min: 0, max: 6, step: 0.1 },             // burn damage per second
  burnTime: { value: 2, min: 0.5, max: 6, step: 0.25 },           // s
  frostSlow: { value: 0.3, min: 0, max: 0.9, step: 0.05 },        // speed taken away (capped by frostCap)
  frostCap: { value: 0.7, min: 0.1, max: 0.95, step: 0.05 },
  frostTime: { value: 1.6, min: 0.3, max: 5, step: 0.1 },         // s
  chainPerBolt: { value: 1, min: 0, max: 4, step: 1 },            // extra enemies a hit jumps to
  chainDamage: { value: 0.6, min: 0.1, max: 1.5, step: 0.05 },    // share of the hit's damage
  chainRange: { value: 190, min: 40, max: 400, step: 10 },        // px
  hasteRate: { value: 0.3, min: 0, max: 1.5, step: 0.05 },        // + share of fire rate
  ampFactor: { value: 2, min: 1, max: 4, step: 0.25 },            // power multiplier per neighbouring 증폭
  // --- combos: two runes touching ---
  steamRadius: { value: 70, min: 10, max: 200, step: 5 },         // 증기 폭발 radius per combo
  steamDamage: { value: 0.6, min: 0.1, max: 2, step: 0.05 },      // share of the hit's damage
  volleyRate: { value: 0.25, min: 0, max: 1, step: 0.05 },        // 연발: + share of fire rate
  // --- the hero in the arena ---
  heroSpeed: { value: 270, min: 100, max: 600, step: 10 },        // px/s while dragging
  rollDist: { value: 170, min: 60, max: 400, step: 10 },          // px a roll covers
  rollTime: { value: 0.26, min: 0.1, max: 0.6, step: 0.02 },      // s; untouchable while rolling
  invulnTime: { value: 1.0, min: 0.2, max: 3, step: 0.1 },        // s after a hit
  perfectRadius: { value: 170, min: 50, max: 400, step: 10 },     // px of the burst on a perfect dodge
  perfectDamage: { value: 3, min: 0.5, max: 10, step: 0.25 },     // × the build's damage, with every rune effect
  slowmo: { value: 0.3, min: 0.05, max: 1, step: 0.05 },          // time scale just after a perfect dodge
  slowmoTime: { value: 0.45, min: 0, max: 2, step: 0.05 },        // real seconds
  flickSpeed: { value: 1100, min: 300, max: 2000, step: 50 },     // px/s of the flicked rune bolt (it pierces)
  flickDamage: { value: 3, min: 1, max: 10, step: 0.25 },         // × the build's damage
  flickCd: { value: 1.4, min: 0.2, max: 5, step: 0.1 },           // s between flicks (a perfect dodge resets it)
  flickMin: { value: 50, min: 20, max: 200, step: 5 },            // px a quick drag must cover to count as a flick
  flickMaxTime: { value: 0.28, min: 0.1, max: 0.6, step: 0.02 },  // s: longer and it is a move
  backMult: { value: 3, min: 1, max: 8, step: 0.25 },             // × damage on an ogre's or the giant's back
  // --- monsters' strikes ---
  attackCd: { value: 2.4, min: 0.5, max: 6, step: 0.1 },          // s between one monster's strikes
  warnSlime: { value: 0.8, min: 0.2, max: 2, step: 0.05 },        // s of red warning before a slime slams
  warnRunner: { value: 0.65, min: 0.2, max: 2, step: 0.05 },      // s before a goblin dashes
  warnOgre: { value: 1.1, min: 0.2, max: 3, step: 0.05 },         // s before an ogre slams
  warnBoss: { value: 1.3, min: 0.2, max: 3, step: 0.05 },         // s before the giant's ring
  slimeSlam: { value: 62, min: 20, max: 200, step: 2 },           // px radius
  ogreSlam: { value: 110, min: 30, max: 300, step: 5 },           // px radius
  dashLength: { value: 320, min: 80, max: 600, step: 10 },        // px a goblin dashes
  bossRing: { value: 200, min: 80, max: 400, step: 10 },          // px radius of the giant's ring
  ogreTurn: { value: 1.3, min: 0.2, max: 6, step: 0.1 },          // rad/s an ogre turns: slow enough to get behind
  // --- the waves ---
  hearts: { value: 5, min: 1, max: 12, step: 1 },
  waveTime: { value: 18, min: 6, max: 60, step: 1 },              // s over which a wave spawns
  monsterSpeed: { value: 1, min: 0.3, max: 3, step: 0.05 },       // × every monster's speed
  waveSize: { value: 0.8, min: 0.2, max: 4, step: 0.1 },          // × the monster counts in each wave (the giant stays one)
  monsterHp: { value: 4, min: 0.2, max: 10, step: 0.1 },          // × every monster's hit points (not the giant)
  bossHp: { value: 1500, min: 50, max: 3000, step: 10 },
  hpGrowth: { value: 0.35, min: 0, max: 1, step: 0.02 },          // + share of monster hp per wave
  draftSize: { value: 3, min: 2, max: 5, step: 1 },
};
