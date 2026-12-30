import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { C, clamp, hold, keys, lerp, outBack, outCubic, seg, smooth, stepAt } from '../../ease';
import { col, hop, pop, type Kit, type V3 } from '../../kit';
import type { Program, SegmentScene, Step, Watch } from '../../segment';
import { board, egg, EGG_Y, fall, tint, tray } from './props';

/* ---------- 1 · a chat that never runs out of room ---------- */
const RUSH = 16.6;
function chat(k: Kit): Beat {
  const g = new THREE.Group(), PX = -2.4;
  const body = k.box(8, 10.6, 0.9, C.plum, 0.4), screen = k.box(7.2, 9.4, 0.3, C.paper, 0.14);
  body.position.set(PX, 5.4, 0);
  screen.position.set(PX, 5.4, 0.42);
  g.add(body, screen);
  const WORDS = ['ha ha', 'on my way', 'yes!', 'see you', 'nice', 'who? me?'];
  const bubble = (s: string, i: number) => { const b = k.block(1.5 + s.length * 0.52, 1.35, 0.7, i % 2 ? C.teal : C.ochre, s, 1.25, i % 2 ? C.cream : C.ink); g.add(b.g); return { ...b, side: i % 2 ? 1 : -1, w: 1.5 + s.length * 0.52 }; };
  const pool = WORDS.map(bubble);
  const said = [['hi!', 9], ['lunch?', 10.4], ['yes!', 11.8]].map(([s, a], i) => ({ ...bubble(s as string, i), at: a as number }));
  const counts = [0, 1, 2, 3, 40, 95, 160, 235, 310, 395, 480, 570, 655, 740, 820, 885, 940, 980, 1000];
  const total = board(k, counts.map(String), C.rust, 5, 2.6);
  const label = k.tag('messages', 1.4, C.rust);
  g.add(total.g, label);
  /** How many bubbles have streamed by. */
  const flow = (t: number) => (t < 7.4 ? 0.2 + Math.max(0, t - 0.5) * 0.9 : t < RUSH ? 0 : outCubic(seg(t, RUSH, 21)) * 26 + Math.max(0, t - 21) * 0.35);
  const place = (b: { g: THREE.Group; side: number; w: number }, r: number, wipe: number) => {
    b.g.visible = r > -0.95 && r < 5.2 && wipe < 1;
    if (!b.g.visible) return;
    const into = smooth(clamp(r + 1)), out = smooth(seg(r, 4.4, 5.2));
    b.g.position.set(PX + b.side * (3.35 - b.w / 2) + wipe * 9, 1.75 + Math.max(0, r) * 1.62, 1 + (1 - into) * 5);
    b.g.scale.setScalar(Math.max(0.001, into * (1 - out)));
  };
  return {
    from: 0, to: 24, g,
    focus: (t) => track(t, [[7.4, [PX, 5, 1]], [9, [PX - 2, 1.8, 1.6]], [10.4, [PX + 2, 1.8, 1.6]], [11.8, [PX - 2, 1.8, 1.6]], [13.4, [5.2, 5.2, 0.6]], [16.6, [PX, 1.8, 1.6]], [18, null], [21.4, [5.2, 5.2, 0.6]]]),
    update(t) {
      g.position.y += lerp(-11, 0, smooth(seg(t, 0.1, 0.9))) * (t < 1 ? 1 : 0);
      const s = flow(t), wipe = t < RUSH ? smooth(seg(t, 7.4, 8.2)) : 0;
      pool.forEach((b, i) => {
        // bubble i shows message i, i+6, i+12 ... whichever is on the screen now
        const m = i + 6 * Math.floor((s - i) / 6);
        const r = s - 1 - m;
        const real = m >= 0 && s - i >= 0;
        place(b, real ? r : -1, t >= 8.2 && t < RUSH ? 1 : wipe);
      });
      said.forEach((b, i) => {
        const newer = said.reduce((n, o, j) => n + (j > i ? smooth(seg(t, o.at, o.at + 0.5)) : 0), 0);
        const r = seg(t, b.at, b.at + 0.5) - 1 + newer + (t > RUSH ? s : 0);
        place(b, t > b.at ? r : -1, 0);
      });
      const n = t < 9 ? 0 : t < 10.4 ? 1 : t < 11.8 ? 2 : t < RUSH ? 3 : counts[Math.min(18, 3 + Math.floor(seg(t, RUSH, 21) * 15.01))]!;
      total.show(String(n));
      total.g.visible = t > 7.8;
      total.g.position.set(5.2, fall(t, 7.8, 15, 5.2) + Math.sin(t * 2) * 0.08, 0);
      pop(label, t, 8.6, 23.4);
      label.position.set(5.2, 3, 0.8);
    },
  };
}

/* ---------- 2 · growing: a tray twice as big ---------- */
const VALUES = ['5', '2', '9', '4', '7'];
const PUT = [35.8, 38.8, 49.6, 52.6, 64.6];
const TRAYS = [
  { n: 2, born: 25.8, swap: 0, gone: 48.4 },
  { n: 4, born: 43.8, swap: 48.2, gone: 63.4 },
  { n: 8, born: 57.4, swap: 63.2, gone: Infinity },
];
const COPY = [[45.6, 46.7], [59, 59.9, 60.8, 61.7]];
const SX = -7.7, BACK = -4.4, FRONT = 1;
function growing(k: Kit): Beat {
  const g = new THREE.Group();
  const trays = TRAYS.map((s, i) => { const o = tray(k, s.n, [C.deep, C.teal, C.plum][i]!); g.add(o); return { ...s, o }; });
  const zOf = (i: number, t: number) => (i === 0 ? FRONT : lerp(BACK, FRONT, smooth(seg(t, TRAYS[i]!.swap, TRAYS[i]!.swap + 0.9))));
  const eggs = VALUES.map((v, i) => { const e = egg(k, v); g.add(e.g); return { ...e, i, home: i < 2 ? 0 : i < 4 ? 1 : 2, come: [34, 37.4, 40.6, 51.2, 54.6][i]! }; });
  const full = [k.tag('full!', 1.6, C.rust), k.tag('full!', 1.6, C.rust)];
  const x2 = [k.tag('2 × 2 = 4', 1.6, C.teal), k.tag('2 × 4 = 8', 1.6, C.plum)];
  const spare = k.tag('room to spare', 1.6, C.sage);
  g.add(...full, ...x2, spare);
  const X = (i: number) => SX + i * 2.2;
  return {
    from: 24, to: 76, g,
    focus: (t) => {
      for (const [c, times] of COPY.entries()) { const s = stepAt(t, times); if (s >= 0 && t < times[times.length - 1]! + 1) return [X(s), 4.2, BACK]; }
      const p = stepAt(t, PUT);
      if (p >= 0 && t < PUT[p]! + 0.9) return [X(p), 3.2, FRONT + 1];
      return track(t, [[25.8, [X(0), 1.2, 2]], [27.4, null], [34, [X(0), 6.6, 1]], [35.8, null], [37.4, [X(1), 6.6, 1]], [38.8, null], [40.6, [X(2), 6.6, 1]], [41.8, [X(1), 2.4, 2]], [43.8, [X(1), 1.4, BACK]], [45.6, null], [48, [X(3), 1.4, 1]], [49.6, null], [51.2, [X(3), 6.6, 1]], [52.6, null], [54.6, [X(4), 6.6, 1]], [55.6, [X(3), 2.4, 2]], [57.4, [X(4), 1.4, BACK]], [59, null], [63, [X(6), 1.4, 1]], [64.6, null], [68, [X(6), 1.4, 2]], [70, [X(4), 3, 2]], [72, null]]) as V3 | null;
    },
    update(t) {
      trays.forEach((s, i) => {
        s.o.visible = t > s.born && t < s.gone + 1;
        s.o.position.set(SX, lerp(-3, 0, outBack(seg(t, s.born, s.born + 0.9))) - 7 * smooth(seg(t, s.gone, s.gone + 1)), zOf(i, t));
      });
      eggs.forEach((e) => {
        const land = seg(t, PUT[e.i]!, PUT[e.i]! + 0.6);
        e.g.visible = t > e.come;
        let z = zOf(e.home, t), y = EGG_Y, up = 0;
        for (let c = e.home; c < 2; c++) {
          const at = COPY[c]![e.i];
          if (at === undefined || t < at) continue;
          const p = smooth(seg(t, at, at + 0.75));
          z = lerp(FRONT, zOf(c + 1, t), p);
          up = Math.sin(Math.PI * p) * 2.2;
        }
        if (land < 1) y = lerp(6.6 + Math.sin(t * 2.4) * 0.15, EGG_Y, land * land);
        const slide = 1 - outCubic(seg(t, e.come, e.come + 0.7));
        e.g.position.set(X(e.i) + slide * 2, y + up + Math.sin(t * 1.7 - e.i * 0.6) * 0.03, (land > 0 ? z : FRONT) + slide * 9);
        const hop = Math.sin(Math.PI * seg(t, PUT[e.i]! + 0.55, PUT[e.i]! + 0.95));
        e.g.scale.set(1 + hop * 0.12, 1 - hop * 0.16, 1 + hop * 0.12);
        tint(e.mat, C.ochre, C.teal, 1 - smooth(seg(t, PUT[e.i]! + 0.9, PUT[e.i]! + 1.8)));
      });
      full.forEach((o, i) => { pop(o, t, [41.8, 55.6][i]!, [43.6, 57.2][i]!); o.position.set(X([0.2, 1][i]!), 5.1, 1); });
      x2.forEach((o, i) => { pop(o, t, [43.9, 57.5][i]!, [48, 63][i]!); o.position.set(X([4.6, 6][i]!), [5, 5.6][i]!, BACK); });
      pop(spare, t, 66.4, 75.4);
      spare.position.set(X(6.3), 5 + Math.sin(t * 2) * 0.12, 1);
    },
  };
}

/* ---------- 3 · what the copies cost on average ---------- */
const N = 16, BH = 0.56;
const COSTS = Array.from({ length: N }, (_, i) => ([3, 5, 9].includes(i + 1) ? i + 1 : 1));
const SUM = COSTS.map((_, i) => COSTS.slice(0, i + 1).reduce((a, b) => a + b, 0));
/** When append number i+1 happens. The first five are walked through, the rest run. */
const BAR = Array.from({ length: N }, (_, i) => (i < 2 ? 83 + i * 1.4 : i === 2 ? 86 : i < 8 ? 89 + (i - 3) * 0.75 : 92.9 + (i - 8) * 0.75));
const LEVEL = 101.6, SLOW = 113.6;
function average(k: Kit): Beat {
  const g = new THREE.Group(), X = (i: number) => (i - (N - 1) / 2) * 1.16;
  const base = k.box(N * 1.16 + 0.6, 0.6, 1.7, C.deep, 0.22);
  base.position.set(0, 0.3, 2);
  const mob = k.mob(k.rounded(1.02, BH - 0.03, 1.1, 0.12), 30);
  const stairs = k.mob(k.rounded(1.02, BH - 0.03, 1.1, 0.12), 136);
  const total = board(k, ['total 0', ...SUM.map((s) => `total ${s}`)], C.teal, 6.4, 2);
  const bad = board(k, ['136 steps'], C.rust, 6.4, 2), good = board(k, ['30 steps'], C.teal, 6.4, 2);
  bad.show('136 steps');
  good.show('30 steps');
  const each = k.tag('fewer than 2 each', 1.5, C.sage);
  const verdict = k.plaque('O(1)', 'on average', C.sage);
  g.add(base, mob.m, stairs.m, total.g, bad.g, good.g, each, verdict);
  const K = new THREE.Color();
  // brick b: column i, height j, and its level place
  const bricks = COSTS.flatMap((c, i) => Array.from({ length: c }, (_, j) => ({ i, j, extra: j > 0 })));
  const free = COSTS.flatMap((c, i) => (c < 2 ? [i] : [])).slice(0, bricks.filter((b) => b.j > 1).length);
  let n = 0;
  const home = bricks.map((b) => (b.j < 2 ? { i: b.i, j: b.j, n: -1 } : { i: free[n]!, j: 1, n: n++ }));
  return {
    from: 76, to: 126, g,
    focus: (t) => {
      const i = stepAt(t, BAR);
      if (i >= 0 && t < 98.6) return [X(i), 0.8 + COSTS[i]! * BH, 2.6];
      return track(t, [[81.4, [0, 0.8, 3]], [83, null], [99, [0, 8.4, 0]], [106.4, [0, 2.4, 2.6]], [109, null], [SLOW + 1.6, [4, 4, -2]], [118, null]]);
    },
    update(t) {
      const lv = seg(t, LEVEL, LEVEL + 3.6);
      bricks.forEach((b, q) => {
        const a = BAR[b.i]! + (b.j ? 0.25 + (b.j - 1) * 0.07 : 0), h = home[q]!;
        const y = 0.9 + b.j * BH, show = t > a;
        const p = h.n < 0 ? 0 : smooth(clamp(lv * 2.4 - (1 - h.n / 11) * 1.4));
        const y1 = lerp(fall(t, a, 12, y, 0.55), 0.9 + h.j * BH, p) + Math.sin(Math.PI * p) * 2.4;
        K.copy(col(b.extra ? C.rust : C.teal)).lerp(col(C.sage), smooth(seg(t, LEVEL + 3.2, LEVEL + 4.2)));
        const wave = t > 97 ? Math.sin(t * 2 - lerp(b.i, h.i, p) * 0.5) * 0.04 : 0;
        mob.put(q, lerp(X(b.i), X(h.i), p), y1 + wave, 2, show ? 1 : 0, undefined, K);
      });
      mob.flush();
      let q = 0;
      for (let i = 0; i < N; i++) for (let j = 0; j <= i; j++, q++) {
        const a = SLOW + i * 0.16 + j * 0.03;
        K.copy(col(C.rust)).lerp(col(C.blush), (j % 2) * 0.35);
        stairs.put(q, X(i), lerp(14, 0.28 + j * BH, outCubic(seg(t, a, a + 0.5))), -2.4, t > a ? 1 : 0, undefined, K);
      }
      stairs.flush();
      base.visible = t > 75.6;
      base.position.y = lerp(-1, 0.3, smooth(seg(t, 75.6, 76.8)));
      const s = stepAt(t, BAR);
      total.show(s < 0 ? 'total 0' : `total ${SUM[s]}`);
      total.g.visible = t > 78 && t < 106;
      total.g.position.set(-4, fall(t, 78, 15, 7.3) + 8 * smooth(seg(t, 105, 106)), 0);
      pop(each, t, 106.4, 112.6);
      each.position.set(0, 4.2, 3);
      verdict.visible = t > 108 && t < 114;
      verdict.position.set(5.5, fall(t, 108, 14, 3.4) - 9 * smooth(seg(t, 112.6, 113.6)), -1.4);
      bad.g.visible = t > 117;
      bad.g.position.set(-4.4, fall(t, 117, 15, 6.6), -1.4);
      good.g.visible = t > 118.6;
      good.g.position.set(-4.4, fall(t, 118.6, 15, 3.6), 0.6);
    },
  };
}

/* ---------- 4 · the end is cheap, the front is not ---------- */
/** Slot of each egg over time. */
const ROLL: { v: string; path: [number, number][] }[] = [
  { v: '5', path: [[0, 0]] },
  { v: '2', path: [[0, 1], [140.1, 2], [150.4, 1]] },
  { v: '9', path: [[0, 2], [139.7, 3], [150.8, 2]] },
  { v: '4', path: [[0, 3], [139.3, 4], [151.2, 3]] },
  { v: '7', path: [[0, 4], [138.9, 5], [151.6, 4]] },
];
function ends(k: Kit): Beat {
  const g = new THREE.Group(), X = (i: number) => -7.7 + i * 2.2;
  const base = tray(k, 8, C.plum);
  base.position.x = -7.7;
  const eggs = ROLL.map((r) => { const e = egg(k, r.v); g.add(e.g); return { ...e, ...r }; });
  const one = egg(k, '1', C.teal, C.cream), eight = egg(k, '8', C.teal, C.cream);
  const cheap = k.tag('1 step', 1.6, C.sage), dear = k.tag('4 eggs roll along', 1.6, C.rust), dear2 = k.tag('5 eggs roll back', 1.6, C.rust);
  g.add(base, one.g, eight.g, cheap, dear, dear2);
  return {
    from: 126, to: 158, g,
    focus: (t) => track(t, [[128.4, [X(0), 3.4, 1]], [130, [X(5), 5, 1]], [132.4, [X(5), 3.4, 1]], [134.6, null], [138.4, [X(1), 6, 1]], [140.4, null], [142.8, [X(1), 3.4, 1]], [144.4, null], [149, [X(0), 4, 1]], [150.6, null], [153.4, [X(2), 3.4, 1]], [155, null]]),
    update(t) {
      base.position.y = lerp(-3, 0, outBack(seg(t, 126, 127)));
      eggs.forEach((e, i) => {
        const a = 127 + i * 0.25, s = keys(t, e.path, 0.8);
        const up = e.path.slice(1).reduce((m, [b]) => m + Math.sin(Math.PI * seg(t, b, b + 0.8)), 0);
        const out = e.v === '5' ? smooth(seg(t, 149.4, 150.5)) : 0;
        e.g.visible = t > a && out < 1;
        e.g.position.set(X(s) - out * 2, fall(t, a, 12, EGG_Y) + up * 1.1 + out * 3.4 + Math.sin(t * 1.7 - i * 0.6) * 0.03, out * 9);
        e.g.rotation.z = -up * 0.35;
        e.g.scale.setScalar(Math.max(0.001, 1 - out));
        tint(e.mat, C.ochre, C.rust, clamp(up) * 0.6);
      });
      const off = smooth(seg(t, 132.4, 133.6));
      one.g.visible = t > 130 && off < 1;
      one.g.position.set(X(5) + off * 4, fall(t, 130, 12, EGG_Y) + off * 5, off * 4);
      one.g.scale.setScalar(Math.max(0.001, 1 - off));
      const drop = seg(t, 140.6, 141.2), back = smooth(seg(t, 150, 150.8));
      eight.g.visible = t > 136.4;
      hop(eight.g, [X(1), t < 140.6 ? fall(t, 136.4, 13, 6.4) + Math.sin(t * 2.4) * 0.1 : lerp(6.4, EGG_Y, drop * drop), 0], [X(0), EGG_Y, 0], back, 0.8);
      pop(cheap, t, 130.8, 135.4);
      cheap.position.set(X(6), 5.4, 0);
      pop(dear, t, 139.2, 143.6);
      dear.position.set(X(5), 5.6, 0);
      pop(dear2, t, 151, 156.8);
      dear2.position.set(X(4), 5.6, 0);
    },
  };
}

/* ---------- 5 · a shopping basket, prices, and a hint of what comes next ---------- */
function basket(k: Kit): Beat {
  const g = new THREE.Group(), cart = new THREE.Group();
  const floor = k.box(9, 0.5, 5, C.deep, 0.2);
  floor.position.y = 1.2;
  cart.add(floor);
  for (const [y, z] of [[2.1, -2.4], [3.1, -2.4], [1.75, 2.4]] as const) { const r = k.box(9.2, 0.42, 0.34, C.rust, 0.14); r.position.set(0, y, z); cart.add(r); }
  for (const x of [-4.4, -1.5, 1.5, 4.4]) for (const z of [-2.4, 2.4]) { const h = z < 0 ? 2.6 : 1.1, r = k.box(0.36, h, 0.36, C.rust, 0.14); r.position.set(x, 0.9 + h / 2, z); cart.add(r); }
  const wheels = [[-3.4, 2], [3.4, 2], [-3.4, -2], [3.4, -2]].map(([x, z]) => { const w = k.mesh(k.geo('wheel', () => new THREE.CylinderGeometry(0.7, 0.7, 0.45, 24).rotateX(Math.PI / 2)), C.stone); w.position.set(x!, 0.65, z!); cart.add(w); return w; });
  const things = (['socks', 'tea', 'lamp'] as const).map((s, i) => { const b = k.block(2.6, 2.7, 2.4, [C.plum, C.sage, C.ochre][i]!, s, 1.5, i ? C.ink : C.cream); cart.add(b.g); return { ...b, at: 161.2 + i * 1.3, x: (i - 1) * 2.85 }; });
  g.add(cart);
  const prices = ([['O(1)*', 'add at the end', C.sage], ['O(1)', 'read any item', C.teal], ['O(n)', 'squeeze one in', C.rust]] as const).map(([a, b, c], i) => { const p = k.plaque(a, b, c); g.add(p); return { p, x: (i - 1) * 6.3, at: 171.2 + i * 1.3 }; });
  const plates = Array.from({ length: 6 }, (_, i) => { const p = k.lathe('plate', [[0.01, 0.12], [1.5, 0.12], [2.3, 0.5], [2.4, 0.62], [2.2, 0.62], [1.4, 0.3], [0.01, 0.3]], [C.cream, C.teal, C.blush][i % 3]!); g.add(p); return p; });
  return {
    from: 158, to: 188, g,
    focus: (t) => track(t, [[160.4, [0, 2.4, 2.6]], [161.2, [-2.9, 4.4, 1.2]], [162.5, [0, 4.4, 1.2]], [163.8, [2.9, 4.4, 1.2]], [165.6, [2.9, 4.4, 1.2]], [167.4, [0, 3.4, 2.6]], [169, null]]),
    update(t) {
      const inn = outCubic(seg(t, 157, 158.6)), out = smooth(seg(t, 169.6, 171.4));
      cart.visible = out < 1;
      cart.position.x = (1 - inn) * 26 + out * -32 + Math.sin(t * 1.3) * 0.15;
      wheels.forEach((w) => { w.rotation.z = -cart.position.x / 0.7; });
      things.forEach((b, i) => {
        b.g.visible = t > b.at;
        const last = i === 2 ? hold(t, 165.6, 167.4, 0.35) : 0;
        const p = seg(t, b.at, b.at + 0.8);
        b.g.position.set(b.x, 2.95 + Math.sin(Math.PI * p) * 3 + last * 0.9, 0.9 + (1 - smooth(p)) * 9);
        b.g.rotation.z = Math.sin(i * 2 + 1) * 0.05;
      });
      prices.forEach((p) => { p.p.visible = t > p.at; p.p.position.set(p.x, fall(t, p.at, 13, 0) - 7 * smooth(seg(t, 180.4, 181.4)), 0); p.p.rotation.y = Math.sin(t * 1.4 + p.x) * 0.09; });
      plates.forEach((p, i) => { const a = 181.6 + i * 0.75; p.visible = t > a; p.position.set(0, fall(t, a, 12, i * 0.62), 1); p.rotation.y = i * 1.3; });
    },
  };
}

const st = (at: number, line: number, x: string, used: string, room: string): Step => ({ at, line, watch: [['x', x], ['used', used], ['room', room]] });
const cost = (at: number, i: number): Step => ({ at, line: 8, watch: [['n', String(i + 1)], ['cost', String(COSTS[i])], ['total', String(SUM[i])]] });
const basketW = (n: string): Watch => [['basket', n]];
const program: Program[] = [
  {
    from: 0, to: 24, file: 'chat.py',
    code: ['chat = []', 'chat.append("hi!")', 'chat.append("lunch?")', 'chat.append("yes!")', 'print(len(chat), "messages")', '', '# a year later...', 'for n in range(997):', '    chat.append("ok")', 'print(len(chat), "messages")'],
    typing: [{ from: 4.9, to: 7.1, a: 1, b: 5 }, { from: 14.6, to: 15.8, a: 7, b: 10 }],
    steps: [
      { at: 7.4, line: 1, watch: [['chat', '0 items']] },
      { at: 9, line: 2, watch: [['chat', '1 item']] },
      { at: 10.4, line: 3, watch: [['chat', '2 items']] },
      { at: 11.8, line: 4, watch: [['chat', '3 items']] },
      { at: 13.4, line: 5, out: '3 messages' },
      { at: 15.9, line: 8 },
      { at: 16.6, line: 9, watch: [['chat', 'growing...']] },
      { at: 21.4, line: 10, out: '1000 messages', watch: [['chat', '1000 items']] },
    ],
  },
  {
    from: 24, to: 76, file: 'growing.py',
    code: ['room = [None] * 2', 'used = 0', '', 'def append(x):', '    global room, used', '    if used == len(room):  # full?', '        bigger = [None] * (2 * used)', '        for i in range(used):', '            bigger[i] = room[i]', '        room = bigger', '    room[used] = x', '    used += 1', '', 'for x in [5, 2, 9, 4, 7]: append(x)'],
    typing: [{ from: 24.2, to: 25.6, a: 1, b: 2 }, { from: 28.8, to: 33.8, a: 4, b: 14 }],
    steps: [
      { at: 25.8, line: 1, watch: [['room', '2 cups']] },
      { at: 27.4, line: 2, watch: [['used', '0'], ['room', '2 cups']] },
      st(34, 14, '5', '0', '2 cups'), st(34.9, 6, '5', '0', '2 cups'), st(35.8, 11, '5', '0', '2 cups'), st(36.6, 12, '5', '1', '2 cups'),
      st(37.4, 14, '2', '1', '2 cups'), st(38.8, 11, '2', '1', '2 cups'), st(39.6, 12, '2', '2', '2 cups'),
      st(40.6, 14, '9', '2', '2 cups'), st(41.8, 6, '9', '2', '2 cups'), st(43.8, 7, '9', '2', '2 cups'),
      ...COPY[0]!.map((a) => st(a, 9, '9', '2', '2 cups')),
      st(48, 10, '9', '2', '4 cups'), st(49.6, 11, '9', '2', '4 cups'), st(50.4, 12, '9', '3', '4 cups'),
      st(51.2, 14, '4', '3', '4 cups'), st(52.6, 11, '4', '3', '4 cups'), st(53.4, 12, '4', '4', '4 cups'),
      st(54.6, 14, '7', '4', '4 cups'), st(55.6, 6, '7', '4', '4 cups'), st(57.4, 7, '7', '4', '4 cups'),
      ...COPY[1]!.map((a) => st(a, 9, '7', '4', '4 cups')),
      st(63, 10, '7', '4', '8 cups'), st(64.6, 11, '7', '4', '8 cups'), st(65.4, 12, '7', '5', '8 cups'),
      { at: 68, line: 0, in: 'len(room)', out: '8' },
      { at: 70, line: 0, in: 'used', out: '5' },
    ],
  },
  {
    from: 76, to: 126, file: 'cost.py',
    code: ['room, used, total = 2, 0, 0', 'for n in range(1, 17):', '    cost = 1          # put it in', '    if used == room:  # full!', '        cost += used  # copy all', '        room *= 2', '    used += 1', '    total += cost', 'print(total, "steps")', 'print(total / 16, "each")', '', '# grow by just 1 every time?', 'slow = sum(range(1, 17))', 'print(slow, "steps")'],
    typing: [{ from: 76.2, to: 80.8, a: 1, b: 10 }, { from: 113.4, to: 114.8, a: 12, b: 14 }],
    steps: [
      { at: 81.4, line: 1, watch: [['n', '-'], ['cost', '-'], ['total', '0']] },
      cost(BAR[0]!, 0), cost(BAR[1]!, 1),
      { at: BAR[2]!, line: 5, watch: [['n', '3'], ['cost', '3'], ['total', '2']] },
      { at: BAR[2]! + 1.4, line: 8, watch: [['n', '3'], ['cost', '3'], ['total', '5']] },
      ...BAR.slice(3).map((a, i) => cost(a, i + 3)),
      { at: 99, line: 9, out: '30 steps', watch: [['n', '16'], ['total', '30']] },
      { at: 106.4, line: 10, out: '1.875 each', watch: [['n', '16'], ['total', '30']] },
      { at: 115.2, line: 13, watch: [['total', '30'], ['slow', '136']] },
      { at: 117, line: 14, out: '136 steps' },
    ],
  },
  {
    from: 126, to: 158, file: 'ends.py',
    code: ['nums = [5, 2, 9, 4, 7]', 'nums.append(1)', 'print(nums.pop())', '', '# squeeze 8 in near the front', 'nums.insert(1, 8)', 'print(nums)', '', '# take the first one out', 'print(nums.pop(0))', 'print(nums)'],
    typing: [{ from: 126.2, to: 128, a: 1, b: 3 }, { from: 135.8, to: 137.8, a: 5, b: 7 }, { from: 146, to: 148, a: 9, b: 11 }],
    steps: [
      { at: 128.4, line: 1, watch: [['nums', '5 items']] },
      { at: 130, line: 2, watch: [['nums', '6 items'], ['moved', '0']] },
      { at: 132.4, line: 3, out: '1', watch: [['nums', '5 items'], ['moved', '0']] },
      { at: 138.4, line: 6, watch: [['nums', '6 items'], ['moved', '4']] },
      { at: 142.8, line: 7, out: '[5, 8, 2, 9, 4, 7]' },
      { at: 149, line: 10, out: '5', watch: [['nums', '5 items'], ['moved', '5']] },
      { at: 153.4, line: 11, out: '[8, 2, 9, 4, 7]' },
    ],
  },
  {
    from: 158, to: 188, file: 'basket.py',
    code: ['basket = []', 'basket.append("socks")', 'basket.append("tea")', 'basket.append("lamp")', 'print(basket[-1])  # the last one', 'print(len(basket), "things")'],
    typing: [{ from: 158.2, to: 160.2, a: 1, b: 6 }],
    steps: [
      { at: 160.4, line: 1, watch: basketW('0 things') },
      { at: 161.2, line: 2, watch: basketW('1 thing') },
      { at: 162.5, line: 3, watch: basketW('2 things') },
      { at: 163.8, line: 4, watch: basketW('3 things') },
      { at: 165.6, line: 5, out: 'lamp' },
      { at: 167.4, line: 6, out: '3 things' },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 23.6, 'A chat that never fills up'],
    [24.4, 75.6, 'Full? Get a bigger tray'],
    [76.4, 112.8, 'Is all that copying slow?'],
    [113.2, 125.6, 'Why double, not plus one?'],
    [126.4, 157.6, 'Cheap end, costly front'],
    [158.4, 170.4, 'Lists that grow with you'],
    [170.8, 187.4, 'What growing costs'],
  ],
  captions: [
    [4.8, 7.2, 'A chat can hold [o:any number] of messages.'],
    [7.4, 10.2, 'A new one starts [t:completely empty].'],
    [10.4, 13.2, 'Every message is added [o:at the end].'],
    [13.4, 16.4, 'Three messages. But chats go on...'],
    [16.6, 21.2, '...and on. The list just [t:keeps growing].'],
    [21.4, 23.8, 'Who kept room for [r:1000]?'],
    [24.4, 28.6, 'Nobody! It starts small: [o:two cups].'],
    [28.8, 33.8, 'A [t:dynamic array] counts how many cups are used.'],
    [34, 37.2, 'Is it full? No. So 5 goes [s:right in].'],
    [37.4, 40.4, 'And 2 takes the second cup.'],
    [40.6, 43.6, 'Now 9 arrives, and there is [r:no cup left].'],
    [43.8, 47.8, 'So: fetch a tray [t:twice as big], and copy across.'],
    [48, 51, 'The old tray goes. 9 finds its place.'],
    [51.2, 54.4, '4 is easy: [s:no copying] this time.'],
    [54.6, 58.8, '7 finds it full again. [p:Double it]: 8 cups.'],
    [59, 62.8, 'Same cup number, bigger tray.'],
    [63, 67.6, '7 lands, and three cups are [s:still free].'],
    [67.8, 71.8, '8 cups, 5 used. You only ever see the 5.'],
    [72, 75.6, 'Python lists do [t:just this] behind the scenes.'],
    [76.4, 81, 'Copying is work. So let us [o:count the steps].'],
    [81.4, 85.8, 'With room to spare, an append is [t:1 step].'],
    [86, 88.8, 'When it is full: 2 copies, plus 1. [r:Three]!'],
    [89, 92.7, 'The towers are tall, but [s:rare].'],
    [92.9, 98.8, 'And each one buys a [t:longer] quiet stretch.'],
    [99, 101.4, '30 steps for 16 appends.'],
    [101.6, 106.2, 'Now share the tall towers out [s:evenly]...'],
    [106.4, 112.6, 'Under 2 each! On average, append is [s:O(1)].'],
    [113.2, 116.8, 'What if we added only [r:one cup] each time?'],
    [117, 121, 'Then [r:every] append copies everything: 136.'],
    [121.2, 125.6, 'Doubling looks greedy, but it [s:saves work].'],
    [126.4, 129.8, 'Where you add or remove matters too.'],
    [130, 135.4, 'At the end, append and pop take [s:one step].'],
    [135.8, 138.2, 'Near the front? Look out...'],
    [138.4, 142.6, 'Every egg behind it has to [r:roll along].'],
    [142.8, 145.8, 'More items, more rolling: [r:O(n)].'],
    [146, 150.2, 'pop(0) takes the first one out...'],
    [150.4, 157.6, '...and [r:all the others] shuffle back one cup.'],
    [158.4, 162.4, 'An online basket works this way:'],
    [162.6, 167.2, 'nobody asks how much you [t:plan to buy].'],
    [167.4, 170.6, 'Chats, photo rolls, playlists: the same.'],
    [171, 175.4, '* The star means: [s:on average].'],
    [175.6, 180.2, 'Quick to read, quick at the end.'],
    [180.6, 187.4, 'Only ever touch [o:the end], and you get a stack!'],
  ],
  shots: [
    [0, 0, 0.6, 5, 0, -26, 9, 35, 1.17],
    [5, 0, 0.6, 5, 0, -16, 12, 36, 1.17],
    [14, 0, 0.6, 5, 0, 12, 14, 36, 1.17],
    [23.4, 0, 0.6, 5, 0, 24, 11, 36, 1.17],
    [25.8, 1, -4.4, 2.8, 0, 24, 24, 27],
    [36, 1, -4.2, 3.6, 0, 10, 22, 28],
    [43, 1, -3, 3.1, -1, -4, 27, 33],
    [52, 1, -3, 3.3, -1, -14, 25, 33],
    [58, 1, 0, 3.4, -1, -6, 27, 38],
    [66, 1, 0, 3.4, 0, 10, 23, 38],
    [75.4, 1, 0, 3.4, 0, 18, 20, 37],
    [77.9, 2, 0, 4.4, 0.6, 22, 16, 38],
    [90, 2, 0, 4.4, 0.6, 6, 15, 37],
    [101, 2, 0, 4.2, 0.6, -10, 17, 37],
    [112, 2, 0, 4.2, 0, 4, 17, 37],
    [118, 2, 0, 4.6, -0.6, 14, 17, 38],
    [125.4, 2, 0, 4.6, -0.6, 20, 18, 38],
    [127.8, 3, 0, 3.7, 0.4, 18, 20, 37],
    [138, 3, 0, 3.9, 0.4, 0, 18, 37],
    [148, 3, 0, 3.9, 0.4, -14, 20, 37],
    [157.4, 3, 0, 3.7, 0.4, -4, 18, 37],
    [159.7, 4, 0, 3.8, 0, -22, 19, 34],
    [169, 4, 0, 3.8, 0, 8, 15, 34],
    [173, 4, 0, 2.6, 0, 10, 12, 34],
    [180, 4, 0, 2.6, 0, -10, 15, 34],
    [188, 4, 0, 2.6, 0.6, 12, 20, 26],
  ],
  build: (ctx) => playBeats(ctx, [chat, growing, average, ends, basket]),
};
