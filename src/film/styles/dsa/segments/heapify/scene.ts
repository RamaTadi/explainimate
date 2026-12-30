import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { bounce, C, clamp, hold, lerp, outBack, rnd, seg, smooth, stepAt } from '../../ease';
import { col, pop, type Kit } from '../../kit';
import { flip } from '../../pieces';
import type { Program, SegmentScene, Step } from '../../segment';
import { twin, type Token } from '../heap-priority-queue/heapkit';

const MESSY = [9, 6, 8, 4, 3, 5, 1], READY = [1, 3, 5, 4, 6, 9, 8];

/* ---------- 1 · the overnight pile ---------- */
function orders(k: Kit): Beat {
  const g = new THREE.Group();
  const HUE = [C.rust, C.ochre, C.teal, C.plum, C.sage, C.blush, C.rust];
  const counter = k.box(18.6, 1.6, 4.6, C.deep, 0.3), awning = k.mob(k.rounded(1.86, 1.1, 2.6, 0.3), 10);
  const posts = [-8.8, 8.8].map((x) => { const p = k.box(0.5, 8.4, 0.5, C.deep, 0.16); p.position.set(x, 4.2, -2.6); g.add(p); return p; });
  const boxes = MESSY.map((n, i) => {
    const b = k.block(2.2, 2.2, 2.2, HUE[i]!, String(n), 1.9, i === 1 || i === 4 || i === 5 ? C.ink : C.cream), lid = k.box(2.34, 0.4, 2.34, C.paper, 0.14);
    lid.position.y = 1.12; b.g.add(lid); g.add(b.g);
    return { ...b, n };
  });
  const K = new THREE.Color();
  const late = k.tag('minutes left', 1.35, C.plum), first = k.tag('go first!', 1.45, C.sage), slow = k.tag('one by one?', 1.4, C.rust);
  late.position.set(-5.2, 6.2, 1.4); first.position.set(-6.6, 6.4, 1.4); slow.position.set(4.8, 6.2, 1.4);
  g.add(counter, awning.m, late, first, slow);
  const X = (i: number) => (i - 3) * 2.5;
  return {
    from: 0, to: 24, g,
    focus: (t) => track(t, [[8.2, [X(0), 3, 2.4]], [10, null], [15.4, [X(0), 3, 2.4]], [18, null], [18.6, [X(0), 3, 2.4]], [20.6, null]]),
    update(t) {
      counter.position.set(0, lerp(-1, 0.8, smooth(seg(t, -1.2, 0))), 0.6);
      posts.forEach((p) => { p.position.y = lerp(-4.4, 4.2, smooth(seg(t, -1.2, 0.2))); });
      for (let i = 0; i < 10; i++) { const p = outBack(seg(t, 0.2 + i * 0.07, 0.8 + i * 0.07)); awning.put(i, (i - 4.5) * 1.9, 8.5 + Math.sin(t * 1.8 - i * 0.6) * 0.06, -2, p, undefined, K.copy(col(i % 2 ? C.paper : C.rust))); }
      awning.flush();
      const go = seg(t, 15.4, 17.2);
      boxes.forEach((b, i) => {
        const a = 0.6 + i * 0.38, p = seg(t, a, a + 0.8), to = READY.indexOf(b.n), u = smooth(clamp(go * 1.5 - (i % 3) * 0.2)), up = Math.sin(Math.PI * u);
        const shuffle = hold(t, 10.4, 14.8, 0.4) * Math.sin(t * 5 + i * 2) * 0.06;
        b.g.visible = p > 0;
        b.g.position.set(lerp(X(i), X(to), u), lerp(12, 2.72, bounce(p)) + up * (1.4 + (i % 3) * 0.9) + Math.abs(shuffle), 1.1 + up * ((i % 2) * 2 - 1) * 1.2);
        b.g.rotation.z = (1 - p) * (rnd(i) - 0.5) * 3 + shuffle;
        b.g.rotation.y = lerp((rnd(i + 5) - 0.5) * 0.5, 0, smooth(seg(t, 14.6, 15.4))) + up * 0.6;
        const one = b.n === 1 ? hold(t, 18.6, 23.4, 0.4) : 0;
        b.g.position.y += one * (0.5 + Math.abs(Math.sin(t * 4)) * 0.3);
      });
      pop(late, t, 5.4, 10.2); pop(slow, t, 10.6, 14.8); pop(first, t, 18.8, 23.4);
    },
  };
}

/* ---------- 2 · sink the parents, last one first ---------- */
const TOK: Token[] = [
  { v: '9', path: [[23, 0], [63.6, 2], [68.4, 5]] }, { v: '6', path: [[23.1, 1], [55.4, 4]] }, { v: '8', path: [[23.2, 2], [48, 6]] },
  { v: '4', path: [[23.3, 3]] }, { v: '3', path: [[23.4, 4], [55.4, 1]] }, { v: '5', path: [[23.5, 5], [68.4, 2]] }, { v: '1', path: [[23.6, 6], [48, 2], [63.6, 0]] },
];
/** [parent index, looks at, swaps at, child index, words]. */
const SINKS: [number, number, number, number, string][] = [[2, 46.4, 48, 6, '1 < 8: swap'], [1, 53.4, 55.4, 4, '3 < 6: swap'], [0, 61.6, 63.6, 2, '1 < 9: swap'], [2, 66.4, 68.4, 5, '5 < 9: swap']];
/** When a part of the tree is finished, by slot. */
const SETTLED = [71, 57.4, 71, 39.2, 39.5, 39.8, 40.1];
function build(k: Kit): Beat {
  const g = new THREE.Group();
  const h = twin(k, TOK, { slots: 7, at: 30, rowAt: 24.6, hue: C.blush, cubes: true, width: 17.4 });
  const board = k.block(6.2, 1.9, 0.9, C.rust), say = flip(k, SINKS.map((s) => s[4]), 1.45, C.cream, 5.6);
  say.g.position.z = 0.54; board.g.add(say.g); board.g.position.set(-5.8, 9.4, 0.4);
  const bad = k.tag('9 on top? Wrong!', 1.4, C.rust), leaves = k.tag('leaves: already fine', 1.4, C.sage), ok = k.tag('a heap!', 1.6, C.sage);
  bad.position.set(5.6, 9.4, 0.5); leaves.position.set(5.2, 9.4, 0.5); ok.position.set(5, 9.4, 0.5);
  const rings = [1, 2, 0].map((s, n) => { const r = k.mesh(k.geo('ring', () => new THREE.TorusGeometry(1.75, 0.13, 10, 36)), C.teal); g.add(r); return { r, s, n }; });
  g.add(h.g, board.g, bad, leaves, ok);
  const f = h.face;
  return {
    from: 24, to: 86, g,
    focus: (t) => {
      const s = SINKS[stepAt(t, SINKS.map((x) => x[1]))];
      if (s && t < 71) return t < s[2] ? f(s[0]) : t < s[2] + 2 ? f(s[3]) : null;
      return track(t, [[28, [h.X(0), 2.2, 5.3]], [30, null], [36, f(2)], [38, null], [45, f(2)], [72, [h.X(0), 2.2, 5.3]], [74, null]]);
    },
    update(t) {
      const cur = SINKS[stepAt(t, SINKS.map((x) => x[1]))], live = cur && t < cur[2] + 1.8 ? cur : undefined;
      h.render(t, {
        size: t > 29.6 ? 7 : 0,
        tint: (i, s) => {
          const flash = t > 80 ? hold(t, 80 + Math.floor(Math.log2(s + 1)) * 0.5, 85.4, 0.4) : 0;
          if (flash) return [C.teal, flash * 0.9];
          if (live) {
            const p = smooth(seg(t, live[1], live[1] + 0.3)), kids = [2 * live[0] + 1, 2 * live[0] + 2];
            const v = TOK[i]!.v, hero = live[4].split(' ')[2]!.replace(':', '');
            if (v === hero) return [C.rust, p];
            if (t < live[2] ? kids.includes(s) : s === live[0]) return [C.ochre, p];
          }
          const at = SETTLED[s]!, first = s === 2 && t < 63.6 ? 50 : Infinity, on = Math.max(smooth(seg(t, at, at + 0.5)), first < Infinity ? smooth(seg(t, first, first + 0.5)) : 0);
          if (t < 36 && s === 0) return [C.rust, hold(t, 32.4, 35.8)];
          return [C.sage, on * 0.95];
        },
      });
      // tree copies rise out of the row
      h.items.forEach((it, i) => {
        const a = 29.4 + i * 0.22, p = smooth(seg(t, a, a + 0.8));
        if (p < 1) { const q = h.rowSpot(i), r = h.treeAt(i); it.up.g.visible = p > 0; it.up.g.scale.setScalar(1); it.up.g.position.set(lerp(q[0], r[0], p), lerp(q[1], r[1], p) + Math.sin(Math.PI * p), lerp(q[2], r[2], p)); }
      });
      const s = SINKS.filter((x) => t >= x[1] - 0.1).pop();
      say.show(s?.[4] ?? '');
      const vis = SINKS.reduce((m, x) => Math.max(m, hold(t, x[1] + 0.4, x[2] + 1.6, 0.3)), 0);
      board.g.visible = vis > 0.01; board.g.scale.setScalar(Math.max(0.001, vis));
      // a clay ring marks the parent whose turn it is
      rings.forEach(({ r, s: slot }) => {
        const [a, b] = slot === 2 ? [45, 51.4] : slot === 1 ? [52, 59.4] : [60, 71], p = h.treeAt(slot), v = hold(t, a, b, 0.4);
        r.visible = v > 0.01;
        r.scale.setScalar(Math.max(0.001, v) * (1 + 0.04 * Math.sin(t * 5)));
        r.position.set(p[0], p[1], p[2] + 0.2);
      });
      pop(bad, t, 32.4, 35.8); pop(leaves, t, 39.4, 44.6); pop(ok, t, 72.4, 85.4);
    },
  };
}

/* ---------- 3 · 15 items, two bills ---------- */
const N = 15, LVL = (i: number) => Math.floor(Math.log2(i + 1));
const LOOP = Array.from({ length: N }, (_, i) => 95 + i * 1);
const UPS = Array.from({ length: N }, (_, i) => Array.from({ length: i + 1 }, (_, j) => LVL(j)).reduce((a, b) => a + b, 0)), DOWNS = Array.from({ length: N }, (_, i) => Array.from({ length: i + 1 }, (_, j) => 3 - LVL(j)).reduce((a, b) => a + b, 0));
function bills(k: Kit): Beat {
  const g = new THREE.Group(), K = new THREE.Color();
  const X = (i: number) => (i - 7) * 1.18;
  const ups = k.mob(k.rounded(1, 0.94, 1, 0.18), 34), downs = k.mob(k.rounded(1, 0.94, 1, 0.18), 11);
  const shelfA = k.box(18.2, 0.6, 1.8, C.deep, 0.2), shelfB = k.box(18.2, 0.6, 1.8, C.deep, 0.2);
  shelfA.position.set(0, 5.4, -1.8); shelfB.position.set(0, 0.35, 2.4);
  const legs = [-8.4, 8.4].map((x) => { const p = k.box(0.45, 5.4, 0.45, C.deep, 0.14); p.position.set(x, 2.7, -2.2); g.add(p); return p; });
  const bUp = k.block(5.6, 1.9, 0.9, C.rust), bDown = k.block(5.6, 1.9, 0.9, C.sage), sUp = flip(k, ['push: 0', ...UPS.map((v) => `push: ${v}`)], 1.5, C.cream), sDown = flip(k, ['sink: 0', ...DOWNS.map((v) => `sink: ${v}`)], 1.5, C.ink);
  sUp.g.position.z = sDown.g.position.z = 0.54; bUp.g.add(sUp.g); bDown.g.add(sDown.g);
  const lv = ([['the top', 0.4, 4.9], ['8 items, 0 steps', 11, 1.5]] as const).map(([s, i, y]) => { const m = k.tag(s, 1.2, C.plum); m.position.set(X(i), y, 3); g.add(m); return m; });
  g.add(ups.m, downs.m, shelfA, shelfB, bUp.g, bDown.g);
  return {
    from: 86, to: 136, g,
    focus: (t) => { const i = stepAt(t, LOOP); return i >= 0 && t < 110 ? [X(i), 1, 3.4] : track(t, [[110.6, [-3, 9.4, 0]], [112.4, [3.6, 4, 2.8]], [114.4, null]]); },
    update(t) {
      const rise = smooth(seg(t, 84.8, 86));
      shelfA.position.y = lerp(-1, 5.4, rise); legs.forEach((p) => { p.position.y = shelfA.position.y - 2.7; }); shelfB.position.y = lerp(-1, 0.35, rise);
      let a = 0, b = 0;
      const wave = (i: number) => 0.1 * Math.max(0, Math.sin(t * 2.6 - i * 0.55)) * (t > 113 ? 1 : 0);
      for (let i = 0; i < N; i++) {
        for (let j = 0; j < LVL(i); j++) { const s = LOOP[i]! + 0.1 + j * 0.12, p = seg(t, s, s + 0.45); ups.put(a++, X(i), lerp(12.5, 6.18 + j * 0.98, bounce(p)) + wave(i), -1.8, p > 0 ? 1 : 0, undefined, K.copy(col(C.rust)).lerp(col(C.blush), 0.25 * (j % 2))); }
        for (let j = 0; j < 3 - LVL(i); j++) { const s = LOOP[i]! + 0.2 + j * 0.12, p = seg(t, s, s + 0.45); downs.put(b++, X(i), lerp(5, 1.12 + j * 0.98, bounce(p)) + wave(i), 2.4, p > 0 ? 1 : 0, undefined, K.copy(col(C.sage)).lerp(col(C.cream), 0.25 * (j % 2))); }
      }
      ups.flush(); downs.flush();
      const i = Math.max(-1, stepAt(t, LOOP));
      sUp.show(i < 0 ? 'push: 0' : `push: ${UPS[i]}`); sDown.show(i < 0 ? 'sink: 0' : `sink: ${DOWNS[i]}`);
      const beat = (x: number) => 1 + 0.08 * Math.sin(Math.PI * seg(t, x, x + 0.5));
      pop(bUp.g, t, 88.4); pop(bDown.g, t, 89.2);
      bUp.g.scale.multiplyScalar(beat(110.6)); bDown.g.scale.multiplyScalar(beat(112.4));
      bUp.g.position.set(-5.8, 9.5, -1.8); bDown.g.position.set(4.6, 3.4, 2.4);
      lv.forEach((m, n) => pop(m, t, 118.4 + n * 0.8, 135.4));
    },
  };
}

/* ---------- 4 · a million ---------- */
function million(k: Kit): Beat {
  const g = new THREE.Group(), K = new THREE.Color();
  const cubes = k.mob(k.rounded(1.6, 1.35, 1.6, 0.24), 19), lone = k.block(2.1, 1.7, 1.9, C.sage, '1', 1.5);
  const floor = k.box(18.6, 0.5, 6, C.deep, 0.2);
  const a = k.tag('push: 19 million', 1.35, C.rust), b = k.tag('heapify: 1 million', 1.35, C.sage);
  a.position.set(-4.6, 9.2, 0); b.position.set(5.2, 5.4, 0.6);
  const p1 = k.plaque('O(n log n)', 'push them all', C.rust), p2 = k.plaque('O(n)', 'heapify once', C.sage);
  const bell = k.lathe('bell', [[0, 0.1], [1.4, 0], [1.05, 0.5], [0.9, 1.3], [0.5, 1.9], [0, 2]], '#ffd77a');
  const near = ['80 m', '120 m', '150 m'].map((s, i) => { const x = k.block(3, 1.3, 1.5, [C.teal, C.ochre, C.plum][i]!, s, 1.05, i === 1 ? C.ink : C.cream); g.add(x.g); return x.g; });
  g.add(cubes.m, lone.g, floor, a, b, p1, p2, bell);
  return {
    from: 136, to: 174, g,
    focus: (t) => track(t, [[143.6, [-4.6, 6, 1]], [145.6, [5.2, 1.6, 1.2]], [148, null]]),
    update(t) {
      floor.position.set(0, lerp(-1, 0.25, smooth(seg(t, 134.8, 136))), 0);
      for (let i = 0; i < 19; i++) {
        const s = 137.4 + i * 0.3, p = seg(t, s, s + 0.55), r = Math.floor(i / 4), c = i % 4;
        cubes.put(i, -7.2 + c * 1.72 + (r % 2) * 0.12, lerp(14, 1.2 + r * 1.4, bounce(p)) + 0.05 * Math.sin(t * 2 + i), -0.4, p > 0 ? 1 : 0, undefined, K.copy(col(C.rust)).lerp(col(C.blush), rnd(i) * 0.5));
      }
      cubes.flush();
      const q = seg(t, 145.6, 146.3);
      lone.g.visible = q > 0;
      lone.g.position.set(5.2, lerp(12, 1.4, bounce(q)) + 0.15 * Math.abs(Math.sin(t * 2.4)) * (t > 148 ? 1 : 0), 0);
      pop(a, t, 143.6, 153.4); pop(b, t, 146.4, 153.4);
      p1.visible = t > 149; p1.position.set(-4.7, lerp(-6, 0.3, bounce(seg(t, 149, 149.8))), 5);
      p2.visible = t > 150.4; p2.position.set(4.7, lerp(-6, 0.3, bounce(seg(t, 150.4, 151.2))), 5);
      p1.rotation.y = 0.08; p2.rotation.y = -0.08;
      // three pops give the three nearest cafes
      near.forEach((o, i) => { const u = seg(t, 161.4 + i * 1.2, 162.2 + i * 1.2); o.visible = u > 0; o.position.set(lerp(4.7, 0, u), lerp(3, 1.18 + (2 - i) * 1.36, u) + Math.sin(Math.PI * u) * 2.4, lerp(5, 2.2, u)); });
      bell.visible = t > 156;
      bell.position.set(5.2, lerp(14, 6.4, bounce(seg(t, 156, 156.8))), 0);
      bell.rotation.z = Math.sin(t * 6) * 0.22 * hold(t, 156.6, 173.6);
    },
  };
}

const program: Program[] = [
  {
    from: 0, to: 24, file: 'kitchen.py',
    code: ['from heapq import heapify', '', '# minutes until each must leave', 'orders = [9, 6, 8, 4, 3, 5, 1]', '', 'heapify(orders)', 'print(orders[0])', 'print(orders)'],
    typing: [{ from: 4.9, to: 8, a: 1, b: 8 }],
    steps: [
      { at: 8.2, line: 4, watch: [['orders', '7'], ['orders[0]', '9']] },
      { at: 15.4, line: 6, watch: [['orders', '7'], ['orders[0]', '1']] },
      { at: 18.6, line: 7, out: '1', watch: [['orders', '7'], ['orders[0]', '1']] },
      { at: 20.6, line: 8, out: '[1, 3, 5, 4, 6, 9, 8]', watch: [['orders', '7'], ['orders[0]', '1']] },
    ],
  },
  {
    from: 24, to: 86, file: 'heapify.py',
    code: ['# sink() is from the part before', 'def heapify(h):', '    last = len(h) // 2 - 1', '    for i in range(last, -1, -1):', '        sink(h, i)', '', 'orders = [9, 6, 8, 4, 3, 5, 1]', 'heapify(orders)', 'print(orders)'],
    typing: [{ from: 24.2, to: 27.6, a: 1, b: 9 }],
    steps: [
      { at: 28, line: 7, watch: [['orders', '7']] },
      { at: 34, line: 8, watch: [['orders', '7'], ['h[0]', '9']] },
      { at: 36, line: 3, watch: [['last', '2']] },
      { at: 45, line: 4, watch: [['i', '2'], ['h[2]', '8']] }, { at: 46.4, line: 5, watch: [['i', '2'], ['h[2]', '8']] }, { at: 48.4, line: 5, watch: [['i', '2'], ['h[2]', '1'], ['swaps', '1']] },
      { at: 52, line: 4, watch: [['i', '1'], ['h[1]', '6'], ['swaps', '1']] }, { at: 53.4, line: 5, watch: [['i', '1'], ['h[1]', '6'], ['swaps', '1']] }, { at: 55.8, line: 5, watch: [['i', '1'], ['h[1]', '3'], ['swaps', '2']] },
      { at: 60, line: 4, watch: [['i', '0'], ['h[0]', '9'], ['swaps', '2']] }, { at: 61.6, line: 5, watch: [['i', '0'], ['h[0]', '9'], ['swaps', '2']] }, { at: 64, line: 5, watch: [['i', '0'], ['h[0]', '1'], ['swaps', '3']] }, { at: 68.8, line: 5, watch: [['i', '0'], ['h[2]', '5'], ['swaps', '4']] },
      { at: 72, line: 9, out: '[1, 3, 5, 4, 6, 9, 8]', watch: [['orders', '7'], ['swaps', '4']] },
    ],
  },
  {
    from: 86, to: 136, file: 'count.py',
    code: ['import math', '', '# 15 items make 4 full levels', 'up = down = 0', 'for i in range(15):', '    level = int(math.log2(i + 1))', '    up += level        # climb', '    down += 3 - level  # sink', '', 'print(up, "steps by pushing")', 'print(down, "steps by heapify")'],
    typing: [{ from: 89.6, to: 93.4, a: 1, b: 11 }],
    steps: [
      { at: 93.8, line: 4, watch: [['up', '0'], ['down', '0']] },
      ...LOOP.map((at, i): Step => ({ at, line: 8, watch: [['level', String(LVL(i))], ['up', String(UPS[i])], ['down', String(DOWNS[i])]] })),
      { at: 110.6, line: 10, out: '34 steps by pushing', watch: [['up', '34'], ['down', '11']] },
      { at: 112.4, line: 11, out: '11 steps by heapify', watch: [['up', '34'], ['down', '11']] },
    ],
  },
  {
    from: 136, to: 174, file: 'million.py',
    code: ['# 20 full levels: a million items', 'levels = range(20)', 'up = sum(d * 2**d for d in levels)', 'down = sum((19 - d) * 2**d', '           for d in levels)', '', 'print(f"{up:,} by pushing")', 'print(f"{down:,} by heapify")'],
    typing: [{ from: 136.4, to: 140.4, a: 1, b: 8 }],
    steps: [
      { at: 140.8, line: 2, watch: [['levels', '20']] },
      { at: 142, line: 3, watch: [['levels', '20'], ['up', '18874370']] },
      { at: 143.6, line: 7, out: '18,874,370 by pushing', watch: [['levels', '20'], ['up', '18874370']] },
      { at: 145.6, line: 8, out: '1,048,555 by heapify', watch: [['levels', '20'], ['down', '1048555']] },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 23.6, 'A pile of orders'],
    [24.4, 44.8, 'The list is already a tree'],
    [45, 85.6, 'Sink every parent'],
    [86.4, 135.6, 'Why it is so cheap'],
    [136.4, 173.4, 'Now with a million'],
  ],
  captions: [
    [4.8, 8, 'Good morning! [r:7 orders] are waiting.'],
    [8.2, 10.2, 'Each number: [p:minutes left].'],
    [10.4, 15, 'Add them to a heap one by one? [r:Too slow].'],
    [15.4, 18.4, 'One command does it: [t:heapify]!'],
    [18.6, 23.6, 'The most urgent is in front. [o:How did it do that?]'],
    [24.4, 29.2, 'Look again at our messy list.'],
    [29.4, 32.2, 'We can read it as a [t:tree] right away.'],
    [32.4, 35.8, 'The shape is fine, but the [r:order is not].'],
    [36, 39, 'Where do we start? Not at the bottom.'],
    [39.2, 44.8, 'The [s:leaves] have no children: nothing to fix.'],
    [45, 47.8, 'Start at the [t:last parent]: index 2, the 8.'],
    [48, 51.8, 'Its smaller child is 1. [r:Swap]. Done here.'],
    [52, 55.2, 'One step back: index 1, the 6.'],
    [55.4, 59.8, '3 is smaller. [r:Swap]. This side is a small heap.'],
    [60, 63.4, 'Last one: the top, with a [r:9].'],
    [63.6, 66.2, 'The 1 goes up, the 9 [r:sinks]...'],
    [66.4, 71.4, '...and sinks again, below the 5.'],
    [71.8, 77, 'All done, with only [s:4 swaps]!'],
    [77.2, 85.6, 'Small heaps first, then [t:joined by their parent].'],
    [86.4, 91, 'But is it really faster than pushing?'],
    [91.2, 94.8, 'Let us count the worst case for [o:15 items].'],
    [95, 101.8, 'Pushing: low items [r:climb far]. And most are low!'],
    [102, 110.2, 'Sinking: low items have [s:nowhere to go].'],
    [110.4, 117.8, '[r:34] steps against [s:11]. What a difference!'],
    [118, 126, 'The crowd at the bottom [s:costs nothing].'],
    [126.2, 135.6, 'Only the one at the top may [o:sink all the way].'],
    [136.4, 143.2, 'Try a million items. Each cube: a million steps.'],
    [143.6, 148.8, 'Pushing: up to [r:19 million]. Heapify: [s:1 million].'],
    [149, 153.6, 'So heapify is [s:O(n)]: work grows with the list.'],
    [153.8, 160.4, 'All there already? [s:Heapify]. One by one? [t:Push].'],
    [160.6, 166.4, '3 nearest cafes? Heapify, then pop three times.'],
    [166.6, 173.4, 'Next: finding things with [p:no search at all].'],
  ],
  shots: [
    [0, 0, 0, 4.6, 0, 20, 9, 37, 1.13],
    [4.4, 0, 0, 4.6, 0, 10, 12, 37, 1.13],
    [14, 0, 0, 4.7, 0, -10, 14, 37, 1.13],
    [23, 0, 0, 4.6, 0, -20, 11, 37, 1.13],
    [27, 1, 0, 3.6, 1, 14, 20, 39, 1.15],
    [36, 1, 0, 4.2, 1, 2, 16, 39, 1.15],
    [47, 1, 0.4, 4.3, 1, -10, 16, 38, 1.15],
    [58, 1, 0, 4.2, 1, 8, 18, 38, 1.15],
    [70, 1, 0.4, 4.3, 1, -8, 15, 38, 1.15],
    [85, 1, 0, 4.2, 1, 10, 18, 39, 1.15],
    [88, 2, 0, 4.7, 0, 14, 13, 38, 1.15],
    [104, 2, 0, 4.7, 0, -8, 16, 38, 1.15],
    [118, 2, 0, 4.7, 0, 8, 14, 38, 1.15],
    [135, 2, 0, 4.7, 0, -10, 17, 38, 1.15],
    [139, 3, 0, 4.4, 0, 14, 11, 37, 1.15],
    [150, 3, 0, 4.4, 0.4, -6, 14, 38, 1.15],
    [162, 3, 0, 4.3, 0.4, 8, 16, 38, 1.15],
    [174, 3, 0, 4.4, 0.4, -8, 12, 38, 1.15],
  ],
  build: (ctx) => playBeats(ctx, [orders, build, bills, million]),
};
