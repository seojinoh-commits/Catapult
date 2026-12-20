// PROTOTYPE - NOT FOR PRODUCTION
// Question: 킥(강화로 물리가 바뀌는 탄 + 강화 도박)을 넣으면 앵그리버드와 다른 맛이 나는가?
// Date: 2026-12-20
// The five hand-made fortresses, in metres (ground top is y = 0, x grows toward the fortress).
// blocks: wood boxes by centre; weak: the cracked, glowing weak point. monsters: by foot position.
// par: ignitions for three stars (sapper). plan: a recorded clear, devices per ignition. clear: a recorded clear, [angle in degrees, pull 0..1] per shot.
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
    plan: [[{type:"keg",block:0}]],
  },
  {
    name: '두 층 망루',
    par: 1,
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
    plan: [[{type:"keg",block:0},{type:"ram",block:2}]],
  },
  {
    name: '쌍둥이 탑',
    par: 1,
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
    plan: [[{type:"weight",x:10,y:7},{type:"keg",block:4}]],
  },
  {
    name: '오우거 망루',
    par: 1,
    blocks: [
      { x: 8.6, y: 0.9, w: 0.35, h: 1.8, weak: true },
      { x: 10.4, y: 0.9, w: 0.35, h: 1.8 },
      { x: 9.5, y: 1.95, w: 2.2, h: 0.3 },
      { x: 8.8, y: 2.85, w: 0.3, h: 1.5 },
      { x: 10.2, y: 2.85, w: 0.3, h: 1.5 },
      { x: 9.5, y: 3.75, w: 1.8, h: 0.3 },
      { x: 9.0, y: 4.5, w: 0.3, h: 1.2 },
      { x: 10.0, y: 4.5, w: 0.3, h: 1.2 },
      { x: 9.5, y: 5.25, w: 1.4, h: 0.3 },
    ],
    monsters: [
      { x: 9.5, y: 2.1, kind: 'brute' }, { x: 9.5, y: 3.9, kind: 'grunt' }, { x: 9.5, y: 5.4, kind: 'grunt' },
      { x: 6.6, kind: 'grunt' }, { x: 7.4, kind: 'grunt' },
    ],
    clear: [[8, 0.64]],
    plan: [[{type:"keg",block:1}]],
  },
  {
    name: '봉인 성벽',
    par: 2,
    blocks: [
      { x: 7.0, y: 0.3, w: 0.6, h: 0.6 },
      { x: 7.0, y: 0.9, w: 0.6, h: 0.6 },
      { x: 7.0, y: 1.5, w: 0.6, h: 0.6 },
      { x: 8.2, y: 1.2, w: 0.35, h: 2.4, weak: true },
      { x: 9.4, y: 1.2, w: 0.35, h: 2.4 },
      { x: 8.8, y: 2.55, w: 1.7, h: 0.3 },
      { x: 10.5, y: 1.2, w: 0.35, h: 2.4 },
      { x: 9.95, y: 2.825, w: 1.5, h: 0.25 },
      { x: 11.3, y: 1.5, w: 0.35, h: 3.0, weak: true },
      { x: 12.5, y: 1.5, w: 0.35, h: 3.0 },
      { x: 11.9, y: 3.15, w: 1.7, h: 0.3 },
    ],
    monsters: [
      { x: 8.8, kind: 'brute' }, { x: 8.8, y: 2.7, kind: 'grunt' }, { x: 11.9, y: 3.3, kind: 'grunt' },
      { x: 11.9, kind: 'brute' }, { x: 7.0, y: 1.8, kind: 'grunt' }, { x: 6.0, kind: 'grunt' },
    ],
    clear: [[8, 0.88], [28, 0.38]],
    plan: [[{type:"keg",block:0},{type:"ram",block:3}],[{type:"keg",block:2},{type:"keg",block:6}]],
  },
];
if (typeof module !== 'undefined' && module.exports) module.exports = LEVELS; else root.LEVELS = LEVELS;
})(typeof window !== 'undefined' ? window : globalThis);
