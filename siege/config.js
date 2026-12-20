// PROTOTYPE - NOT FOR PRODUCTION
// Question: 유니콘 오버로드처럼 규칙을 짜 두고, 결과는 물리로 나오게 하면 "짠 게 딱 맞아떨어지는" 맛이 나는가?
// Date: 2026-12-20
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html) and siege.js reads the same values.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  // --- physics (metres, seconds) ---
  gravity: { value: 10, min: 4, max: 20, step: 0.5 },          // m/s²
  iterations: { value: 14, min: 4, max: 30, step: 1 },          // solver passes per step
  biasFactor: { value: 0.2, min: 0.05, max: 0.5, step: 0.05 },  // how hard overlaps are pushed apart
  slop: { value: 0.01, min: 0, max: 0.05, step: 0.005 },        // allowed overlap, m
  sleepSpeed: { value: 0.12, min: 0.02, max: 0.5, step: 0.01 }, // below this a body counts as still
  sleepTime: { value: 0.35, min: 0.1, max: 1.5, step: 0.05 },   // s still before it sleeps
  wakeSpeed: { value: 0.35, min: 0.05, max: 2, step: 0.05 },    // a sleeping block wakes when touched faster than this
  settleCap: { value: 5, min: 2, max: 10, step: 0.5 },          // (unused in the live battle)
  worldRight: { value: 23, min: 15, max: 40, step: 1 },         // m: past this a body has left the field
  // --- wood and monsters ---
  woodDensity: { value: 1, min: 0.3, max: 4, step: 0.1 },       // kg/m²
  woodStrength: { value: 9, min: 2, max: 30, step: 0.5 },       // impulse that snaps a plank
  weakStrength: { value: 1.6, min: 0.3, max: 8, step: 0.1 },    // impulse that snaps a cracked weak point
  breakMinSpeed: { value: 1.2, min: 0, max: 5, step: 0.1 },     // m/s: slower bodies never break or kill
  monsterHp: { value: 1.3, min: 0.3, max: 6, step: 0.1 },       // impulse that kills a grunt (a brute takes 2.6×)
  impactFx: { value: 1.5, min: 0.2, max: 10, step: 0.1 },       // impulse for a shot to flash and sound
  blastTrigger: { value: 999, min: 1, max: 999, step: 1 },      // (no blast stones in this build)
  walkSpeed: { value: 0.6, min: 0.1, max: 2, step: 0.05 },      // m/s a grounded monster walks toward the camp
  dangerX: { value: 4.4, min: 2, max: 8, step: 0.1 },           // m: a monster here has reached the camp
  // --- feel ---
  shake: { value: 9, min: 0, max: 30, step: 1 },               // px of screen shake on a blast
  causeTime: { value: 1.6, min: 0.3, max: 4, step: 0.1 },       // s the first broken piece stays outlined
  // --- the battle ---
  battleTime: { value: 30, min: 10, max: 90, step: 1 },         // s before the attack is called off
  idleEnd: { value: 3, min: 1, max: 10, step: 0.5 },            // s of nothing happening before it is called off
  attempts: { value: 3, min: 1, max: 6, step: 1 },              // attacks per fortress
  ruleTick: { value: 0.25, min: 0.05, max: 1, step: 0.05 },     // s between rule checks
  // --- catapults ---
  cat1X: { value: 1.3, min: 0.5, max: 4, step: 0.1 },           // m: first catapult
  cat2X: { value: 2.7, min: 0.5, max: 4, step: 0.1 },           // m: second catapult
  launchY: { value: 2.2, min: 1, max: 4, step: 0.05 },          // m: height a stone leaves the arm
  catStones: { value: 2, min: 1, max: 8, step: 1 },             // stones each catapult has for one attack
  reload: { value: 2.5, min: 0.5, max: 6, step: 0.1 },          // s between shots of one catapult
  firstShot: { value: 0.6, min: 0, max: 3, step: 0.1 },         // s before the first catapult may fire (the second waits reload/2 more)
  shotSpeedMax: { value: 17, min: 8, max: 30, step: 0.5 },      // m/s the strongest throw
  shotSize: { value: 0.46, min: 0.2, max: 1, step: 0.02 },      // m, a hewn stone
  shotDensity: { value: 9, min: 2, max: 20, step: 0.5 },        // kg/m²
  ironSize: { value: 0.62, min: 0.3, max: 1.2, step: 0.02 },    // m, an iron ball (iron action)
  ironDensity: { value: 16, min: 4, max: 30, step: 0.5 },       // kg/m²
  // --- sappers ---
  sapX: { value: 3.6, min: 2, max: 6, step: 0.1 },              // m: where sappers start (and retreat to)
  sapSpeed: { value: 2.2, min: 0.5, max: 5, step: 0.1 },        // m/s a sapper runs
  plantTime: { value: 0.6, min: 0.1, max: 2, step: 0.1 },       // s to set a keg
  kegFuse: { value: 1.6, min: 0.3, max: 5, step: 0.1 },         // s from setting to the blast
  kegRadius: { value: 1.5, min: 0.5, max: 4, step: 0.1 },       // m a powder keg reaches
  kegPower: { value: 4.5, min: 1, max: 20, step: 0.5 },         // impulse at the keg's centre
  sapBlast: { value: 0.8, min: 0, max: 1.5, step: 0.05 },       // a sapper inside this share of the keg's reach is caught
  crushSpeed: { value: 2.5, min: 0.5, max: 8, step: 0.1 },      // m/s: a falling body this fast crushes a sapper
  nearDist: { value: 5, min: 1, max: 12, step: 0.5 },           // m past the camp line that counts as "close"
  lateTime: { value: 4, min: 1, max: 15, step: 0.5 },           // s: the "after N s" condition
  holdTime: { value: 3, min: 0.5, max: 10, step: 0.5 },         // s a holding sapper stops monsters before falling
  chainSpeed: { value: 99, min: 0.5, max: 99, step: 0.5 },      // (kegs here burn their fuse; no shake trigger)
  chainImp: { value: 99, min: 0.3, max: 99, step: 0.5 },
};
