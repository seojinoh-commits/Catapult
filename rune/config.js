// PROTOTYPE - NOT FOR PRODUCTION
// Question: 무기 칸에 룬을 끼워 맞춘 것이 전투에서 눈에 보이게 터질 때, '짠 게 딱 맞아떨어지는' 맛이 나는가?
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
  // --- the fight ---
  hearts: { value: 5, min: 1, max: 12, step: 1 },
  wallX: { value: 170, min: 80, max: 400, step: 5 },              // px; a monster past this costs a heart
  waveTime: { value: 20, min: 8, max: 60, step: 1 },              // s over which a wave spawns
  monsterSpeed: { value: 1.5, min: 0.3, max: 3, step: 0.05 },     // × every monster's walking speed
  waveSize: { value: 2.2, min: 0.5, max: 4, step: 0.1 },          // × the monster counts in each wave (the boss stays one)
  bossHp: { value: 600, min: 50, max: 3000, step: 10 },
  hpGrowth: { value: 0.45, min: 0, max: 1, step: 0.02 },          // + share of monster hp per wave
  draftSize: { value: 3, min: 2, max: 5, step: 1 },
};
