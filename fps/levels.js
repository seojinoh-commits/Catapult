// PROTOTYPE - NOT FOR PRODUCTION
// Question: 옆모습 대신 투석기 뒤 일인칭으로 당겨 쏘고 돌을 따라 날아가면, 앵그리버드와 다른 손맛이 나는가?
// Date: 2026-12-20
// Three hand-made fortresses in 3D metres: x right, y up, z toward the catapult (the catapult is
// at z = 0, fortresses stand around z = -26). blocks: wood boxes by centre and size (w x, h y, d z);
// weak: the glowing weak point. monsters: by foot position. par: shots for three stars.
// clear: a recorded clear, [yaw in degrees, pull 0..1] per shot.
(function (root) {
'use strict';
const LEVELS = [
  {
    name: '첫 요새', par: 1, clear: [[-2, 0.5]],
    blocks: [
      { x: -1.1, y: 1.1, z: -25.0, w: 0.4, h: 2.2, d: 0.4, weak: true },
      { x: 1.1, y: 1.1, z: -25.0, w: 0.4, h: 2.2, d: 0.4 },
      { x: -1.1, y: 1.1, z: -27.0, w: 0.4, h: 2.2, d: 0.4 },
      { x: 1.1, y: 1.1, z: -27.0, w: 0.4, h: 2.2, d: 0.4 },
      { x: 0, y: 2.4, z: -26.0, w: 3.0, h: 0.4, d: 2.6 },
      { x: 0, y: 3.0, z: -26.0, w: 0.8, h: 0.8, d: 0.8 },
    ],
    monsters: [{ x: -0.4, z: -26.0, kind: 'grunt' }, { x: 0.5, z: -26.3, kind: 'grunt' }],
  },
  {
    name: '두 층 망루', par: 2, clear: [[-3, 0.48], [4, 0.2]],
    blocks: [
      { x: -3.2, y: 1.0, z: -24.0, w: 0.4, h: 2.0, d: 0.4, weak: true },
      { x: -0.8, y: 1.0, z: -24.0, w: 0.4, h: 2.0, d: 0.4 },
      { x: -3.2, y: 1.0, z: -26.4, w: 0.4, h: 2.0, d: 0.4 },
      { x: -0.8, y: 1.0, z: -26.4, w: 0.4, h: 2.0, d: 0.4 },
      { x: -2.0, y: 2.15, z: -25.2, w: 3.0, h: 0.3, d: 3.0 },
      { x: -2.8, y: 3.05, z: -25.2, w: 0.3, h: 1.5, d: 0.3 },
      { x: -1.2, y: 3.05, z: -25.2, w: 0.3, h: 1.5, d: 0.3 },
      { x: -2.0, y: 3.95, z: -25.2, w: 2.4, h: 0.3, d: 1.4 },
    ],
    monsters: [{ x: -2.0, y: 2.3, z: -25.2, kind: 'grunt' }, { x: -2.0, z: -25.2, kind: 'grunt' }, { x: 1.5, z: -20.0, kind: 'grunt' }],
  },
  {
    name: '오우거 성벽', par: 4, clear: [[-4, 0.48], [0, 0.28], [2, 0.56], [6, 0.24]],
    blocks: [
      { x: -3.5, y: 1.2, z: -27.0, w: 0.4, h: 2.4, d: 0.4, weak: true },
      { x: -1.5, y: 1.2, z: -27.0, w: 0.4, h: 2.4, d: 0.4 },
      { x: -2.5, y: 2.55, z: -27.0, w: 2.6, h: 0.3, d: 1.2 },
      { x: 1.5, y: 1.5, z: -28.0, w: 0.4, h: 3.0, d: 0.4 },
      { x: 3.5, y: 1.5, z: -28.0, w: 0.4, h: 3.0, d: 0.4, weak: true },
      { x: 2.5, y: 3.15, z: -28.0, w: 2.6, h: 0.3, d: 1.2 },
      { x: 0, y: 0.6, z: -27.5, w: 2.4, h: 1.2, d: 0.5 },
    ],
    monsters: [
      { x: -2.5, kind: 'brute', z: -27.0 }, { x: -2.5, y: 2.7, z: -27.0, kind: 'grunt' },
      { x: 2.5, y: 3.3, z: -28.0, kind: 'grunt' }, { x: 2.5, z: -28.0, kind: 'brute' }, { x: 0, z: -23.0, kind: 'grunt' },
    ],
  },
];
if (typeof module !== 'undefined' && module.exports) module.exports = LEVELS; else root.LEVELS = LEVELS;
})(typeof window !== 'undefined' ? window : globalThis);
