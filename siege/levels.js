// PROTOTYPE - NOT FOR PRODUCTION
// Question: 유니콘 오버로드처럼 규칙을 짜 두고, 결과는 물리로 나오게 하면 "짠 게 딱 맞아떨어지는" 맛이 나는가?
// Date: 2026-12-20
// The hand-made fortresses, in metres (ground top is y = 0, x grows toward the fortress), on a
// landscape field: the camp is at the left (x < 4.4), fortresses stand around x = 13..19.
// blocks: wood boxes by centre; weak: the cracked, glowing weak point. monsters: by foot position.
// plan: a recorded winning plan, one entry per unit: rules as [condition, action] (siege.js ids).
(function (root) {
'use strict';
const S = 6.5; // shift of the portrait fortresses onto the landscape field
const sh = L => Object.assign({}, L, {
  blocks: L.blocks.map(b => Object.assign({}, b, { x: b.x + S })),
  monsters: L.monsters.map(m => Object.assign({}, m, { x: m.x + S })),
});
const LEVELS = [
  sh({
    name: '첫 요새',
    plan: [{"type": "cat", "rules": [["weak", "shootWeak"], ["weak", "rest"]]}, {"type": "cat", "rules": [["weak", "shootFront"], ["weak", "rest"]]}, {"type": "sap", "rules": [["always", "wait"], ["always", "kegWeak"]]}, {"type": "sap", "rules": [["weak", "kegWeak"], ["always", "kegWeak"]]}],
    blocks: [
      { x: 8.1, y: 1.1, w: 0.35, h: 2.2, weak: true },
      { x: 10.1, y: 1.1, w: 0.35, h: 2.2 },
      { x: 9.1, y: 2.4, w: 2.8, h: 0.4 },
      { x: 9.4, y: 3.0, w: 0.8, h: 0.8 },
    ],
    monsters: [{ x: 8.8, kind: 'grunt' }, { x: 9.5, kind: 'grunt' }],
  }),
  sh({
    name: '두 층 망루',
    plan: [{"type": "cat", "rules": [["weak", "shootWeak"], ["weak", "rest"]]}, {"type": "cat", "rules": [["weak", "shootFront"], ["weak", "rest"]]}, {"type": "sap", "rules": [["always", "wait"], ["always", "kegWeak"]]}, {"type": "sap", "rules": [["weak", "kegWeak"], ["always", "kegWeak"]]}],
    blocks: [
      { x: 8.3, y: 1.0, w: 0.35, h: 2.0, weak: true },
      { x: 10.5, y: 1.0, w: 0.35, h: 2.0 },
      { x: 9.4, y: 2.15, w: 2.7, h: 0.3 },
      { x: 8.6, y: 3.05, w: 0.3, h: 1.5 },
      { x: 10.2, y: 3.05, w: 0.3, h: 1.5 },
      { x: 9.4, y: 3.95, w: 2.3, h: 0.3 },
    ],
    monsters: [{ x: 9.4, y: 2.3, kind: 'grunt' }, { x: 9.4, kind: 'grunt' }, { x: 6.7, kind: 'grunt' }],
  }),
  sh({
    name: '오우거 망루',
    plan: [{"type": "cat", "rules": [["weak", "shootFront"], ["always", "shootFront"]]}, {"type": "cat", "rules": [["weak", "shootFront"], ["weak", "rest"]]}, {"type": "sap", "rules": [["weak", "wait"], ["weak", "kegWeak"]]}, {"type": "sap", "rules": [["weak", "retreat"], ["weak", "wait"]]}],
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
  }),
  sh({
    name: '봉인 성벽',
    plan: [{"type": "cat", "rules": [["weak", "rest"], ["always", "shootFront"]]}, {"type": "cat", "rules": [["always", "shootWeak"], ["always", "rest"]]}, {"type": "sap", "rules": [["weak", "kegWeak"], ["always", "kegWeak"]]}, {"type": "sap", "rules": [["always", "kegWeak"], ["always", "wait"]]}],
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
  }),
];
if (typeof module !== 'undefined' && module.exports) module.exports = LEVELS; else root.LEVELS = LEVELS;
})(typeof window !== 'undefined' ? window : globalThis);
