// PROTOTYPE - NOT FOR PRODUCTION
// Question: 한 발이 만족스럽고, 무너진 뒤 원인이 된 조각을 가리킬 수 있는가?
// Date: 2026-12-20
// The three hand-made fortresses, in metres (ground top is y = 0, x grows toward the fortress).
// blocks: wood boxes by centre; weak: the cracked, glowing weak point. monsters: by foot position.
// par: shots for three stars. clear: a recorded clear, [angle in degrees, pull 0..1] per shot.
(function (root) {
'use strict';
const LEVELS = [
  {
    name: '첫 요새',
    par: 1,
    blocks: [
      { x: 8.1, y: 1.1, w: 0.35, h: 2.2, weak: true },
      { x: 10.1, y: 1.1, w: 0.35, h: 2.2 },
      { x: 9.1, y: 2.4, w: 2.8, h: 0.4 },
      { x: 9.4, y: 3.0, w: 0.8, h: 0.8 },
    ],
    monsters: [{ x: 8.8, kind: 'grunt' }, { x: 9.5, kind: 'grunt' }],
    clear: [[6, 0.54]],
  },
  {
    name: '두 층 망루',
    par: 2,
    blocks: [
      { x: 8.3, y: 1.0, w: 0.35, h: 2.0, weak: true },
      { x: 10.5, y: 1.0, w: 0.35, h: 2.0 },
      { x: 9.4, y: 2.15, w: 2.7, h: 0.3 },
      { x: 8.6, y: 3.05, w: 0.3, h: 1.5 },
      { x: 10.2, y: 3.05, w: 0.3, h: 1.5 },
      { x: 9.4, y: 3.95, w: 2.3, h: 0.3 },
    ],
    monsters: [{ x: 9.4, y: 2.3, kind: 'grunt' }, { x: 9.4, kind: 'grunt' }, { x: 6.7, kind: 'grunt' }],
    clear: [[6, 0.5]],
  },
  {
    name: '쌍둥이 탑',
    par: 3,
    blocks: [
      { x: 7.4, y: 1.2, w: 0.35, h: 2.4, weak: true },
      { x: 8.6, y: 1.2, w: 0.35, h: 2.4 },
      { x: 8.0, y: 2.55, w: 1.7, h: 0.3 },
      { x: 9.7, y: 1.35, w: 0.35, h: 2.7 },
      { x: 9.15, y: 2.825, w: 1.6, h: 0.25 },
      { x: 10.7, y: 1.6, w: 0.35, h: 3.2, weak: true },
      { x: 12.1, y: 1.6, w: 0.35, h: 3.2 },
      { x: 11.4, y: 3.35, w: 1.8, h: 0.3 },
    ],
    monsters: [
      { x: 7.7, y: 2.7, kind: 'grunt' }, { x: 9.15, y: 2.95, kind: 'grunt' },
      { x: 11.4, kind: 'brute' }, { x: 11.4, y: 3.5, kind: 'grunt' }, { x: 6.1, kind: 'grunt' },
    ],
    clear: [[12, 0.94]],
  },
];
if (typeof module !== 'undefined' && module.exports) module.exports = LEVELS; else root.LEVELS = LEVELS;
})(typeof window !== 'undefined' ? window : globalThis);
