import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { bounce, C, clamp, hold, keys, lerp, outBack, outCubic, seg, smooth, stepAt } from '../../ease';
import { arc, col, pop, type Kit, type V3 } from '../../kit';
import { flip, grid, pointer, row } from '../../pieces';
import type { Program, SegmentScene, Step, Watch } from '../../segment';

const NUMS = [5, 2, 9, 4, 7, 1, 8, 3];
const WORDS = NUMS.map(String);

/* ---------- 1 · a photo is one long row ---------- */
function photo(k: Kit): Beat {
  const g = new THREE.Group(), R = 11, W = 18, PICK = 137;
  const wall = grid(k, R, W, { pitch: 0.92, standing: true, depth: 0.84 });
  g.add(wall.g);
  const colour = (r: number, c: number) => {
    const hill1 = 7.2 - 2.4 * Math.exp(-(((c - 4) / 3) ** 2)), hill2 = 8.6 - 1.6 * Math.exp(-(((c - 13) / 4) ** 2));
    if (r >= hill2) return '#6fa06a';
    if (r >= hill1) return '#b06aa4';
    if (Math.hypot(c - 12, r - 4.6) < 2.3) return '#ffdf8a';
    return ['#4fb0ad', '#74c2b4', '#a9d0b4', '#ecdcae', '#ffcf9a', '#ffb07c', '#ff946a', '#f57f58'][Math.min(7, r)]!;
  };
  const pr = Math.floor(PICK / W), pc = PICK % W, spot = wall.at(pr, pc);
  const tag = k.tag('dot 137', 1.5, C.rust);
  tag.position.set(spot[0], spot[1] - 1.8, 2.6);
  g.add(tag);
  return {
    from: 0, to: 22, g,
    focus: (t) => track(t, [[7.2, wall.at(3, 0)], [9.4, wall.at(0, 0)], [10.8, null], [14.4, [spot[0], spot[1], 1.6]], [16.4, null]]),
    update(t) {
      const run = ((t - 9.4) / 4) * R * W, on = t > 9.4 && t < 13.6;
      const pick = smooth(seg(t, 14.4, 15));
      wall.render((r, c) => {
        const a = 0.5 + c * 0.07 + (R - r) * 0.08, i = r * W + c, me = i === PICK ? pick : 0;
        const tail = on ? clamp(1 - (run - i) / 16) * (run >= i ? 1 : 0) : 0;
        return { show: outBack(seg(t, a, a + 0.8)) * (1 + me * 0.35), base: colour(r, c), tint: me ? [C.rust, me * 0.6] : [C.paper, Math.max(tail * 0.85, pick * 0.12)], lift: Math.sin(t * 1.7 - c * 0.5 + r * 0.3) * 0.08 + tail * 0.9 + me * 1.2 };
      });
      pop(tag, t, 14.9, 21.6);
    },
  };
}

/* ---------- 2 · address = start + i x 4 ---------- */
function address(k: Kit): Beat {
  const g = new THREE.Group();
  const line = row(k, WORDS, { address: (i) => `$${100 + i * 4}` });
  const { X } = line;
  g.add(line.g);
  const jumps = [
    { i: 5, at: 40.2, end: 47.6, h: 3.6, s: '100 + 5×4 = 120' },
    { i: 2, at: 51.4, end: 57.6, h: 2.8, s: '100 + 2×4 = 108' },
  ].map((j) => {
    const tb = k.tube(arc([X(0), 3.6, 0], [X(j.i), 4.6, 0], j.h), C.rust, 0.15), tag = k.tag(j.s, 1.5, C.plum);
    tag.position.set(0.6, 8.2, 0);
    g.add(tb.mesh, tb.tip, tag);
    return { ...j, tb, tag };
  });
  const width = k.tag('4 bytes each', 1.5, C.teal), zero = k.tag('100 + 0×4 = 100', 1.5, C.plum);
  width.position.set(X(1), 5.2, 0);
  zero.position.set(X(1) + 0.6, 6.4, 0);
  const verdict = k.plaque('O(1)', 'one step', C.sage);
  verdict.rotation.y = -0.12;
  g.add(width, zero, verdict);
  return {
    from: 22, to: 70, g,
    focus: (t) => track(t, [[24.8, [X(0), 3.4, 0.8]], [29.4, [X(0) + 0.9, 3.2, 1]], [31, null], [36.6, [X(0) - 0.4, 0.4, 3.2]], [38.4, [X(5), 0.8, 1.5]], [40.2, null], [43.5, [X(5) - 0.8, 3.4, 1]], [46, null], [49.8, [X(2), 0.8, 1.5]], [51.4, null], [54, [X(2) - 0.8, 3.4, 1]], [56, null], [59, [X(0), 3.4, 1]], [61, null]]),
    update(t) {
      const lit = (i: number) => Math.max(0, ...jumps.map((j) => (j.i === i ? hold(t, j.at + 0.9, j.end, 0.35) : 0)), i === 0 ? hold(t, 59, 65, 0.4) : 0);
      line.render(t, 25, {
        lift: (i) => lit(i) * 0.5 + Math.sin(clamp((t - 30 - i * 0.14) / 0.6) * Math.PI) * 0.45 + Math.sin(t * 1.6 - i * 0.5) * 0.03,
        tint: (i) => [C.sage, lit(i)],
      });
      jumps.forEach((j) => {
        j.tb.draw(t > j.end ? 0 : smooth(seg(t, j.at + 0.1, j.at + 1)));
        pop(j.tag, t, j.at + 0.2, j.end);
      });
      pop(width, t, 29.6, 34);
      pop(zero, t, 62, 65.4);
      verdict.visible = t > 65.2;
      verdict.position.set(X(5), lerp(12, 3.2, bounce(seg(t, 65.2, 66))), -1.6);
    },
  };
}

/* ---------- 3 · write, fall off the end, visit all ---------- */
const VISIT = NUMS.map((_, i) => 95 + i * 1.1);
const CHANGED = NUMS.map((v, i) => (i === 2 ? 6 : v));
const SUMS = CHANGED.map((_, i) => CHANGED.slice(0, i + 1).reduce((a, b) => a + b, 0));
function change(k: Kit): Beat {
  const g = new THREE.Group();
  const line = row(k, WORDS.map((w, i) => (i === 2 ? '' : w)));
  const { X } = line;
  g.add(line.g);
  const val = flip(k, ['9', '6'], 2);
  val.g.position.z = 1.07;
  line.cells[2]!.g.add(val.g);
  const drop = k.block(2.02, 2.02, 2.02, C.teal, '6', 2, C.cream);
  const ghost = k.block(2.02, 2.02, 2.02, C.rust, '?', 2, C.cream);
  const none = k.tag('not yours!', 1.5, C.rust);
  none.position.set(X(7) + 0.4, 5.6, 0);
  const hand = pointer(k, 'n', C.plum);
  const board = k.block(6.6, 2.1, 1.2, C.teal), sum = flip(k, ['total 0', ...SUMS.map((s) => `total ${s}`)], 1.7, C.cream);
  sum.g.position.z = 0.68;
  board.g.add(sum.g);
  g.add(drop.g, ghost.g, none, hand.g, board.g);
  return {
    from: 70, to: 112, g,
    focus: (t) => {
      const i = stepAt(t, VISIT);
      if (i >= 0 && t < 103.6) return [X(i), 3.2, 1];
      return track(t, [[72, [X(0), 3.2, 1]], [75.4, [X(2), 3.4, 1]], [77, null], [78.4, [X(2), 3, 1]], [80.6, null], [83.6, [X(8), 3, 1]], [86, null], [93.8, [-2, 7.4, 0.8]], [95, null], [104, [0, 7.4, 0.8]], [106, null]]);
    },
    update(t) {
      const i = stepAt(t, VISIT), walk = t < 103.8 ? i : -1;
      line.render(t, 71.6, {
        lift: (n) => (n === walk ? 0.35 * Math.sin(Math.PI * seg(t, VISIT[n]!, VISIT[n]! + 0.7)) : 0) + Math.sin(t * 1.6 - n * 0.5) * 0.03,
        tint: (n) => (n <= i ? [C.sage, 0.85 * smooth(seg(t, VISIT[n]!, VISIT[n]! + 0.3)) * (1 - seg(t, 108, 110))] : n === 2 ? [C.teal, 0.55 * hold(t, 76.2, 81, 0.3)] : null),
      });
      val.show(t < 76.15 ? '9' : '6');
      const p = seg(t, 75.4, 76.2);
      drop.g.visible = p > 0 && p < 1;
      drop.g.position.set(X(2), lerp(11, 2.6, p * p), 0.15);
      const g0 = outBack(seg(t, 83.6, 84.2)) * (1 - smooth(seg(t, 88.6, 89.4)));
      ghost.g.visible = g0 > 0.01;
      ghost.g.scale.setScalar(Math.max(0.001, g0));
      ghost.g.position.set(X(8) + 0.5 + Math.sin(t * 42) * 0.09 * hold(t, 86.4, 87.4, 0.2), 1.15, 0.4);
      pop(none, t, 87.4, 91.4);
      pop(hand.g, t, 94.4, 104);
      const at = keys(t, VISIT.map((a, n) => [a - 0.25, X(n)] as const), 0.5);
      hand.to(at, 3.9 + 0.5 * Math.abs(Math.sin(Math.PI * seg(t, (VISIT[Math.max(0, i)] ?? 0) + 0.85, (VISIT[Math.max(0, i)] ?? 0) + 1.35))));
      board.g.visible = t > 93.8;
      board.g.position.set(0, lerp(14, 8.6, bounce(seg(t, 93.8, 94.6))) - 1.6 * smooth(seg(t, 104, 104.8)), -0.6);
      sum.show(i < 0 ? 'total 0' : `total ${SUMS[i]}`);
    },
  };
}

/* ---------- 4 · squeezing in, taking out ---------- */
const PUSHES = [0, 1, 2, 3].map((j) => 124.2 + j * 1.3);
const PULLS = [0, 1, 2, 3, 4, 5].map((j) => 139.4 + j * 0.9);
/** Each block's slot over time: [when it moves, to which index]. */
const TRAVEL: { v: string; path: [number, number][] }[] = [
  { v: '5', path: [[0, 0]] },
  { v: '2', path: [[0, 1], [PULLS[0]!, 0]] },
  { v: '9', path: [[0, 2], [PUSHES[3]!, 3], [PULLS[2]!, 2]] },
  { v: '4', path: [[0, 3], [PUSHES[2]!, 4], [PULLS[3]!, 3]] },
  { v: '7', path: [[0, 4], [PUSHES[1]!, 5], [PULLS[4]!, 4]] },
  { v: '1', path: [[0, 5], [PUSHES[0]!, 6], [PULLS[5]!, 5]] },
  { v: '8', path: [[0, 2], [PULLS[1]!, 1]] },
];
function squeeze(k: Kit): Beat {
  const g = new THREE.Group();
  const X = (i: number) => (i - 3.5) * 2.2;
  const shelf = k.box(18.1, 1.3, 2.6, C.deep, 0.28);
  g.add(shelf);
  const idx = NUMS.map((_, i) => { const o = new THREE.Group(); o.add(k.text(String(i), 1.35, C.cream)); o.position.set(X(i), 0.66, 1.4); g.add(o); return o; });
  const blocks = TRAVEL.map((b) => { const o = k.block(2.02, 2.02, 2.02, b.v === '8' ? C.teal : C.ochre, b.v, 2, b.v === '8' ? C.cream : C.ink); g.add(o.g); return { ...o, ...b }; });
  const moves = flip(k, Array.from({ length: 7 }, (_, i) => `moves ${i}`), 1.7, C.cream);
  const board = k.block(6.2, 2.1, 1.2, C.rust);
  moves.g.position.z = 0.68;
  board.g.add(moves.g);
  const verdict = k.plaque('O(n)', 'everyone shifts', C.rust);
  verdict.rotation.y = -0.12;
  g.add(board.g, verdict);
  return {
    from: 112, to: 156, g,
    focus: (t) => {
      const a = stepAt(t, PUSHES), b = stepAt(t, PULLS);
      if (a >= 0 && t < 129) return [X(6 - a), 3.6, 1];
      if (b >= 0 && t < 145) return [X(b), 3.6, 1];
      return track(t, [[114.2, [X(0), 3.2, 1]], [116.5, null], [123.4, [X(6), 1.4, 1]], [124.2, null], [129.6, [X(2), 3.6, 1]], [131.2, null], [138.4, [X(0), 3.2, 1]], [139.2, null]]);
    },
    update(t) {
      shelf.position.y = lerp(-0.8, 0.64, smooth(seg(t, 112.4, 113.6)));
      idx.forEach((o, i) => pop(o, t, 113.4 + i * 0.08));
      blocks.forEach((b, n) => {
        const slot = keys(t, b.path, 0.75);
        const up = b.path.slice(1).reduce((m, [a]) => m + Math.sin(Math.PI * seg(t, a, a + 0.75)), 0);
        let y = 2.36 + up * 1.1 + Math.sin(t * 1.6 - n * 0.5) * 0.03, x = X(slot);
        if (b.v === '8') {
          b.g.visible = t > 117.6;
          const land = seg(t, 129.6, 130.3);
          y = lerp(12, 6.2, bounce(seg(t, 117.6, 118.4))) + Math.sin(t * 2) * 0.1 * (1 - land) + (y - 6.2) * land * land;
        } else {
          const a = 114.2 + n * 0.25;
          b.g.visible = t > a && t < 139.4;
          if (n > 0) b.g.visible = t > a;
          y += lerp(11, 0, bounce(seg(t, a, a + 0.75)));
          if (b.v === '5') { const out = smooth(seg(t, 138.4, 139.3)); y += out * 9; x -= out * 3; }
        }
        b.g.position.set(x, y, 0);
        b.g.rotation.z = b.v === '5' ? smooth(seg(t, 138.4, 139.3)) * 0.8 : 0;
        b.mat.color.copy(col(b.v === '8' ? C.teal : C.ochre)).lerp(col(C.rust), clamp(up) * 0.75);
      });
      const n = t < 138.4 ? stepAt(t, PUSHES) + 1 : stepAt(t, PULLS) + 1;
      moves.show(`moves ${n}`);
      board.g.visible = t > 124;
      board.g.position.set(X(5.4), lerp(14, 7.9, bounce(seg(t, 124, 124.7))) + 8 * smooth(seg(t, 147.6, 148.4)), -0.8);
      verdict.visible = t > 148.4;
      verdict.position.set(X(3.5), lerp(13, 3.1, bounce(seg(t, 148.4, 149.2))), -1.6);
    },
  };
}

/* ---------- 5 · tables, and the price list ---------- */
function sheet(k: Kit): Beat {
  const g = new THREE.Group(), R = 6, W = 8, wallG = new THREE.Group();
  const wall = grid(k, R, W, { pitch: 1.5, standing: true });
  wallG.add(wall.g);
  const words = Array.from({ length: R * W }, (_, i) => { const m = k.text(String(i), 1.05); const p = wall.at(Math.floor(i / W), i % W); m.position.set(...p); wallG.add(m); return { m, p }; });
  const hit = wall.at(3, 5);
  const tag = k.tag('3×8 + 5 = 29', 1.5, C.plum);
  tag.position.set(hit[0] - 1, hit[1] - 2, 2.4);
  const across = pointer(k, 'column 5', C.teal);
  wallG.add(tag, across.g);
  g.add(wallG);
  const prices = ([['O(1)', 'read any item', C.sage], ['O(1)', 'change an item', C.teal], ['O(n)', 'squeeze one in', C.rust]] as const).map(([a, b, c], i) => { const p = k.plaque(a, b, c); g.add(p); return { p, x: (i - 1) * 6.3, at: 171.4 + i * 1.6 }; });
  const seats = k.mob(k.rounded(1.1, 1.1, 1.1, 0.22), 12);
  g.add(seats.m);
  const K = new THREE.Color();
  return {
    from: 156, to: 184, g,
    focus: (t) => track(t, [[158.6, wall.at(0, 0)], [161.4, null], [162.8, [hit[0], hit[1], 1.4]], [165, null], [165.6, [hit[0], hit[1], 1.4]], [167.4, null]]) as V3 | null,
    update(t) {
      const gone = smooth(seg(t, 169.8, 171));
      wallG.visible = gone < 1;
      wallG.position.y = -gone * 13;
      const inRow = hold(t, 162.8, 170, 0.5), pick = hold(t, 163.6, 170, 0.5);
      wall.render((r, c) => {
        const i = r * W + c, a = 156.6 + i * 0.045, me = r === 3 && c === 5 ? pick : 0;
        const lift = Math.sin(t * 1.6 - c * 0.4 + r * 0.4) * 0.05 + me * 0.8;
        words[i]!.m.visible = t > a + 0.5;
        words[i]!.m.position.z = words[i]!.p[2] + lift;
        return { show: outBack(seg(t, a, a + 0.6)), base: r === 0 ? C.ochre : r % 2 ? C.cream : '#f3d9ae', tint: me ? [C.sage, me] : [r === 3 ? C.plum : C.teal, r === 3 ? inRow * 0.4 : c === 5 ? inRow * 0.35 : 0], lift };
      });
      pop(across.g, t, 162.8, 169.6);
      across.to(hit[0], 9.5 + Math.sin(t * 3) * 0.12);
      pop(tag, t, 164, 169.6);
      prices.forEach((p, i) => {
        p.p.visible = t > p.at;
        p.p.position.set(p.x, lerp(13, 0, bounce(seg(t, p.at, p.at + 0.8))), i === 1 ? 0.6 : 0);
      });
      // the row fills up while a ninth item hovers without a place
      for (let i = 0; i < 9; i++) {
        const a = 177 + i * 0.2, p = seg(t, a, a + 0.6), last = i === 8;
        seats.put(i, (i - 4) * 1.4, last ? lerp(12, 2.4, outCubic(p)) + Math.sin(t * 3) * 0.2 : lerp(12, 0.6, bounce(p)), 5, p > 0 ? 1 : 0, undefined, K.copy(col(last ? C.rust : C.ochre)));
      }
      for (let i = 9; i < 12; i++) seats.put(i, 0, -5, 0, 0);
      seats.flush();
    },
  };
}

const at = (i: string, more?: [string, string]): Watch => [['start', '100'], ['i', i], ...(more ? [more] : [])];
const program: Program[] = [
  {
    from: 0, to: 22, file: 'photo.py',
    code: ['from array import array', '', '# a tiny photo: 18 x 11 dots', 'photo = array("i", range(198))', '', 'print(len(photo), "dots")', '', '# straight to dot 137', 'print(photo[137])'],
    typing: [{ from: 4.9, to: 7, a: 1, b: 6 }, { from: 12.6, to: 13.8, a: 8, b: 9 }],
    steps: [
      { at: 7.2, line: 4, watch: [['photo', '198 numbers']] },
      { at: 9.4, line: 6, out: '198 dots', watch: [['photo', '198 numbers']] },
      { at: 14.4, line: 9, out: '137', watch: [['photo', '198 numbers'], ['steps', '1']] },
    ],
  },
  {
    from: 22, to: 70, file: 'address.py',
    code: ['from array import array', 'nums = array("i", [5, 2, 9, 4,', '                   7, 1, 8, 3])', 'print(nums.itemsize, "bytes each")', '', '# address = start + i * 4', 'start = 100', 'i = 5', 'print(start + i * 4)', 'print(nums[i])', '', 'i = 2', 'print(start + i * 4)', 'print(nums[i])'],
    typing: [{ from: 22.2, to: 24.6, a: 1, b: 4 }, { from: 34, to: 36.4, a: 6, b: 10 }, { from: 47.8, to: 49.6, a: 12, b: 14 }],
    steps: [
      { at: 24.8, line: 2, watch: [['nums', '8 items']] },
      { at: 29.4, line: 4, out: '4 bytes each', watch: [['nums', '8 items'], ['itemsize', '4']] },
      { at: 36.6, line: 7, watch: [['start', '100']] },
      { at: 38.4, line: 8, watch: at('5') },
      { at: 40.2, line: 9, out: '120', watch: at('5', ['address', '120']) },
      { at: 43.5, line: 10, out: '1', watch: at('5', ['nums[i]', '1']) },
      { at: 49.8, line: 12, watch: at('2') },
      { at: 51.4, line: 13, out: '108', watch: at('2', ['address', '108']) },
      { at: 54, line: 14, out: '9', watch: at('2', ['nums[i]', '9']) },
      { at: 59, line: 0, in: 'nums[0]', out: '5', watch: at('0', ['nums[i]', '5']) },
      { at: 62, line: 0, in: 'start + 0 * 4', out: '100', watch: at('0', ['address', '100']) },
    ],
  },
  {
    from: 70, to: 112, file: 'change.py',
    code: ['nums = [5, 2, 9, 4, 7, 1, 8, 3]', 'nums[2] = 6', 'print(nums[2])', '', 'try:', '    print(nums[8])', 'except IndexError:', '    print("no box 8!")', '', 'total = 0', 'for n in nums:', '    total += n', 'print(total)'],
    typing: [{ from: 70.2, to: 71.8, a: 1, b: 3 }, { from: 81.6, to: 83.4, a: 5, b: 8 }, { from: 91.8, to: 93.6, a: 10, b: 13 }],
    steps: [
      { at: 72, line: 1, watch: [['nums', '8 items']] },
      { at: 75.4, line: 2, watch: [['nums', '8 items'], ['nums[2]', '6']] },
      { at: 78.4, line: 3, out: '6', watch: [['nums', '8 items'], ['nums[2]', '6']] },
      { at: 83.6, line: 6, watch: [['last index', '7'], ['asked for', '8']] },
      { at: 86.4, line: 7, watch: [['last index', '7'], ['asked for', '8']] },
      { at: 87.4, line: 8, out: 'no box 8!', watch: [['last index', '7'], ['asked for', '8']] },
      { at: 93.8, line: 10, watch: [['total', '0'], ['visited', '0']] },
      ...VISIT.map((a, i): Step => ({ at: a, line: 12, watch: [['n', String(CHANGED[i])], ['total', String(SUMS[i])], ['visited', String(i + 1)]] })),
      { at: 104, line: 13, out: '36', watch: [['total', '36'], ['visited', '8']] },
    ],
  },
  {
    from: 112, to: 156, file: 'squeeze.py',
    code: ['# 8 boxes, 6 in use', 'box = [5, 2, 9, 4, 7, 1, None, None]', 'used = 6', '', '# squeeze 8 in at index 2', 'for i in range(used, 2, -1):', '    box[i] = box[i - 1]', 'box[2] = 8', 'used += 1', '', '# take out index 0', 'for i in range(1, used):', '    box[i - 1] = box[i]', 'used -= 1'],
    typing: [{ from: 112.2, to: 114, a: 1, b: 3 }, { from: 120, to: 123.2, a: 5, b: 9 }, { from: 136, to: 138.2, a: 11, b: 14 }],
    steps: [
      { at: 114.2, line: 2, watch: [['boxes', '8']] },
      { at: 116.5, line: 3, watch: [['boxes', '8'], ['used', '6']] },
      { at: 123.4, line: 6, watch: [['used', '6'], ['i', '6'], ['moves', '0']] },
      ...PUSHES.map((a, j): Step => ({ at: a, line: 7, watch: [['used', '6'], ['i', String(6 - j)], ['moves', String(j + 1)]] })),
      { at: 129.6, line: 8, watch: [['used', '6'], ['box[2]', '8'], ['moves', '4']] },
      { at: 131.2, line: 9, watch: [['used', '7'], ['box[2]', '8'], ['moves', '4']] },
      { at: 138.4, line: 12, watch: [['used', '7'], ['i', '1'], ['moves', '0']] },
      ...PULLS.map((a, j): Step => ({ at: a, line: 13, watch: [['used', '7'], ['i', String(j + 1)], ['moves', String(j + 1)]] })),
      { at: 145.2, line: 14, watch: [['used', '6'], ['moves', '6']] },
    ],
  },
  {
    from: 156, to: 184, file: 'sheet.py',
    code: ['cols = 8', 'sheet = list(range(48))', '', 'def cell(row, col):', '    return sheet[row * cols + col]', '', 'print(cell(3, 5))'],
    typing: [{ from: 156.2, to: 158.4, a: 1, b: 7 }],
    steps: [
      { at: 158.6, line: 2, watch: [['rows', '6'], ['cols', '8']] },
      { at: 161.6, line: 7, watch: [['row', '3'], ['col', '5']] },
      { at: 162.8, line: 5, watch: [['row', '3'], ['col', '5'], ['index', '29']] },
      { at: 165.6, line: 7, out: '29', watch: [['row', '3'], ['col', '5'], ['index', '29']] },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 21.6, 'A photo is one long row'],
    [22.4, 69.6, 'Finding an item: one sum'],
    [70.4, 111.6, 'Change one, visit all'],
    [112.4, 155.6, 'Squeezing in is hard work'],
    [156.4, 169.8, 'Tables are rows in disguise'],
    [170.4, 183.4, 'What arrays cost'],
  ],
  captions: [
    [4.8, 9.2, 'A photo is made of coloured dots: [t:pixels].'],
    [9.4, 13.8, 'In memory they stand in [o:one long row].'],
    [14, 18, 'Dot 137? The phone goes [s:straight to it].'],
    [18.2, 21.6, 'How does it know where to go?'],
    [22.4, 27.6, 'An [o:array] keeps its items side by side.'],
    [27.8, 33.8, 'All the same size, so evenly spaced: [t:4 bytes] each.'],
    [34, 38.2, 'An item\'s position is called its [p:index].'],
    [38.4, 43.2, 'Item 5: begin at 100, skip [r:5 times 4] bytes.'],
    [43.4, 47.6, 'One small sum, [s:one jump]. No searching.'],
    [47.8, 53.6, 'Item 2? A different sum, the same effort.'],
    [53.8, 57.8, 'And item two million? [s:Still one jump].'],
    [58, 61.8, 'Why count from 0? The first item skips [p:nothing].'],
    [62, 65, 'So its address is simply the start.'],
    [65.2, 69.6, 'Reading by index is [s:O(1)]: always one step.'],
    [70.4, 75.2, 'Here is the same row in a Python list.'],
    [75.4, 81.2, 'Writing makes the same jump, then [t:replaces].'],
    [81.4, 86.2, '8 items, so the last index is 7. Ask for 8...'],
    [86.4, 91.4, '...and Python stops you: [r:that box is not yours].'],
    [91.6, 94.8, 'Now add them all up. No shortcut here:'],
    [95, 103.8, 'every item gets [p:one visit].'],
    [104, 111.6, 'Twice the items, twice the work: that is [o:O(n)].'],
    [112.4, 117.4, 'This array has two empty boxes at the end.'],
    [117.6, 123.8, 'An 8 wants to sit [t:in the middle], at index 2.'],
    [124, 129.4, 'So everyone after it must [r:shift along].'],
    [129.6, 135.8, 'One new item, [r:four moves] to make room.'],
    [136, 139.2, 'Taking out the first one?'],
    [139.4, 145.4, 'Now [r:everybody] moves up.'],
    [145.6, 155.6, 'Like a cinema row when someone wants the middle.'],
    [156.4, 161.4, 'A table looks flat, but memory is one row.'],
    [161.6, 165.4, 'Skip [p:3 full rows] of 8, then [t:5 more].'],
    [165.6, 169.8, 'Spreadsheets and game boards jump like this.'],
    [170.4, 176.6, 'Quick to read, quick to change, slow to squeeze.'],
    [176.8, 183.4, 'But the size is fixed. What if [r:one more] arrives?'],
  ],
  shots: [
    [0, 0, 0, 4.9, 0, -30, 10, 36, 1.17],
    [4.4, 0, 0, 4.9, 0, -20, 12, 37, 1.17],
    [14, 0, 0, 4.9, 0, 10, 15, 37, 1.17],
    [21, 0, 0, 4.9, 0, 26, 12, 37, 1.17],
    [24, 1, 0, 3.6, 0.6, 28, 20, 37],
    [38, 1, 0, 4.3, 0.6, 10, 17, 37],
    [48, 1, 0, 4.3, 0.6, -8, 19, 37],
    [58, 1, 0, 4, 0.6, -16, 20, 37],
    [69, 1, 0, 4, 0.6, 10, 16, 37],
    [72, 2, 0, 3.8, 0.4, 18, 18, 37],
    [80, 2, 0, 3.8, 0.4, 2, 17, 37],
    [84, 2, 0.8, 3.6, 0.4, -12, 18, 39],
    [94, 2, 0, 4.7, 0.2, -4, 16, 37],
    [111, 2, 0, 4.5, 0.2, 14, 18, 37],
    [114, 3, 0, 4.1, 0.2, 20, 18, 37],
    [124, 3, 0, 4.5, 0.2, 0, 15, 37],
    [138, 3, 0, 4.5, 0.2, -12, 17, 37],
    [155, 3, 0, 4, 0.2, 10, 17, 37],
    [158, 4, 0, 5.6, 0, 22, 9, 39, 1.17],
    [169, 4, 0, 5.6, 0, -8, 13, 39, 1.17],
    [172, 4, 0, 2.7, 0.8, -4, 17, 36],
    [184, 4, 0, 2.9, 1, 12, 20, 37],
  ],
  build: (ctx) => playBeats(ctx, [photo, address, change, squeeze, sheet]),
};
