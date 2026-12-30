import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { bounce, C, clamp, hold, lerp, outBack, seg, smooth } from '../../ease';
import { col, pop, type Kit, type V3 } from '../../kit';
import { flip } from '../../pieces';
import type { Program, SegmentScene, Watch } from '../../segment';
import { twin, type Token } from '../heap-priority-queue/heapkit';

/* ---------- 1 · a pile of tasks loses its top ---------- */
function pile(k: Kit): Beat {
  const g = new THREE.Group();
  const T = [{ d: 2, c: C.rust, p: [0, 6.6] }, { d: 5, c: C.ochre, p: [-2.6, 4] }, { d: 3, c: C.plum, p: [2.6, 4] }, { d: 9, c: C.teal, p: [-5.2, 1.4] }, { d: 6, c: C.sage, p: [0, 1.4] }] as const;
  const blocks = T.map((x) => { const b = k.block(4.9, 2.4, 2, x.c, `${x.d} days`, 1.7, x.d === 5 || x.d === 6 ? C.ink : C.cream); g.add(b.g); return b; });
  const who = k.tag('who moves up?', 1.6, C.rust), done = k.tag('done!', 1.5, C.sage), due = k.tag('due in...', 1.35, C.plum);
  who.position.set(0, 7, 1); done.position.set(6.8, 6.6, 1); due.position.set(-5.4, 7.6, 1);
  g.add(who, done, due);
  return {
    from: 0, to: 22, g,
    focus: (t) => track(t, [[7.6, [0, 6.6, 1.2]], [9.4, null], [10.2, [5, 8.6, 1.2]], [12, null], [16, [2.6, 6.6, 1.2]], [18.4, null]]),
    update(t) {
      const off = smooth(seg(t, 10.2, 11.4)), fix = smooth(seg(t, 16, 17)), end = smooth(seg(t, 17, 17.8));
      T.forEach((x, i) => {
        const a = 0.4 + (4 - i) * 0.5, p = bounce(seg(t, a, a + 0.7)), w = Math.sin(t * 7) * 0.05 * hold(t, 11, 16, 0.6);
        const b = blocks[i]!;
        let px = x.p[0] as number, py = x.p[1] as number, pz = 0;
        if (i === 0) { px += off * 5.4; py += off * 1.9 + Math.sin(Math.PI * off) * 0.8; pz = Math.sin(Math.PI * off) * 2; }
        // after the pop: 3 goes up, 6 takes its place
        if (i === 2) { px = lerp(px, 0, fix); py = lerp(py, 6.6, fix); pz = Math.sin(Math.PI * fix) * 1.6; }
        if (i === 4) { px = lerp(px, 2.6, end); py = lerp(py, 4, end); pz = Math.sin(Math.PI * end) * 2; }
        b.g.visible = t > a;
        b.g.position.set(px + w * (i % 2 ? 1 : -1), lerp(14, py, p) + Math.sin(t * 1.6 + i) * 0.03, pz);
        b.g.rotation.z = (i === 0 ? off * -0.14 : 0) + w * 0.4;
        b.mat.color.copy(col(x.c)).lerp(col(C.stone), i === 0 ? off * 0.7 : 0);
      });
      pop(who, t, 12, 15.8); pop(done, t, 11.2, 21.4); pop(due, t, 6, 10);
    },
  };
}

/* ---------- 2 · push climbs, pop sinks ---------- */
const TOK: Token[] = [
  { v: '2', path: [[21.2, 0], [42, 2], [94.6, 0]] },
  { v: '5', path: [[21.5, 1]] },
  { v: '3', path: [[21.8, 2], [36, 5], [101, 2]] },
  { v: '9', path: [[22.1, 3]] },
  { v: '6', path: [[22.4, 4]] },
  { v: '1', path: [[28.9, 100], [30, 5], [36, 2], [42, 0], [75.2, 101]], lowUntil: 75.2, until: 88.4 },
  { v: '4', path: [[52.4, 100], [53.6, 6], [78, 102], [80.6, 0], [94.6, 2], [101, 5]] },
];
/** [from, to, slot a, slot b, words, verdict is a swap]. */
const LOOK: [number, number, number, number, string, boolean][] = [
  [34, 38, 5, 2, '1 < 3: swap', true], [40, 44, 2, 0, '1 < 2: swap', true], [56, 60, 6, 2, '4 > 2: stay', false],
  [92, 96.6, 0, 2, '4 > 2: swap', true], [99, 103, 2, 5, '4 > 3: swap', true],
];
function climb(k: Kit): Beat {
  const g = new THREE.Group();
  const h = twin(k, TOK, { slots: 7, at: 21.2, rowAt: 23.4, hue: C.plum, width: 17, extra: { 100: { tree: [7.8, 8.8, 1], row: [6.9, 4.6, 5.5] }, 101: { tree: [-7, 9.3, 0.5], row: [-6.9, 3.4, 4.4] }, 102: { tree: [6.6, 7.6, 1.4], row: [6.9, 4, 5.4] } } });
  const board = k.block(6.2, 1.9, 0.9, C.teal), say = flip(k, LOOK.map((l) => l[4]), 1.45, C.cream, 5.6);
  say.g.position.z = 0.54; board.g.add(say.g);
  const up = k.tag('climbs up', 1.4, C.teal), down = k.tag('sinks down', 1.4, C.rust), hole = k.tag('a hole!', 1.5, C.rust), gone = k.tag('popped', 1.25, C.sage), last = k.tag('last one', 1.25, C.ochre), path = k.tag('one path only', 1.4, C.rust), small = k.tag('smaller child', 1.25, C.sage);
  up.position.set(5.6, 9.4, 0.5); down.position.set(5.6, 9.4, 0.5); hole.position.set(0, 9, 1); gone.position.set(-7, 7.4, 1); last.position.set(6.4, 5.6, 2); path.position.set(5.6, 9.4, 0.5); small.position.set(5.2, 8.6, 1.4);
  g.add(h.g, board.g, up, down, hole, gone, last, path, small);
  const f = h.face, R = (i: number): V3 => [h.X(i), 2.2, 5.3];
  return {
    from: 22, to: 116, g,
    focus: (t) => track(t, [[26.8, R(0)], [28.4, null], [30, f(5)], [32, R(5)], [34, f(2)], [36, f(2)], [38.4, f(2)], [40, f(0)], [44.4, f(0)], [46, null], [53.6, f(6)], [56, f(2)], [59.4, null], [75.2, f(0)], [77, null], [78, R(6)], [80.6, f(0)], [82.6, null], [90, f(1)], [92, f(2)], [94.6, f(2)], [97, f(2)], [99, f(5)], [101, f(5)], [103.4, f(5)], [106.6, null]]),
    update(t) {
      const now = LOOK.find((l) => t >= l[0] && t < l[1]), n = t < 30 ? 5 : t < 53.6 ? 6 : t < 78 ? 7 : 6;
      h.render(t, {
        size: n,
        tint: (i, s) => {
          const v = TOK[i]!.v, hero = (v === '1' && t < 50) || (v === '4' && t > 52 && t < 109);
          if (now) {
            const p = smooth(seg(t, now[0], now[0] + 0.3)) * (1 - smooth(seg(t, now[1] - 0.4, now[1])));
            if (!hero && (s === now[2] || s === now[3])) return [C.sage, p];
          }
          if (v === '1' && t > 75) return [C.stone, smooth(seg(t, 75.2, 76.2)) * 0.6];
          if (t > 62 && t < 70) { const w = [6, 2, 0].indexOf(s); if (w >= 0) return [C.rust, hold(t, 63 + w * 0.6, 69.6, 0.4)]; }
          if (t > 110.6 && [0, 2, 5].includes(s)) return [C.rust, hold(t, 110.8 + [0, 2, 5].indexOf(s) * 0.6, 115.6, 0.4)];
          if (t > 89.6 && t < 92 && (s === 1 || s === 2)) return [C.ochre, hold(t, 89.8, 92, 0.25)];
          return hero ? [C.ochre, t > 100 ? 1 - seg(t, 107.8, 108.6) : t > 60 && t < 78 ? 1 - hold(t, 60, 78, 0.6) : 1] : null;
        },
      });
      const at = LOOK.filter((l) => t >= l[0] - 0.1).pop();
      say.show(at?.[4] ?? '');
      const vis = LOOK.reduce((m, l) => Math.max(m, hold(t, l[0], l[1], 0.35)), 0);
      board.g.visible = vis > 0.01;
      board.g.scale.setScalar(Math.max(0.001, vis));
      board.g.position.set(-5.8, 9.4, 0.5);
      board.mat.color.copy(col(C.teal)).lerp(col(C.rust), at?.[5] ? 1 : 0);
      pop(up, t, 46, 51.4); pop(path, t, 62.6, 69.6);
      if (t > 100) pop(path, t, 110.8, 115.6);
      pop(hole, t, 76.4, 79.8); pop(gone, t, 76, 88); pop(last, t, 78.8, 82); pop(small, t, 92.2, 96.4); pop(down, t, 104, 110.4);
    },
  };
}

/* ---------- 3 · twenty levels are enough for a million ---------- */
const LV = 20;
function stairs(k: Kit): Beat {
  const g = new THREE.Group(), K = new THREE.Color();
  const DX = 0.94, X = (i: number) => (i - (LV - 1) / 2) * DX, H = (i: number) => 9 - i * 0.43;
  const steps = k.mob(k.rounded(0.92, 1, 3, 0.1), LV);
  const heavy = k.ball(0.7, C.rust), light = k.ball(0.7, C.teal);
  const top = k.tag('level 1: one item', 1.25, C.ochre), bottom = k.tag('level 20', 1.25, C.ochre);
  top.position.set(X(4), 10.6, 1); bottom.position.set(X(17), 3.2, 0.5);
  const sink = k.tag('pop: sink', 1.2, C.rust), rise = k.tag('push: climb', 1.2, C.teal);
  const verdict = k.plaque('O(log n)', 'one step per level', C.sage);
  const count = k.block(6.2, 2, 0.9, C.plum), say = flip(k, Array.from({ length: LV }, (_, i) => `${i} steps`), 1.6, C.cream);
  say.g.position.z = 0.54; count.g.add(say.g);
  g.add(steps.m, heavy, light, top, bottom, sink, rise, verdict, count.g);
  const DROP = 128, PER = 0.52;
  /** Ball position after u steps, hopping from tread to tread. */
  const tread = (u: number, z: number): V3 => { const i = Math.min(LV - 2, Math.floor(u)), f = clamp(u - i); return [lerp(X(i), X(i + 1), f), lerp(H(i), H(i + 1), f) + 0.72 + Math.sin(Math.PI * f) * 0.7, z]; };
  return {
    from: 116, to: 172, g,
    focus: (t) => track(t, [[120.6, [X(2), H(2), 1.5]], [122.6, [X(9), H(9), 1.5]], [124.8, [X(19), H(19), 1.5]], [127, null]]),
    update(t) {
      const u = clamp((t - DROP) / PER, 0, LV - 1), v = t > 142 ? clamp((t - 142) / PER, 0, LV - 1) : 0;
      const reach = t < 122.6 ? 2 * smooth(seg(t, 120.6, 121.4)) : t < 124.8 ? lerp(2, 9, smooth(seg(t, 122.6, 123.6))) : lerp(9, 19, smooth(seg(t, 124.8, 126)));
      for (let i = 0; i < LV; i++) {
        const p = outBack(seg(t, 115.4 + i * 0.12, 116.1 + i * 0.12)), hot = t > DROP && t < 141 ? clamp(1 - Math.abs(u - i)) : 0, cool = t > 142 && t < 154 ? clamp(1 - Math.abs(LV - 1 - v - i)) : 0, wave = t > 154 ? Math.max(0, Math.sin(t * 2.4 - i * 0.45)) * 0.35 : 0;
        K.copy(col(i % 2 ? C.cream : '#f3d9ae')).lerp(col(C.ochre), clamp(reach - i + 1) * (1 - seg(t, 127, 128)) + wave).lerp(col(C.rust), hot).lerp(col(C.teal), cool);
        steps.put(i, X(i), (H(i) * p) / 2, -0.6, p > 0.01 ? 1 : 0, Math.max(0.01, H(i) * p), K);
      }
      steps.flush();
      // after both trips the balls keep hopping, one down and one up
      const loop = t > 155 ? ((t - 155) * 1.9) % (2 * (LV - 1)) : 0, back = loop > LV - 1 ? 2 * (LV - 1) - loop : loop;
      heavy.position.set(...tread(t > 155 ? back : u, t > 142 && t < 155 ? 0.2 : 0));
      heavy.position.y += lerp(5, 0, bounce(seg(t, 127, 127.8)));
      heavy.visible = t > 127 && !(t > 141.4 && t < 155);
      light.position.set(...tread(t > 155 ? LV - 1 - back : LV - 1 - v, t > 155 ? -1.2 : 0));
      light.visible = t > 141.6;
      say.show(`${Math.round(t < 141.6 ? u : v)} steps`);
      pop(count.g, t, 127.4, 154);
      count.g.position.set(5.6, 9.2, -0.5);
      pop(top, t, 118, 126.6); pop(bottom, t, 118.8, 140);
      sink.position.copy(heavy.position).add(new THREE.Vector3(0.6, 1.9, 0)); pop(sink, t, 128.4, 138.6);
      rise.position.copy(light.position).add(new THREE.Vector3(0.6, 1.9, 0)); pop(rise, t, 142.2, 153.4);
      verdict.visible = t > 146.4;
      verdict.position.set(5.2, lerp(12, 0, bounce(seg(t, 146.4, 147.2))), 4.2);
      verdict.rotation.y = -0.1;
    },
  };
}

const w = (i: string, more?: [string, string]): Watch => [['x', '1'], ['i', i], ...(more ? [more] : [])];
const s4 = (i: string, more?: [string, string]): Watch => [['i', i], ...(more ? [more] : [])];
const program: Program[] = [
  {
    from: 0, to: 22, file: 'todo.py',
    code: ['from heapq import heappop', '', '# days until each task is due', 'todo = [2, 5, 3, 9, 6]', '', '# finish the most urgent one', 'print(heappop(todo))', 'print(todo)'],
    typing: [{ from: 4.9, to: 7.4, a: 1, b: 8 }],
    steps: [
      { at: 7.6, line: 4, watch: [['tasks', '5'], ['todo[0]', '2']] },
      { at: 10.2, line: 7, out: '2', watch: [['tasks', '4'], ['todo[0]', '?']] },
      { at: 16, line: 8, out: '[3, 5, 6, 9]', watch: [['tasks', '4'], ['todo[0]', '3']] },
    ],
  },
  {
    from: 22, to: 70, file: 'push.py',
    code: ['def push(h, x):', '    h.append(x)', '    i = len(h) - 1', '    while i > 0:', '        p = (i - 1) // 2', '        if h[p] <= h[i]:', '            break', '        h[p], h[i] = h[i], h[p]', '        i = p'],
    typing: [{ from: 22.6, to: 26.2, a: 1, b: 9 }],
    steps: [
      { at: 26.6, line: 0, in: 'todo = [2, 5, 3, 9, 6]', watch: [['tasks', '5']] },
      { at: 28.6, line: 0, in: 'push(todo, 1)', watch: [['x', '1']] },
      { at: 30, line: 2, watch: [['x', '1'], ['tasks', '6']] },
      { at: 32, line: 3, watch: w('5') },
      { at: 34, line: 5, watch: w('5', ['p', '2']) },
      { at: 36, line: 8, watch: w('5', ['p', '2']) },
      { at: 38.4, line: 9, watch: w('2') },
      { at: 40, line: 5, watch: w('2', ['p', '0']) },
      { at: 42, line: 8, watch: w('2', ['p', '0']) },
      { at: 44.4, line: 9, watch: w('0') },
      { at: 46, line: 4, watch: w('0') },
      { at: 47.8, line: 0, in: 'todo', out: '[1, 5, 2, 9, 6, 3]', watch: [['tasks', '6'], ['todo[0]', '1']] },
      { at: 52, line: 0, in: 'push(todo, 4)', watch: [['x', '4']] },
      { at: 53.6, line: 2, watch: [['x', '4'], ['i', '6']] },
      { at: 56, line: 5, watch: [['x', '4'], ['i', '6'], ['p', '2']] },
      { at: 58, line: 7, watch: [['x', '4'], ['i', '6'], ['p', '2']] },
      { at: 60, line: 0, in: 'todo', out: '[1, 5, 2, 9, 6, 3, 4]', watch: [['tasks', '7'], ['todo[0]', '1']] },
    ],
  },
  {
    from: 70, to: 86, file: 'pop.py',
    code: ['def pop(h):', '    top = h[0]', '    last = h.pop()', '    if h:', '        h[0] = last', '        sink(h, 0)', '    return top'],
    typing: [{ from: 70.2, to: 73, a: 1, b: 7 }],
    steps: [
      { at: 73.6, line: 0, in: 'pop(todo)', watch: [['tasks', '7']] },
      { at: 75.2, line: 2, watch: [['top', '1']] },
      { at: 78, line: 3, watch: [['top', '1'], ['last', '4']] },
      { at: 80.6, line: 5, watch: [['top', '1'], ['h[0]', '4']] },
      { at: 83.4, line: 6, watch: [['top', '1'], ['h[0]', '4']] },
    ],
  },
  {
    from: 86, to: 116, file: 'sink.py',
    code: ['def sink(h, i):', '    n = len(h)', '    while 2 * i + 1 < n:', '        c = 2 * i + 1', '        r = c + 1', '        if r < n and h[r] < h[c]:', '            c = r', '        if h[i] <= h[c]:', '            break', '        h[i], h[c] = h[c], h[i]', '        i = c'],
    typing: [{ from: 86.2, to: 89.6, a: 1, b: 11 }],
    steps: [
      { at: 90, line: 4, watch: s4('0', ['c', '1']) },
      { at: 92, line: 7, watch: s4('0', ['c', '2']) },
      { at: 94.6, line: 10, watch: s4('0', ['c', '2']) },
      { at: 97, line: 11, watch: s4('2') },
      { at: 99, line: 4, watch: s4('2', ['c', '5']) },
      { at: 101, line: 10, watch: s4('2', ['c', '5']) },
      { at: 103.4, line: 11, watch: s4('5') },
      { at: 105, line: 3, watch: s4('5', ['n', '6']) },
      { at: 107, line: 0, in: 'todo', out: '[2, 5, 3, 9, 6, 4]', watch: [['tasks', '6'], ['todo[0]', '2']] },
    ],
  },
  {
    from: 116, to: 172, file: 'longest_way.py',
    code: ['import math', '', '# longest way up or down', 'for n in [7, 1000, 1_000_000]:', '    steps = int(math.log2(n))', '    print(n, "items:", steps)'],
    typing: [{ from: 116.6, to: 120.2, a: 1, b: 6 }],
    steps: [
      { at: 120.6, line: 6, out: '7 items: 2', watch: [['n', '7'], ['steps', '2']] },
      { at: 122.6, line: 6, out: '1000 items: 9', watch: [['n', '1000'], ['steps', '9']] },
      { at: 124.8, line: 6, out: '1000000 items: 19', watch: [['n', '1000000'], ['steps', '19']] },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 21.6, 'Take the top: a hole!'],
    [22.4, 69.6, 'Push: climb up'],
    [70.4, 85.6, 'Pop: fill the hole'],
    [86, 115.6, 'Then sink down'],
    [116.4, 171.4, 'Why it is so quick'],
  ],
  captions: [
    [4.8, 9.8, 'Five tasks. The one due first is [r:on top].'],
    [10.2, 11.8, 'Done! Take it off.'],
    [12, 15.8, 'Oh no, [r:a hole]. Who moves up now?'],
    [16, 21.6, 'The next most urgent does. [t:How is it found?]'],
    [22.4, 26.4, 'Let us build it ourselves. First: [t:adding].'],
    [26.6, 29.8, 'A new task is due in [o:1 day]. Where does it go?'],
    [30, 33.8, 'At the [o:end] first, so there is never a gap.'],
    [34, 38.2, 'But 3 is its parent, and 1 is smaller: [r:swap]!'],
    [38.4, 41.8, 'Now its parent is 2. Still bigger...'],
    [42, 45.8, '...so [r:swap] again. It reached the top!'],
    [46, 51.8, 'This is called [t:sifting up].'],
    [52, 55.8, 'Add a 4. It also starts at the end.'],
    [56, 59.8, 'Its parent 2 is smaller. [s:It stays]. Done!'],
    [60, 69.6, 'At worst it climbs [r:one path] to the top.'],
    [70.4, 75, 'Now take the top away: [t:pop].'],
    [75.2, 77.8, 'The 1 leaves, and there is our hole.'],
    [78, 82.8, 'The [o:last one] jumps in, so no gap appears.'],
    [83, 86, 'But 4 is [r:too big] for the top.'],
    [86.2, 91.8, 'So let it sink. Look at both children: 5 and 2.'],
    [92, 98.8, 'Swap with the [s:smaller] one, so the rule holds.'],
    [99, 103.2, 'One more child, 3, is smaller: [r:swap].'],
    [103.4, 107.6, 'No children left. 4 has [o:found its place].'],
    [107.8, 115.6, 'That is [r:sifting down]. Again just one path.'],
    [116.4, 120.4, 'How long can such a path be?'],
    [120.6, 124.6, 'Each level holds [o:twice as many] items.'],
    [124.8, 127.8, 'So a million items need only [s:20 levels].'],
    [128, 134, 'Count the hops from the top to the bottom...'],
    [134.2, 141.4, '[r:19 swaps] at most, for a million items!'],
    [141.6, 146.2, 'And climbing up is just as short.'],
    [146.4, 153, 'So push and pop are both [s:O(log n)].'],
    [153.2, 161.4, 'Your phone finds its next reminder this way.'],
    [161.6, 171.4, 'Next: a messy list becomes a heap, [t:all at once].'],
  ],
  shots: [
    [0, 0, 0, 4.9, 0, 22, 10, 36, 1.15],
    [4.4, 0, 0.4, 5.1, 0, 12, 12, 37, 1.15],
    [12, 0, 0.6, 5.3, 0, -10, 10, 36, 1.15],
    [21, 0, 0.4, 5.1, 0, -18, 13, 37, 1.15],
    [25, 1, 0, 4.2, 1, 14, 16, 39, 1.15],
    [36, 1, 0.4, 4.3, 1, -4, 15, 38, 1.15],
    [48, 1, 0, 4.2, 1, -14, 18, 39, 1.15],
    [60, 1, 0.4, 4.3, 1, 6, 16, 38, 1.15],
    [72, 1, 0, 4.2, 1, 14, 18, 39, 1.15],
    [84, 1, 0, 4.3, 1, 0, 15, 39, 1.15],
    [98, 1, 0.4, 4.3, 1, -12, 17, 38, 1.15],
    [115, 1, 0, 4.2, 1, 8, 16, 39, 1.15],
    [119, 2, 0, 5, 0, -20, 14, 38, 1.15],
    [132, 2, 0, 5, 0, -4, 18, 37, 1.15],
    [146, 2, 0, 5, 0, 12, 14, 38, 1.15],
    [160, 2, 0, 5, 0, -6, 17, 37, 1.15],
    [172, 2, 0, 5, 0, -18, 13, 38, 1.15],
  ],
  build: (ctx) => playBeats(ctx, [pile, climb, stairs]),
};
