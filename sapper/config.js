// PROTOTYPE - NOT FOR PRODUCTION
// Question: 킥(강화로 물리가 바뀌는 탄 + 강화 도박)을 넣으면 앵그리버드와 다른 맛이 나는가?
// Date: 2026-12-20
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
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
  settleCap: { value: 5, min: 2, max: 10, step: 0.5 },          // s: a shot is judged by then at the latest
  // --- the shot ---
  launchX: { value: 1.2, min: 1, max: 3, step: 0.05 },         // m, the cup
  launchY: { value: 3.05, min: 1, max: 4, step: 0.05 },
  shotSize: { value: 0.46, min: 0.2, max: 1, step: 0.02 },      // m, a hewn stone
  shotDensity: { value: 9, min: 2, max: 20, step: 0.5 },        // kg/m²
  shotMaxSpeed: { value: 15, min: 6, max: 25, step: 0.5 },      // m/s at full pull
  maxPull: { value: 150, min: 60, max: 300, step: 10 },         // px of drag for full power
  previewTime: { value: 0.42, min: 0.1, max: 1.5, step: 0.02 }, // s of flight the dotted line shows
  // --- wood and monsters ---
  woodDensity: { value: 1, min: 0.3, max: 4, step: 0.1 },       // kg/m²
  woodStrength: { value: 9, min: 2, max: 30, step: 0.5 },       // impulse that snaps a plank
  weakStrength: { value: 1.6, min: 0.3, max: 8, step: 0.1 },    // impulse that snaps a cracked weak point
  breakMinSpeed: { value: 1.2, min: 0, max: 5, step: 0.1 },     // m/s: slower bodies never break or kill
  monsterHp: { value: 1.3, min: 0.3, max: 6, step: 0.1 },       // impulse that kills a grunt (a brute takes 2.6×)
  impactFx: { value: 1.5, min: 0.2, max: 10, step: 0.1 },       // impulse for a shot to flash and sound
  // --- the turn ---
  shotsPerFortress: { value: 6, min: 2, max: 12, step: 1 },
  marchStep: { value: 1, min: 0.3, max: 2.5, step: 0.1 },       // m a grounded monster walks per shot
  marchSpeed: { value: 2.2, min: 0.5, max: 6, step: 0.1 },      // m/s while it walks
  dangerX: { value: 2.6, min: 1.5, max: 5, step: 0.1 },         // m: a monster here reaches the catapult
  // --- sapper devices ---
  turnsPerFortress: { value: 3, min: 1, max: 6, step: 1 },      // sparks per fortress
  handSize: { value: 3, min: 1, max: 6, step: 1 },              // devices drawn each turn
  kegRadius: { value: 1.5, min: 0.5, max: 4, step: 0.1 },       // m a powder keg reaches
  kegPower: { value: 4.5, min: 1, max: 20, step: 0.5 },           // impulse at the keg's centre
  ramSpeed: { value: 4.5, min: 0.5, max: 12, step: 0.5 },       // m/s a ram gives its block
  ramSpin: { value: 1.5, min: 0, max: 8, step: 0.5 },           // rad/s of tip it adds
  ramHit: { value: 0.5, min: 0, max: 5, step: 0.1 },            // impulse the ram counts as a hit on its block
  weightSize: { value: 0.6, min: 0.3, max: 1.2, step: 0.05 },   // m, the iron weight
  weightDensity: { value: 12, min: 2, max: 30, step: 1 },       // kg/m²
  chainSpeed: { value: 2.5, min: 0.5, max: 8, step: 0.1 },      // ...or when its block moves faster than this (m/s)
  chainImp: { value: 2.5, min: 0.3, max: 10, step: 0.1 },       // a device goes off when its block takes this hit
  // --- the build: upgrades that change the shot's physics ---
  heavySize: { value: 0.25, min: 0, max: 1, step: 0.05 },       // size added per heavy level (×)
  heavyMass: { value: 0.7, min: 0, max: 3, step: 0.1 },         // density added per heavy level (×)
  splitSize: { value: 0.68, min: 0.3, max: 1, step: 0.02 },     // each split stone's size (× the stone)
  splitSpread: { value: 9, min: 2, max: 25, step: 1 },          // degrees between split stones
  bounceBase: { value: 0.55, min: 0, max: 0.95, step: 0.05 },   // restitution at bounce level 1
  bounceStep: { value: 0.15, min: 0, max: 0.3, step: 0.05 },    // restitution added per level
  blastRadius: { value: 1.6, min: 0.5, max: 4, step: 0.1 },     // m at blast level 1 (+35% a level)
  blastPower: { value: 5, min: 1, max: 20, step: 0.5 },         // impulse at the centre (+50% a level)
  blastTrigger: { value: 3, min: 0.5, max: 15, step: 0.5 },     // impact impulse that sets the blast off
  // --- the forge gamble ---
  gambleBase: { value: 0.35, min: 0, max: 1, step: 0.05 },      // success chance with 0 stars
  gambleStar: { value: 0.15, min: 0, max: 0.3, step: 0.01 },    // success added per star of the clear
  destroyBase: { value: 0.25, min: 0, max: 0.6, step: 0.01 },   // destroy chance with 0 stars
  destroyStar: { value: 0.05, min: 0, max: 0.2, step: 0.01 },   // destroy removed per star
  hearts: { value: 3, min: 1, max: 6, step: 1 },                // failed fortresses a run can survive
  // --- feel ---
  hitstop: { value: 0.07, min: 0, max: 0.25, step: 0.01 },      // s the world freezes on a big hit
  shake: { value: 9, min: 0, max: 30, step: 1 },                // px of screen shake on a big hit
  causeTime: { value: 2.2, min: 0.5, max: 5, step: 0.1 },       // s the first broken piece stays outlined
};
