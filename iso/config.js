// PROTOTYPE - NOT FOR PRODUCTION
// Question: 옆모습 대신 투석기 뒤 일인칭으로 당겨 쏘고 돌을 따라 날아가면, 앵그리버드와 다른 손맛이 나는가?
// Date: 2026-12-20
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); world.js reads the same values.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  // --- physics (metres, seconds) ---
  gravity: { value: 10, min: 4, max: 20, step: 0.5 },           // m/s²
  iterations: { value: 20, min: 5, max: 40, step: 1 },           // solver passes per step
  friction: { value: 0.5, min: 0, max: 1, step: 0.05 },
  sleepSpeed: { value: 0.15, min: 0.02, max: 1, step: 0.01 },    // below this a body may sleep
  sleepTime: { value: 0.4, min: 0.1, max: 2, step: 0.05 },       // s still before it sleeps
  settleCap: { value: 6, min: 2, max: 12, step: 0.5 },           // s: a shot is judged by then at the latest
  // --- the throw ---
  launchY: { value: 2.0, min: 0.5, max: 4, step: 0.1 },          // m above ground where the stone leaves
  elev: { value: 34, min: 10, max: 60, step: 1 },                // degrees above level: the arm's fixed throw
  speedMin: { value: 8, min: 2, max: 20, step: 0.5 },            // m/s at the lightest pull
  speedMax: { value: 26, min: 10, max: 40, step: 0.5 },          // m/s at full pull
  yawMax: { value: 14, min: 3, max: 40, step: 1 },               // degrees left or right
  yawPerPx: { value: 0.06, min: 0.01, max: 0.3, step: 0.01 },    // degrees of turn per px of sideways drag
  maxPull: { value: 220, min: 80, max: 400, step: 10 },          // px of downward drag for full power
  stoneR: { value: 0.32, min: 0.1, max: 0.8, step: 0.02 },       // m, the stone's radius
  stoneDensity: { value: 7, min: 1, max: 20, step: 0.5 },        // mass per m³ (wood is 1)
  previewTime: { value: 6, min: 0.5, max: 8, step: 0.1 },        // s of flight the arc may show (it stops at the first hit)
  // --- wood and monsters ---
  woodStrength: { value: 6, min: 1, max: 30, step: 0.5 },        // impulse that snaps a plank
  stoneStrength: { value: 30, min: 5, max: 80, step: 1 },       // impulse that cracks a stone block (heavy, falls hard)
  stoneBlockDensity: { value: 2.5, min: 1, max: 6, step: 0.1 }, // stone block mass per m³ (wood is 1)
  weakStrength: { value: 1.2, min: 0.2, max: 10, step: 0.1 },    // impulse that snaps the glowing weak point
  breakMinSpeed: { value: 1.5, min: 0, max: 6, step: 0.1 },      // m/s: slower bodies never break or kill
  monsterHp: { value: 0.5, min: 0.05, max: 5, step: 0.05 },      // impulse that kills a grunt (a brute takes 2.5×)
  // --- the turn ---
  shotsPerFortress: { value: 6, min: 2, max: 12, step: 1 },
  marchStep: { value: 3, min: 0.5, max: 8, step: 0.5 },          // m a grounded monster walks per shot
  marchSpeed: { value: 3, min: 0.5, max: 10, step: 0.5 },        // m/s while it walks
  dangerZ: { value: -9, min: -30, max: -2, step: 0.5 },          // a monster past this has reached the catapult
  // --- camera and feel ---
  slowmo: { value: 0.3, min: 0.05, max: 1, step: 0.05 },         // time scale for the moment of impact
  slowmoTime: { value: 0.7, min: 0, max: 2, step: 0.05 },        // real seconds of slow motion
  camSide: { value: -3.5, min: -25, max: 25, step: 0.5 },          // m the oblique camera sits left (-) or right (+) of the catapult
  camUp: { value: 7.5, min: 4, max: 40, step: 0.5 },              // m above the ground
  camBack: { value: 12, min: 4, max: 40, step: 0.5 },            // m behind the catapult
  pullZoom: { value: 0.08, min: 0, max: 0.3, step: 0.01 },       // how much the view leans in at full pull
  followBack: { value: 4.5, min: 1, max: 12, step: 0.5 },        // m the camera trails the stone
  followUp: { value: 1.4, min: 0, max: 5, step: 0.1 },           // m above the stone
  watchDist: { value: 13, min: 3, max: 25, step: 0.5 },           // m in front of the fortress while it falls
  returnTime: { value: 0.8, min: 0.1, max: 3, step: 0.1 },       // s back to the catapult
  causeTime: { value: 1.8, min: 0.3, max: 4, step: 0.1 },        // s the first broken piece glows
};
