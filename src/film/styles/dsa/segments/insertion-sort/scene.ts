import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { bounce, C, clamp, hold, keys, lerp, outBack, seg, smooth, stepAt } from '../../ease';
import { col, pop, type Kit } from '../../kit';
import { flip, grid } from '../../pieces';
import type { Program, SegmentScene, Step, Watch } from '../../segment';

const K = new THREE.Color();

/* ---------- 1 · a hand of cards ---------- */
const HAND = [5, 9, 2, 7, 4];
const DEAL = HAND.map((_, i) => 8 + i * 2.5);
/** Place of card i in the fan once cards 0..n are held. */
const fanSlot = (i: number, n: number) => HAND.slice(0, n + 1).filter((v) => v < HAND[i]!).length - n / 2;
function cards(k: Kit): Beat {
  const g = new THREE.Group(), RAD = 9.4, PIV = -2.2;
  const rail = k.mesh(k.geo('fanrail', () => new THREE.TorusGeometry(7.6, 0.42, 14, 60, 1.5).rotateZ(Math.PI / 2 - 0.75)), C.deep);
  rail.position.set(0, PIV, -1);
  const hues = [C.teal, C.plum, C.ochre, C.rust, C.sage];
  const list = HAND.map((v, i) => {
    const b = k.block(2.7, 3.9, 0.36, C.paper, String(v), 2.7);
    for (const s of [-1, 1]) { const d = k.ball(0.26, hues[i]!); d.position.set(s * 0.95, s * -1.5, 0.2); d.scale.z = 0.5; b.g.add(d); }
    g.add(b.g);
    return b;
  });
  const mat = k.box(15.5, 0.4, 3.2, C.sage, 0.18);
  mat.position.set(0, 0.2, 4);
  const ok = k.tag('always in order', 1.4, C.sage);
  ok.position.set(-6.6, 8.6, 0);
  g.add(rail, mat, ok);
  return {
    from: 0, to: 24, g,
    focus: (t) => { const i = stepAt(t, DEAL); return i >= 0 && t < 20 ? [list[i]!.g.position.x, list[i]!.g.position.y, list[i]!.g.position.z + 0.3] : null; },
    update(t) {
      rail.position.y = lerp(PIV - 9, PIV, smooth(seg(t, 0.4, 1.6)));
      pop(mat, t, 0.3);
      list.forEach((b, i) => {
        const a = 0.6 + i * 0.3, d = DEAL[i]!, p = smooth(seg(t, d, d + 1.1));
        const slot = keys(t, DEAL.map((x, n) => [n <= i ? 0 : x + 0.15, fanSlot(i, Math.max(i, n))] as const), 0.8);
        const an = slot * 0.27, rx = (i - 2) * 3;
        const ready = t < d ? Math.max(0, Math.sin(t * 2.2 - i * 0.9)) * 0.35 : 0;
        const x0 = rx, y0 = 2.4 + ready + (1 - smooth(seg(t, a, a + 0.6))) * -3, x1 = Math.sin(an) * RAD, y1 = PIV + Math.cos(an) * RAD;
        b.g.visible = t > a;
        b.g.position.set(lerp(x0, x1, p), lerp(y0, y1, p) + 2.2 * Math.sin(Math.PI * p) * (1 - p), lerp(4, 0.18 * slot, p) + Math.sin(Math.PI * p) * 1.4);
        b.g.rotation.z = -an * p + Math.sin(t * 1.4 + i) * 0.012;
        b.g.rotation.x = -0.1 * (1 - p);
        b.g.scale.setScalar(Math.max(0.001, seg(t, a, a + 0.3)));
        b.mat.color.copy(col(C.paper)).lerp(col(C.ochre), hold(t, d, d + 1.9, 0.4) * 0.6);
      });
      pop(ok, t, 19, 23.4);
    },
  };
}

/* ---------- 2 · take, shift, insert ---------- */
const START = [5, 2, 4, 1, 3];
interface Ev { at: number; kind: 'take' | 'shift' | 'place'; v: number; w: number; slot: number; i: number }
const TIMES = [35, 38, 41, 44, 46.4, 48.8, 51.6, 53.4, 55, 56.6, 58.4, 61, 63, 64.6, 66.4];
const EVENTS: Ev[] = [], PATHS = new Map<number, [number, number][]>(START.map((v, i) => [v, [[0, i]]]));
{
  const a = [...START];
  const next = () => TIMES[EVENTS.length]!;
  for (let i = 1; i < a.length; i++) {
    const v = a[i]!;
    let j = i;
    EVENTS.push({ at: next(), kind: 'take', v, w: 0, slot: i, i });
    while (j > 0 && a[j - 1]! > v) {
      const at = next(), w = a[j - 1]!;
      EVENTS.push({ at, kind: 'shift', v, w, slot: j, i });
      PATHS.get(w)!.push([at + 0.2, j]);
      a[j] = w; j--;
      PATHS.get(v)!.push([at + 0.45, j]);
    }
    EVENTS.push({ at: next(), kind: 'place', v, w: a[j - 1] ?? 0, slot: j, i });
    a[j] = v;
  }
}
const at2 = EVENTS.map((e) => e.at);
function shift(k: Kit): Beat {
  const g = new THREE.Group(), X = (s: number) => (s - 2) * 3.1, H = (v: number) => 1.5 + v * 0.58;
  const table = k.box(16.6, 0.7, 4, C.deep, 0.25), felt = k.box(1, 0.3, 3.2, C.sage, 0.12);
  g.add(table, felt);
  const bars = START.map((v) => {
    const h = H(v), b = k.block(2.5, h, 0.9, C.ochre);
    const n = k.text(String(v), 1.9);
    n.position.set(0, h / 2 - 1, 0.52);
    b.g.add(n); g.add(b.g);
    const mine = EVENTS.filter((e) => e.v === v && e.kind !== 'shift').map((e) => [e.at, e.kind === 'take' ? 1 : 0] as const);
    return { ...b, v, h, lift: [[0, 0] as const, ...mine] };
  });
  const says = EVENTS.map((e) => {
    const s = k.tag(e.kind === 'take' ? `take the ${e.v}` : e.kind === 'shift' ? `${e.w} > ${e.v}, shift` : e.w ? `${e.w} < ${e.v}, stop` : 'at the start, stop', 1.45, e.kind === 'take' ? C.teal : e.kind === 'shift' ? C.rust : C.sage);
    s.position.set(-5.4, 9.6, 0);
    g.add(s);
    return s;
  });
  const sorted = k.tag('sorted', 1.4, C.sage), rest = k.tag('not yet', 1.4, C.ochre);
  sorted.position.set(X(0), 0.6, 3); rest.position.set(X(2.5), 0.6, 3);
  g.add(sorted, rest);
  return {
    from: 24, to: 74, g,
    focus: (t) => {
      const i = stepAt(t, at2), e = EVENTS[i];
      if (e && t < 68) { const b = bars.find((q) => q.v === (e.kind === 'shift' ? e.w : e.v))!; return [b.g.position.x, b.g.position.y + 0.4, 0.8]; }
      return track(t, [[29.4, [X(0), 2.6, 0.8]], [31, null], [68.4, [X(4), 3, 0.8]], [70, null]]);
    },
    update(t) {
      table.position.y = lerp(-1, 0.35, smooth(seg(t, 23, 24.2)));

      const w = keys(t, [[0, 0], [31.2, 1], ...EVENTS.filter((e) => e.kind === 'place').map((e) => [e.at + 0.4, e.i + 1] as const)], 0.6);
      felt.visible = w > 0.01;
      felt.scale.x = Math.max(0.01, w * 3.1);
      felt.position.set(X(0) - 1.55 + (w * 3.1) / 2, table.position.y + 0.42, 0.1);
      const cur = EVENTS[stepAt(t, at2)];
      bars.forEach((b, i) => {
        const a = 24.6 + i * 0.25, up = keys(t, b.lift, 0.7), slot = keys(t, PATHS.get(b.v)!, 0.7);
        const cmp = cur?.kind === 'shift' && cur.w === b.v ? hold(t, cur.at, cur.at + 1.3, 0.25) : 0;
        const fine = cur?.kind === 'place' && cur.w === b.v ? hold(t, cur.at, cur.at + 1.4, 0.25) : 0;
        const done = Math.sin(Math.PI * seg(t, 69 + slot * 0.18, 69.7 + slot * 0.18));
        b.g.visible = t > a;
        b.g.position.set(X(slot), lerp(12, 0.9 + b.h / 2, bounce(seg(t, a, a + 0.7))) + up * (5 + Math.sin(t * 2.4) * 0.1) + done * 0.8 + 0.12 * cmp + Math.sin(t * 1.5 + i) * 0.03, up * 0.4);
        b.g.rotation.z = Math.sin(t * 2) * 0.03 * up;
        const inside = clamp(w - slot) * (1 - up);
        b.mat.color.copy(col(C.ochre)).lerp(col(C.sage), Math.max(inside * 0.75, fine)).lerp(col(C.teal), up).lerp(col(C.rust), cmp * 0.75);
      });
      says.forEach((s, i) => pop(s, t, at2[i]! + 0.05, Math.min(at2[i]! + 2.4, at2[i + 1] ?? 99), 0.35));
      pop(sorted, t, 31.4, 73.4);
      pop(rest, t, 32.4, 34.8);
      sorted.position.x = X((Math.max(1, w) - 1) / 2);

    },
  };
}

/* ---------- 3 · counting shifts as tiles ---------- */
const PASS = [1, 2, 3, 4, 5].map((_, i) => 83 + i * 1.3);
function tiles(k: Kit): Beat {
  const g = new THREE.Group(), N = 6;
  const make = (x: number, list: string, c: string) => {
    const w = grid(k, N, N, { pitch: 1.24, standing: true, depth: 0.7 });
    w.g.position.set(x, 0.3, 0);
    const tag = k.tag(list, 1.35, c);
    tag.position.set(x, 9, 0.4);
    const base = k.box(8.2, 0.5, 2, C.deep, 0.2);
    base.position.set(x, 0.25, 0);
    g.add(w.g, tag, base);
    return { w, tag, base };
  };
  const bad = make(-4.9, '6 5 4 3 2 1', C.rust), good = make(4.9, '1 2 3 4 6 5', C.sage);
  const nb = flip(k, Array.from({ length: 16 }, (_, i) => `${i} shifts`), 1.5, C.cream), signB = k.block(5.2, 1.9, 0.8, C.rust);
  nb.g.position.z = 0.48; signB.g.add(nb.g);
  const ng = flip(k, ['0 shifts', '1 shift'], 1.5, C.cream), signG = k.block(5.2, 1.9, 0.8, C.sage);
  ng.g.position.z = 0.48; signG.g.add(ng.g);
  g.add(signB.g, signG.g);
  return {
    from: 74, to: 112, g,
    focus: (t) => { const i = stepAt(t, PASS); if (i >= 0 && t < 89.6) return [-7.5 + i * 0.6, bad.w.at(i + 1, 0)[1] + 0.3, 0.8]; return track(t, [[90.4, [-4.9, 1.2, 4]], [92, null], [96, [good.w.at(5, 0)[0] + 4.9, 1.1, 0.8]], [98, null]]); },
    update(t) {
      let count = 0;
      bad.w.render((r, c) => {
        const a = 75 + (N - 1 - r) * 0.12 + c * 0.06, mine = c < r ? smooth(seg(t, PASS[r - 1]! + c * 0.08, PASS[r - 1]! + c * 0.08 + 0.3)) : 0;
        if (c < r && t > PASS[r - 1]! + c * 0.08 + 0.1) count++;
        const other = c >= r ? hold(t, 101.4, 108, 0.7) : 0;
        return { show: outBack(seg(t, a, a + 0.5)), tint: mine > 0 ? [C.rust, mine] : [C.blush, other], lift: Math.sin(Math.PI * mine) * 0.7 + Math.sin(t * 1.6 + c * 0.5 - r * 0.4) * 0.05 + other * 0.2 };
      });
      good.w.render((r, c) => {
        const a = 75.6 + (N - 1 - r) * 0.12 + c * 0.06, hit = r === 5 && c === 0 ? smooth(seg(t, 96, 96.5)) : 0, look = r > 0 && c === 0 ? Math.sin(Math.PI * seg(t, 95 + r * 0.2, 95.6 + r * 0.2)) : 0;
        return { show: outBack(seg(t, a, a + 0.5)), tint: hit > 0 ? [C.sage, hit] : [C.ochre, look * 0.7], lift: Math.sin(Math.PI * hit) * 0.9 + look * 0.3 + Math.sin(t * 1.6 + c * 0.5 - r * 0.4 + 2) * 0.05 };
      });
      pop(bad.base, t, 74.6); pop(good.base, t, 75);
      pop(bad.tag, t, 79, 111.4); pop(good.tag, t, 93.6, 111.4);
      nb.show(`${count} shifts`); ng.show(t > 96.2 ? '1 shift' : '0 shifts');
      signB.g.visible = t > 81.8; signG.g.visible = t > 94;
      signB.g.position.set(-4.9, lerp(12, 1, bounce(seg(t, 81.8, 82.5))), 3.4);
      signG.g.position.set(4.9, lerp(12, 1, bounce(seg(t, 94, 94.7))), 3.4);
    },
  };
}

/* ---------- 4 · the late message ---------- */
function chat(k: Kit): Beat {
  const g = new THREE.Group(), tilt = new THREE.Group();
  const body = k.box(12.4, 11, 0.9, C.ink, 0.5), glass = k.box(11.6, 10.1, 0.4, C.cream, 0.3);
  body.position.y = 5.6; glass.position.set(0, 5.6, 0.36);
  tilt.add(body, glass); tilt.rotation.x = -0.1;
  g.add(tilt);
  const Y = (s: number) => 9.75 - s * 2.02;
  const msgs = [['09:01 hi', C.blush, 0], ['09:02 lunch?', C.ochre, 1], ['09:05 yes!', C.blush, 2], ['09:06 great', C.ochre, 3]] as const;
  const list = msgs.map(([s, c, i]) => { const b = k.block(7.6, 1.7, 0.8, c, s, 1.4); tilt.add(b.g); return { ...b, i, side: i % 2 ? 1.6 : -1.6 }; });
  const late = k.block(7.6, 1.7, 0.8, C.teal, '09:03 where?', 1.4, C.cream);
  tilt.add(late.g);
  const tag = k.tag('late!', 1.4, C.rust);
  g.add(tag);
  // shifted down one by one: 09:06 first, then 09:05
  const moves: Record<number, number> = { 3: 126.6, 2: 129 };
  return {
    from: 112, to: 144, g,
    focus: (t) => track(t, [[119.2, [-1.6, Y(0), 1]], [120.8, null], [122.4, [1.6, Y(4) + 0.6, 2]], [124, null], [126.6, [1.6, Y(4), 1]], [128, null], [129, [-1.6, Y(3), 1]], [130.4, null], [131.6, [0, Y(2), 1]], [133.2, null], [134.6, [0, Y(2), 1]], [136, null]]),
    update(t) {
      tilt.position.y = lerp(-13, 0, smooth(seg(t, 112, 113.6)));
      list.forEach((b) => {
        const a = 114 + b.i * 0.9, m = moves[b.i], down = m ? keys(t, [[0, 0], [m, 1]], 0.8) : 0, wig = m ? Math.sin(Math.PI * seg(t, m, m + 0.8)) : 0;
        const p = smooth(seg(t, a, a + 0.6));
        b.g.visible = p > 0;
        b.g.position.set(b.side, Y(b.i + down) - (1 - p) * 0.6, 0.9 + (1 - p) * 6 + wig * 0.5 + Math.sin(t * 1.6 + b.i) * 0.04);
        b.g.scale.setScalar(Math.max(0.001, p));
        b.mat.color.copy(col(b.i % 2 ? C.ochre : C.blush)).lerp(col(C.rust), wig * 0.6);
      });
      const slot = keys(t, [[0, 4], [126.9, 3], [129.3, 2]], 0.8), out = 1 - smooth(seg(t, 131.6, 132.3));
      late.g.visible = t > 121.6;
      late.g.position.set(lerp(12, lerp(0, 2.2, out), smooth(seg(t, 121.6, 122.6))), Y(slot), 0.9 + out * 1.6 + Math.sin(t * 2) * 0.05);
      late.g.rotation.z = Math.sin(t * 2.4) * 0.02 * out;
      late.mat.color.copy(col(C.teal)).lerp(col(C.sage), hold(t, 132, 143, 0.5));
      pop(tag, t, 122.8, 131.6);
      tag.position.set(7.4, Y(slot) + 1.1 , 3.2);
    },
  };
}

/* ---------- 5 · many small groups ---------- */
const BIG = Array.from({ length: 48 }, (_, i) => (i * 29) % 48);
const ROUND = Array.from({ length: 7 }, (_, i) => 151 + i * 1);
const TRACKS = BIG.map((v, id) => {
  const grp = Math.floor(id / 8), me = id % 8, own = BIG.slice(grp * 8, grp * 8 + 8);
  return ROUND.map((a, n) => {
    const seen = n + 1;
    return [a, me > seen ? me : own.slice(0, seen + 1).filter((w) => w < v).length] as const;
  });
});
function groups(k: Kit): Beat {
  const g = new THREE.Group();
  const bars = k.mob(k.rounded(0.72, 1, 0.8, 0.14), 48), trays: THREE.Object3D[] = [];
  const gx = (n: number) => ((n % 3) - 1) * 6.7, gz = (n: number) => (n < 3 ? -4 : 1.6);
  for (let n = 0; n < 6; n++) { const b = k.box(6.3, 0.5, 1.8, C.deep, 0.18); b.position.set(gx(n), 0.25, gz(n)); g.add(b); trays.push(b); }
  g.add(bars.m);
  const slow = k.plaque('O(n²)', 'all mixed up', C.rust), fast = k.plaque('O(n)', 'nearly sorted', C.sage);
  slow.rotation.y = 0.12; fast.rotation.y = -0.12;
  g.add(slow, fast);
  return {
    from: 144, to: 178, g,
    focus: (t) => track(t, [[149, [gx(3), 2, 2.2]], [150.6, null], [151, [gx(3), 2.4, 2.2]], [153, null], [159, [gx(3), 2.4, 2.2]], [160.4, null], [160.8, [gx(4), 2.4, 2.2]], [162.4, null]]),
    update(t) {
      trays.forEach((b, i) => pop(b, t, 143.6 + i * 0.1));
      BIG.forEach((v, id) => {
        const grp = Math.floor(id / 8), me = id % 8, path = TRACKS[id]!;
        const slot = keys(t, [[0, me], ...path], 0.7);
        const r = ROUND[me - 1], up = r !== undefined ? Math.sin(Math.PI * seg(t, r, r + 0.75)) : 0;
        const h = 0.5 + v * 0.062, a = 144.4 + id * 0.05, p = outBack(seg(t, a, a + 0.5));
        const wave = 0.25 * Math.sin(Math.PI * seg(t, 159.4 + slot * 0.12 + grp * 0.2, 160 + slot * 0.12 + grp * 0.2));
        const sy = Math.max(0.01, h * p);
        const settled = r === undefined ? seg(t, 150.6, 151) : seg(t, r + 0.3, r + 0.8);
        K.copy(col(C.ochre)).lerp(col(C.sage), settled * 0.85).lerp(col(C.teal), up);
        bars.put(id, gx(grp) + (slot - 3.5) * 0.75, 0.5 + sy / 2 + wave + up * 0.4, gz(grp) + up * 1, p > 0 ? 1 : 0, sy, K);
      });
      bars.flush();
      slow.visible = t > 165; fast.visible = t > 168.6;
      slow.position.set(-4.4, lerp(13, 0, bounce(seg(t, 165, 165.8))), 6);
      fast.position.set(4.4, lerp(13, 0, bounce(seg(t, 168.6, 169.4))), 6);
    },
  };
}

/* ---------- the code ---------- */
const w2 = (e: Ev): Watch => [['new', String(e.v)], ['j', String(e.kind === 'shift' ? e.slot - 1 : e.slot)], ['shifts', String(EVENTS.filter((q) => q.kind === 'shift' && q.at <= e.at).length)]];
const program: Program[] = [
  {
    from: 0, to: 24, file: 'hand.py',
    code: ['from bisect import insort', '', 'hand = []', 'for card in (5, 9, 2, 7, 4):', '    # put it where it belongs', '    insort(hand, card)', '    print(hand)'],
    typing: [{ from: 4.9, to: 7.6, a: 1, b: 7 }],
    steps: DEAL.flatMap((a, i): Step[] => [
      { at: a, line: 6, watch: [['card', String(HAND[i])], ['in hand', String(i + 1)]] },
      { at: a + 1.3, line: 7, out: `[${HAND.slice(0, i + 1).sort((p, q) => p - q).join(', ')}]` },
    ]),
  },
  {
    from: 24, to: 74, file: 'insertion.py',
    code: ['hand = [5, 2, 4, 1, 3]', '', 'for i in range(1, len(hand)):', '    new = hand[i]', '    j = i', '    while j > 0 and hand[j-1] > new:', '        hand[j] = hand[j-1]', '        j -= 1', '    hand[j] = new', '', 'print(hand)'],
    typing: [{ from: 24.3, to: 28.8, a: 1, b: 11 }],
    steps: [
      { at: 29.4, line: 1, watch: [['hand', '5 cards']] },
      { at: 32.4, line: 3, watch: [['i', '1'], ['sorted', '1 card']] },
      ...EVENTS.map((e): Step => ({ at: e.at, line: e.kind === 'take' ? 4 : e.kind === 'shift' ? 7 : 9, watch: w2(e) })),
      { at: 68.4, line: 11, out: '[1, 2, 3, 4, 5]', watch: [['sorted', '5 cards'], ['shifts', '7']] },
    ],
  },
  {
    from: 74, to: 112, file: 'count.py',
    code: ['def shifts(a):', '    moves = 0', '    for i, card in enumerate(a):', '        while i and a[i-1] > card:', '            a[i] = a[i-1]', '            i -= 1', '            moves += 1', '        a[i] = card', '    return moves', '', 'print(shifts([6, 5, 4, 3, 2, 1]))', 'print(shifts([1, 2, 3, 4, 6, 5]))', 'print(shifts(list(range(100,0,-1))))'],
    typing: [{ from: 74.3, to: 78.6, a: 1, b: 9 }, { from: 79, to: 80.2, a: 11, b: 11 }, { from: 92.4, to: 93.6, a: 12, b: 12 }, { from: 98.6, to: 99.6, a: 13, b: 13 }],
    steps: [
      { at: 81.4, line: 2, watch: [['n', '6'], ['moves', '0']] },
      ...PASS.map((a, i): Step => ({ at: a, line: 7, watch: [['n', '6'], ['moves', String(((i + 1) * (i + 2)) / 2)]] })),
      { at: 90.4, line: 11, out: '15' },
      { at: 96, line: 12, out: '1', watch: [['n', '6'], ['moves', '1']] },
      { at: 100, line: 13, out: '4950', watch: [['n', '100'], ['moves', '4950']] },
    ],
  },
  {
    from: 112, to: 144, file: 'chat.py',
    code: ['chat = ["09:01 hi", "09:02 lunch?",', '        "09:05 yes!", "09:06 great"]', '', 'late = "09:03 where?"', 'chat.append(late)', '', 'j = 4', 'while chat[j-1] > late:', '    chat[j] = chat[j-1]', '    j -= 1', 'chat[j] = late', 'print(chat[2])'],
    typing: [{ from: 112.3, to: 114.2, a: 1, b: 2 }, { from: 120, to: 121.4, a: 4, b: 5 }, { from: 123.8, to: 125.8, a: 7, b: 12 }],
    steps: [
      { at: 119.2, line: 1, watch: [['messages', '4']] },
      { at: 122.4, line: 5, watch: [['messages', '5']] },
      { at: 126.6, line: 9, watch: [['j', '4'], ['steps', '1']] },
      { at: 129, line: 9, watch: [['j', '3'], ['steps', '2']] },
      { at: 131.6, line: 11, watch: [['j', '2'], ['steps', '2']] },
      { at: 134.6, line: 12, out: '09:03 where?' },
    ],
  },
  {
    from: 144, to: 178, file: 'small_groups.py',
    code: ['# 48 numbers, well mixed', 'b = [i * 29 % 48 for i in range(48)]', '', '# sort each group of 8', 'for s in range(0, 48, 8):', '    b[s:s+8] = sorted(b[s:s+8])', '', 'print(b[:8])', 'print(b[8:16])'],
    typing: [{ from: 144.3, to: 148.2, a: 1, b: 9 }],
    steps: [
      { at: 149, line: 2, watch: [['numbers', '48']] },
      { at: 151, line: 6, watch: [['numbers', '48'], ['groups', '6']] },
      { at: 159, line: 8, out: '[0, 1, 10, 11, 20, 29, 30, 39]' },
      { at: 160.8, line: 9, out: '[2, 3, 12, 21, 22, 31, 40, 41]' },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 23.6, 'Sorting a hand of cards'],
    [24.4, 73.6, 'Take, shift, insert'],
    [74.4, 111.6, 'How much shifting?'],
    [112.4, 143.6, 'The late message'],
    [144.4, 163.6, 'Small pieces, big sorters'],
    [164, 177.2, 'When to use it'],
  ],
  captions: [
    [4.8, 7.8, 'You pick up your cards, [t:one at a time].'],
    [8, 12.8, 'Each new card slides in where it [o:belongs].'],
    [13, 18.6, 'The others make a little room.'],
    [18.8, 23.6, 'You just did [s:insertion sort]. Really!'],
    [24.4, 29, 'Now teach it to a computer. Five cards:'],
    [29.2, 34.8, 'One card alone is always [s:sorted].'],
    [35, 37.8, 'Take the next card, [t:the 2]. It leaves a gap.'],
    [38, 40.8, 'The 5 is bigger, so it [r:shifts] into the gap.'],
    [41, 43.8, 'Nothing left to check: [s:drop it in].'],
    [44, 48.6, 'Next, [t:the 4]. Only the 5 is in its way.'],
    [48.8, 51.4, '2 is smaller, so [s:stop here].'],
    [51.6, 58.2, '[t:The 1] is tiny: [r:everyone] has to shift.'],
    [58.4, 60.8, 'It lands right at the front.'],
    [61, 66.2, 'Last one, [t:the 3]. It walks past 5 and 4.'],
    [66.4, 73.6, 'After every round, the [s:left side] is in order.'],
    [74.4, 79, 'Is that fast? Let us [p:count the shifts].'],
    [79.2, 82.8, 'Worst case: the cards are [r:backwards].'],
    [83, 89.8, '1 shift, then 2, then 3... a growing [r:staircase].'],
    [90, 93.4, '15 shifts for only 6 cards.'],
    [93.6, 98.4, 'But if it is [s:almost sorted]? Just one!'],
    [98.6, 101.2, '100 cards, backwards: [r:4950 shifts].'],
    [101.4, 107.4, 'The staircase is half a square, so we say [r:O(n²)].'],
    [107.6, 111.6, 'Twice the cards, about [r:four times] the work.'],
    [112.4, 118.8, 'Where do we meet almost sorted lists? In a chat.'],
    [119, 121.8, 'Messages are kept in order of [o:time].'],
    [122, 126.2, 'You leave a tunnel, and one arrives [r:late].'],
    [126.4, 131.2, 'It only has to pass the [r:newer ones].'],
    [131.4, 137.4, 'Two small steps, and the chat [s:makes sense].'],
    [137.6, 143.6, 'No need to sort thousands of messages again.'],
    [144.4, 150.6, 'Big mixed list? Cut it into [p:small groups].'],
    [150.8, 158.8, 'A few items are sorted [s:in a blink].'],
    [159, 163.6, 'Python does this too, deep inside its own sort.'],
    [164, 168.2, 'So: [r:slow] when a long list is all mixed up...'],
    [168.4, 172.4, '...but [s:hard to beat] when it is nearly sorted.'],
    [172.6, 177.2, 'And how do we join the groups? [t:Merge sort]!'],
  ],
  shots: [
    [0, 0, 0, 5, 0, -22, 10, 36, 1.14],
    [6, 0, 0, 5, 0, -8, 13, 36, 1.14],
    [15, 0, 0, 5, 0, 10, 12, 36, 1.14],
    [23, 0, 0, 5, 0, 20, 10, 36, 1.14],
    [27, 1, 0, 4.7, 0, 20, 14, 37, 1.12],
    [38, 1, 0, 4.9, 0, 4, 12, 37, 1.12],
    [52, 1, 0, 4.9, 0, -14, 14, 37, 1.12],
    [73, 1, 0, 4.9, 0, 10, 13, 37, 1.12],
    [78, 2, 0, 4.6, 0, 16, 11, 39, 1.08],
    [90, 2, 0, 4.6, 0, -4, 13, 39, 1.08],
    [102, 2, -1.4, 4.6, 0, -14, 14, 37, 1.1],
    [111, 2, 0, 4.6, 0, 8, 12, 39, 1.08],
    [115, 3, 0, 5.2, 0, 18, 9, 37, 1.14],
    [127, 3, 0, 5.2, 0, 2, 10, 37, 1.14],
    [143, 3, 0, 5.2, 0, -16, 11, 37, 1.14],
    [146.6, 4, 0, 2.6, 0, -12, 26, 41],
    [158, 4, 0, 2.6, 0, 6, 22, 39],
    [166, 4, 0, 2.8, 1.4, 4, 18, 38],
    [178, 4, 0, 2.8, 1.4, -10, 20, 38],
  ],
  build: (ctx) => playBeats(ctx, [cards, shift, tiles, chat, groups]),
};
