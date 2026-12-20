// PROTOTYPE - NOT FOR PRODUCTION
// Question: 투석기 뒤 위에서 비스듬히 보며 궤적 끝(떨어질 곳)을 노리면, 옆모습이 아니어도 노리는 손맛이 사는가?
// Date: 2026-12-20
// Eight hand-made fortresses (1-3 gentle, 4-8 hard) in 3D metres: x right, y up, z toward the catapult (the catapult is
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
  // ---- Hard fortresses (4-8). Built on the principles that make late slingshot levels hard:
  // targets sealed in heavy material, a single weak link that starts a chain, targets spread
  // far apart, a wall that forces a high lob, and all of it together in the last one.
  {
    name: '돌 감옥', par: 2, clear: [[-3, 0.43], [6, 0.4]],
    blocks: [
      { x: -1.0, y: 0.8, z: -26.0, w: 0.4, h: 1.6, d: 1.8, stone: true },
      { x: 1.0, y: 0.8, z: -26.0, w: 0.4, h: 1.6, d: 1.8, stone: true },
      { x: 0, y: 0.8, z: -26.75, w: 1.6, h: 1.6, d: 0.3, stone: true },
      { x: 0, y: 0.7, z: -25.2, w: 1.6, h: 1.4, d: 0.2 },
      { x: 0, y: 1.75, z: -26.0, w: 2.6, h: 0.3, d: 1.8, weak: true },
      { x: 0, y: 2.2, z: -26.0, w: 1.2, h: 0.6, d: 1.2, stone: true },
      { x: 2.9, y: 1.2, z: -26.0, w: 0.4, h: 2.4, d: 0.4, weak: true },
      { x: 4.3, y: 1.2, z: -26.0, w: 0.4, h: 2.4, d: 0.4 },
      { x: 3.6, y: 2.55, z: -26.0, w: 2.0, h: 0.3, d: 1.2 },
    ],
    monsters: [{ x: 0, z: -26.1, kind: 'grunt' }, { x: 0, y: 2.5, z: -26.0, kind: 'grunt' }, { x: 3.6, y: 2.7, z: -26.0, kind: 'grunt' }],
  },
  {
    name: '도미노 숲', par: 4, clear: [[-2, 0.46], [-4, 0.34], [4, 0.52], [10, 0.43]],
    blocks: [
      { x: -1.6, y: 1.6, z: -22.0, w: 0.5, h: 3.2, d: 0.5, weak: true }, { x: -1.6, y: 3.55, z: -22.0, w: 0.7, h: 0.7, d: 0.7, stone: true },
      { x: -0.6, y: 1.6, z: -24.2, w: 0.5, h: 3.2, d: 0.5 }, { x: -0.6, y: 3.55, z: -24.2, w: 0.7, h: 0.7, d: 0.7, stone: true },
      { x: 0.4, y: 1.6, z: -26.4, w: 0.5, h: 3.2, d: 0.5 }, { x: 0.4, y: 3.55, z: -26.4, w: 0.7, h: 0.7, d: 0.7, stone: true },
      { x: 1.4, y: 1.6, z: -28.6, w: 0.5, h: 3.2, d: 0.5 }, { x: 1.4, y: 3.55, z: -28.6, w: 0.7, h: 0.7, d: 0.7, stone: true },
      { x: 4.8, y: 0.5, z: -24.0, w: 1.0, h: 1.0, d: 1.0 },
    ],
    monsters: [
      { x: -1.1, z: -23.2, kind: 'grunt' }, { x: -0.1, z: -25.4, kind: 'grunt' }, { x: 0.9, z: -27.6, kind: 'grunt' },
      { x: 1.6, z: -30.0, kind: 'brute' }, { x: 4.8, y: 1.0, z: -24.0, kind: 'grunt' },
    ],
  },
  {
    name: '높은 둥지', par: 3, clear: [[-1, 0.52], [-14, 0.43], [8, 0.52]],
    blocks: [
      { x: -0.8, y: 1.0, z: -26.2, w: 0.35, h: 2.0, d: 0.35 }, { x: 0.8, y: 1.0, z: -26.2, w: 0.35, h: 2.0, d: 0.35 },
      { x: -0.8, y: 1.0, z: -27.8, w: 0.35, h: 2.0, d: 0.35 }, { x: 0.8, y: 1.0, z: -27.8, w: 0.35, h: 2.0, d: 0.35 },
      { x: 0, y: 2.15, z: -27.0, w: 2.2, h: 0.3, d: 2.2 },
      { x: -0.7, y: 3.3, z: -26.3, w: 0.3, h: 2.0, d: 0.3, weak: true }, { x: 0.7, y: 3.3, z: -26.3, w: 0.3, h: 2.0, d: 0.3 },
      { x: -0.7, y: 3.3, z: -27.7, w: 0.3, h: 2.0, d: 0.3 }, { x: 0.7, y: 3.3, z: -27.7, w: 0.3, h: 2.0, d: 0.3 },
      { x: 0, y: 4.45, z: -27.0, w: 1.9, h: 0.3, d: 1.9 },
      { x: 0, y: 0.6, z: -25.7, w: 2.4, h: 1.2, d: 0.4, stone: true },
      { x: -5.0, y: 0.5, z: -23.0, w: 0.8, h: 1.0, d: 0.8, stone: true },
      { x: 5.2, y: 0.7, z: -29.0, w: 1.8, h: 1.4, d: 0.3 },
    ],
    monsters: [
      { x: 0, y: 4.6, z: -27.0, kind: 'brute' }, { x: 0, y: 2.3, z: -27.0, kind: 'grunt' }, { x: 0, z: -27.0, kind: 'grunt' },
      { x: -5.0, y: 1.0, z: -23.0, kind: 'grunt' }, { x: 5.2, z: -29.8, kind: 'grunt' },
    ],
  },
  {
    name: '이중 성벽', par: 4, clear: [[-5, 0.43], [7, 0.46], [-1, 0.4], [8, 0.4]],
    blocks: [
      { x: -3.0, y: 1.1, z: -21.5, w: 3.0, h: 2.2, d: 0.6, stone: true },
      { x: 0, y: 1.1, z: -21.5, w: 3.0, h: 2.2, d: 0.6, stone: true },
      { x: 3.0, y: 1.1, z: -21.5, w: 3.0, h: 2.2, d: 0.6, stone: true },
      { x: -3.6, y: 1.3, z: -27.0, w: 0.35, h: 2.6, d: 0.35, weak: true }, { x: -2.4, y: 1.3, z: -27.0, w: 0.35, h: 2.6, d: 0.35 },
      { x: -3.0, y: 2.75, z: -27.0, w: 1.8, h: 0.3, d: 1.0 },
      { x: 2.4, y: 1.3, z: -27.0, w: 0.35, h: 2.6, d: 0.35 }, { x: 3.6, y: 1.3, z: -27.0, w: 0.35, h: 2.6, d: 0.35, weak: true },
      { x: 3.0, y: 2.75, z: -27.0, w: 1.8, h: 0.3, d: 1.0 },
    ],
    monsters: [
      { x: 3.5, y: 2.2, z: -21.5, kind: 'grunt' }, { x: 0, z: -25.5, kind: 'brute' }, { x: -1.6, z: -24.0, kind: 'grunt' },
      { x: -3.0, y: 2.9, z: -27.0, kind: 'grunt' }, { x: 3.0, y: 2.9, z: -27.0, kind: 'grunt' },
    ],
  },
  {
    name: '오우거 왕의 성채', par: 4, clear: [[6, 0.61], [-11, 0.46], [-8, 0.43], [2, 0.4]],
    blocks: [
      { x: -1.0, y: 0.8, z: -30.0, w: 0.4, h: 1.6, d: 2.0, stone: true },
      { x: 1.0, y: 0.8, z: -30.0, w: 0.4, h: 1.6, d: 2.0, stone: true },
      { x: 0, y: 0.8, z: -30.85, w: 1.6, h: 1.6, d: 0.3, stone: true },
      { x: 0, y: 1.75, z: -30.0, w: 2.6, h: 0.3, d: 2.0, weak: true },
      { x: 0, y: 2.25, z: -30.0, w: 1.4, h: 0.7, d: 1.4, stone: true },
      { x: -2.4, y: 1.8, z: -29.5, w: 0.5, h: 3.6, d: 0.5 }, { x: -2.4, y: 3.95, z: -29.5, w: 0.7, h: 0.7, d: 0.7, stone: true },
      { x: 2.4, y: 1.8, z: -29.5, w: 0.5, h: 3.6, d: 0.5 }, { x: 2.4, y: 3.95, z: -29.5, w: 0.7, h: 0.7, d: 0.7, stone: true },
      { x: -2.0, y: 0.5, z: -24.0, w: 2.2, h: 1.0, d: 0.4 }, { x: 2.0, y: 0.5, z: -24.0, w: 2.2, h: 1.0, d: 0.4 },
      { x: -4.6, y: 1.0, z: -26.0, w: 0.35, h: 2.0, d: 0.35, weak: true }, { x: -3.4, y: 1.0, z: -26.0, w: 0.35, h: 2.0, d: 0.35 },
      { x: -4.0, y: 2.15, z: -26.0, w: 1.8, h: 0.3, d: 1.0 },
    ],
    monsters: [
      { x: 0, z: -30.1, kind: 'brute' }, { x: 0, y: 2.6, z: -30.0, kind: 'grunt' },
      { x: -2.0, z: -24.8, kind: 'grunt' }, { x: 2.0, z: -24.8, kind: 'grunt' },
      { x: -4.0, y: 2.3, z: -26.0, kind: 'grunt' }, { x: 2.4, y: 4.3, z: -29.5, kind: 'grunt' },
    ],
  },
];
if (typeof module !== 'undefined' && module.exports) module.exports = LEVELS; else root.LEVELS = LEVELS;
})(typeof window !== 'undefined' ? window : globalThis);
