import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { bounce, C, clamp, hold, keys, lerp, outBack, seg, smooth, stepAt } from '../../ease';
import { col, hop, pop, type Kit, type V3 } from '../../kit';
import { grid, node } from '../../pieces';
import type { Program, SegmentScene, Step, Watch } from '../../segment';

const K = new THREE.Color();

/* ---------- 1 · two chutes, one timeline ---------- */
const PHONE = [8, 11, 14, 17], CAMERA = [9, 10, 15, 18];
const LINE = [...PHONE, ...CAMERA].sort((a, b) => a - b);
const ROLL = LINE.map((_, i) => 9.6 + i * 1.2);
function chutes(k: Kit): Beat {
  const g = new THREE.Group(), slope = Math.atan2(3, 6.6);
  const ramps = [-1, 1].map((s) => {
    const r = k.box(9.4, 0.5, 2.5, s < 0 ? C.teal : C.plum, 0.2);
    r.position.set(s * 5.9, 4.75, -1.4); r.rotation.z = s * slope;
    const leg = k.box(0.6, 6, 0.6, C.deep, 0.2); leg.position.set(s * 8.6, 3, -1.9);
    g.add(r, leg);
    return { r, leg };
  });
  const tray = k.box(17.6, 0.6, 2.8, C.deep, 0.25);
  tray.position.set(0, 0.35, 3);
  const a = k.tag('phone', 1.45, C.teal), b = k.tag('camera', 1.45, C.plum), c = k.tag('one timeline', 1.45, C.sage);
  a.position.set(-6.4, 3, 0.6); b.position.set(6.4, 3, 0.6); c.position.set(0, 3.7, 3);
  g.add(tray, a, b, c);
  const spot = (s: number, q: number): V3 => [s * (2.5 + q * 1.9 * Math.cos(slope)), 4.35 + q * 1.9 * Math.sin(slope) + 0.1, -1.4];
  const balls = LINE.map((h, n) => {
    const left = PHONE.includes(h), own = left ? PHONE : CAMERA, q = own.indexOf(h);
    const o = node(k, String(h), left ? C.teal : C.plum, 0.94);
    g.add(o.g);
    return { ...o, n, s: left ? -1 : 1, q, moves: own.slice(0, q).map((p, i) => [ROLL[LINE.indexOf(p)]! + 0.3, q - i - 1] as const) };
  });
  return {
    from: 0, to: 24, g,
    focus: (t) => { const i = stepAt(t, ROLL); return i >= 0 && t < 19.4 ? [(i - 3.5) * 2.1, 1.7, 3.6] : null; },
    update(t) {
      ramps.forEach((r, i) => { pop(r.r, t, 0.3 + i * 0.2); pop(r.leg, t, 0.5 + i * 0.2); });
      pop(tray, t, 0.7);
      pop(a, t, 3.2, 19.4); pop(b, t, 3.5, 19.4); pop(c, t, 19.6, 23.4);
      balls.forEach((o) => {
        const q = keys(t, [[0, o.q], ...o.moves], 0.7), p = seg(t, ROLL[o.n]!, ROLL[o.n]! + 1), start = 0.8 + o.q * 0.45 + (o.s > 0 ? 0.2 : 0);
        const roll = 1 - smooth(seg(t, start, start + 0.8)), at = spot(o.s, q + roll * 3), end: V3 = [(o.n - 3.5) * 2.1, 1.62, 3];
        o.g.visible = t > start;
        if (p <= 0) o.g.position.set(at[0], at[1] + 0.9 + 0.05 * Math.sin(t * 2.4 - o.q), at[2]);
        else hop(o.g, [spot(o.s, 0)[0], spot(o.s, 0)[1] + 0.9, -1.4], end, smooth(p), 0.8);
        o.g.position.y += p >= 1 ? 0.28 * Math.sin(Math.PI * seg(t, 20 + o.n * 0.2, 20.7 + o.n * 0.2)) : 0;
        o.g.scale.setScalar(Math.max(0.001, seg(t, start, start + 0.2)));
      });
    },
  };
}

/* ---------- 2 · two piles of plates ---------- */
const LEFT = [2, 5, 7], RIGHT = [1, 3, 8];
const TAKE: { at: number; v: number; other: number | null; left: boolean }[] = [
  { at: 37, v: 1, other: 2, left: false }, { at: 40.6, v: 2, other: 3, left: true }, { at: 44, v: 3, other: 5, left: false },
  { at: 47, v: 5, other: 8, left: true }, { at: 49.8, v: 7, other: 8, left: true }, { at: 53, v: 8, other: null, left: false },
];
function plates(k: Kit): Beat {
  const g = new THREE.Group(), TH = 1.25;
  const plate = (v: number, left: boolean) => {
    const r = 1.05 + v * 0.1;
    const m = k.lathe(`plate${v}`, [[0, -0.55], [r * 0.82, -0.52], [r, -0.1], [r * 0.98, 0.35], [r * 0.7, 0.54], [0, 0.54]], left ? C.teal : C.plum);
    const n = k.tag(String(v), 1.75, undefined, C.cream);
    n.position.z = 0.3;
    m.add(n); g.add(m);
    return m;
  };
  const stands = [-5, 5].map((x) => { const b = k.box(5, 0.5, 4.4, C.deep, 0.24); b.position.set(x, 0.25, -1.6); g.add(b); return b; });
  const tray = k.box(18.6, 0.5, 3.6, C.sage, 0.24);
  tray.position.set(0, 0.25, 4);
  g.add(tray);
  const all = TAKE.map((e, i) => {
    const own = e.left ? LEFT : RIGHT, d = own.indexOf(e.v);
    return { ...e, i, m: plate(e.v, e.left), home: [e.left ? -5 : 5, 0.5 + TH * (own.length - d) - TH / 2, -1.6] as V3, end: [(i - 2.5) * 3.05, 1.1, 4] as V3 };
  });
  const says = TAKE.map((e) => { const s = k.tag(e.other === null ? 'the rest follows' : `${e.v} < ${e.other}`, 1.7, e.left ? C.teal : C.plum); s.position.set(0, 5.6, 0); g.add(s); return s; });
  const top = k.tag('smallest on top', 1.4, C.rust);
  top.position.set(0, 6.4, 0);
  g.add(top);
  return {
    from: 24, to: 60, g,
    focus: (t) => {
      const i = stepAt(t, TAKE.map((e) => e.at));
      if (i >= 0 && t < 55.6) { const e = all[i]!; return [e.m.position.x, e.m.position.y + 0.2, e.m.position.z + 1.2]; }
      return track(t, [[33, [-5, 4, -0.4]], [35, null], [56, [7.6, 1.2, 5.6]], [58, null]]);
    },
    update(t) {
      stands.forEach((b, i) => pop(b, t, 23.4 + i * 0.2)); pop(tray, t, 24);
      all.forEach((e) => {
        const a = 24.6 + (e.home[1]) * 0.35 + (e.left ? 0 : 0.3), go = e.at + (e.other === null ? 0.4 : 1.4), p = smooth(seg(t, go, go + 0.9));
        const cmp = Math.max(hold(t, e.at, go + 0.4, 0.3), ...TAKE.map((o) => (o.other === e.v ? hold(t, o.at, o.at + 1.8, 0.3) : 0)));
        e.m.visible = t > a;
        hop(e.m, [e.home[0], lerp(13, e.home[1], bounce(seg(t, a, a + 0.7))) + cmp * 0.35 * (1 - p), e.home[2]], e.end, p, 1.6);
        e.m.position.y += p >= 1 ? 0.3 * Math.sin(Math.PI * seg(t, 56.4 + e.i * 0.18, 57 + e.i * 0.18)) : 0;
        e.m.rotation.y = p * Math.PI * 2;
        e.m.material.color.copy(col(e.left ? C.teal : C.plum)).lerp(col(C.ochre), cmp * 0.55 * (1 - p));
      });
      says.forEach((s, i) => pop(s, t, TAKE[i]!.at + 0.2, TAKE[i + 1]?.at ?? 55.6, 0.4));
      pop(top, t, 28.8, 34.8);
    },
  };
}

/* ---------- 3 · split down, merge up ---------- */
const DATA = [6, 3, 8, 1, 7, 2, 5, 4];
interface Cut { at: number; kind: 'split' | 'merge'; lo: number; n: number; level: number; items: number[] }
const CUTS: Cut[] = [];
const PLACE = new Map<number, { x: [number, number][]; y: [number, number][] }>();
const levelY = (l: number) => 9 - l * 2.35;
const cellX = (i: number, l: number) => { const size = 8 >> l, G = 1 << l; return (i - 3.5) * 1.86 + (Math.floor(i / size) - (G - 1) / 2) * 0.6; };
{
  DATA.forEach((v, i) => PLACE.set(v, { x: [[0, cellX(i, 0)]], y: [[0, levelY(0)]] }));
  const put = (a: number, list: number[], lo: number, l: number) => list.forEach((v, i) => { const p = PLACE.get(v)!; p.x.push([a + i * 0.06, cellX(lo + i, l)]); p.y.push([a + i * 0.06, levelY(l)]); });
  let clock = 74;
  const sort = (list: number[], lo: number, l: number): number[] => {
    if (list.length < 2) return list;
    CUTS.push({ at: clock, kind: 'split', lo, n: list.length, level: l, items: list });
    put(clock + 0.1, list, lo, l + 1);
    clock += lo === 0 ? 2.8 : 2;
    const h = list.length / 2, a = sort(list.slice(0, h), lo, l + 1), b = sort(list.slice(h), lo + h, l + 1);
    const out = [...a, ...b].sort((p, q) => p - q);
    CUTS.push({ at: clock, kind: 'merge', lo, n: list.length, level: l, items: out });
    put(clock + 0.1, out, lo, l);
    clock += lo === 0 ? 2.8 : 2;
    return out;
  };
  sort(DATA, 0, 0);
}
const CUT_AT = CUTS.map((c) => c.at), CUT_END = CUTS[CUTS.length - 1]!.at + 3;
function tree(k: Kit): Beat {
  const g = new THREE.Group();
  const shelves = [0, 1, 2, 3].map((l) => { const b = k.box(20, 0.35, 2.2, C.deep, 0.14); b.position.set(0, levelY(l) - 1.08, -0.2); g.add(b); return b; });
  const posts = [-9.9, 9.9].map((x) => { const b = k.box(0.45, 10, 1.4, C.deep, 0.16); b.position.set(x, 5, -0.6); g.add(b); return b; });
  const blocks = DATA.map((v) => { const b = k.block(1.72, 1.72, 1.4, C.ochre, String(v), 1.6); g.add(b.g); return { ...b, v, p: PLACE.get(v)! }; });
  return {
    from: 60, to: 116, g,
    focus: (t) => {
      const i = stepAt(t, CUT_AT), c = CUTS[i];
      if (c && t < CUT_END) return [cellX(c.lo + (c.n - 1) / 2, c.kind === 'split' ? c.level + 1 : c.level), levelY(c.kind === 'split' ? c.level + 1 : c.level), 1];
      return track(t, [[67.4, [cellX(0, 0), levelY(0), 1]], [69.4, null], [112, [cellX(7, 0), levelY(0), 1]], [113.8, null]]);
    },
    update(t) {
      shelves.forEach((b, i) => { b.visible = t > 59 + i * 0.2; b.position.x = lerp(30, 0, smooth(seg(t, 59 + i * 0.2, 60.4 + i * 0.2))); });
      posts.forEach((b, i) => { b.position.y = lerp(-6, 5, smooth(seg(t, 59, 60.2 + i * 0.2))); });
      const cur = CUTS[stepAt(t, CUT_AT)];
      blocks.forEach((b, i) => {
        const a = 61 + i * 0.2, s = smooth(seg(t, a, a + 0.7));
        const x = keys(t, b.p.x, 0.9), y = keys(t, b.p.y, 0.9);
        const out = b.p.x.slice(1).reduce((m, [q]) => m + Math.sin(Math.PI * seg(t, q, q + 0.9)), 0);
        const past = CUTS.filter((c) => c.kind === 'merge' && t > c.at + 0.5 && c.items.includes(b.v));
        const ripe = past.reduce((m, c) => Math.max(m, (3 - c.level) / 3 * seg(t, c.at + 0.5, c.at + 1)), 0);
        const here = cur && cur.items.includes(b.v) ? hold(t, cur.at, cur.at + 1.9, 0.3) : 0;
        const party = Math.sin(Math.PI * seg(t, CUT_END + i * 0.12, CUT_END + 0.7 + i * 0.12));
        b.g.visible = s > 0;
        b.g.position.set(x, y + party * 0.3 + Math.sin(t * 1.6 + i) * 0.02, 0.2 + (1 - s) * 14 + out * 2.2);
        b.g.scale.setScalar(Math.max(0.001, s));
        b.mat.color.copy(col(C.ochre)).lerp(col(C.sage), ripe).lerp(col(cur?.kind === 'merge' ? C.cream : C.blush), here * 0.75);
      });
    },
  };
}

/* ---------- 4 · levels times items ---------- */
function cost(k: Kit): Beat {
  const g = new THREE.Group(), one = new THREE.Group(), two = new THREE.Group();
  const wall = grid(k, 3, 8, { pitch: 1.75, standing: true });
  wall.g.position.set(0.9, 0, 0);
  one.add(wall.g);
  const labels = ['8 moves', '8 moves', '8 moves'].map((s, i) => { const l = k.tag(s, 1.35, [C.rust, C.plum, C.teal][i]!); l.position.set(-7.5, wall.at(2 - i, 0)[1], 1.4); one.add(l); return l; });
  const lv = k.tag('3 levels', 1.6, C.ochre);
  lv.position.set(0.9, 7, 0.5);
  one.add(lv);
  const many = k.mob(k.rounded(1, 1, 1, 0.18), 100), few = k.box(1, 1, 1, C.sage, 0.18);
  two.add(many.m, few);
  const big = k.tag('n²: 1000000', 1.45, C.rust), small = k.tag('n log n: 10000', 1.45, C.sage);
  big.position.set(-3, 4, -5); small.position.set(6, 3.2, 3);
  two.add(big, small);
  g.add(one, two);
  const LEV = [120, 122, 124];
  const verdict = k.plaque('O(n log n)', 'levels × items', C.sage);
  verdict.rotation.y = -0.15;
  g.add(verdict);
  return {
    from: 116, to: 146, g,
    focus: (t) => track(t, [[119.4, [wall.at(2, 0)[0] + 0.9, wall.at(2, 0)[1], 0.6]], [121, null], [127, [0.9, 7, 0.5]], [128.6, null], [135.4, [6, 1.2, 3.6]], [137.4, null]]),
    update(t) {
      const gone = smooth(seg(t, 131, 132.4));
      one.visible = gone < 1; one.position.y = -14 * gone;
      wall.render((r, c) => {
        const l = 2 - r, a = LEV[l]! + c * 0.13, on = smooth(seg(t, a, a + 0.35)), s = 116.2 + l * 0.2 + c * 0.05;
        return { show: outBack(seg(t, s, s + 0.5)), tint: [[C.rust, C.plum, C.teal][l]!, on * 0.8], lift: Math.sin(Math.PI * seg(t, a, a + 0.6)) * 0.8 + 0.05 * Math.sin(t * 1.7 + c * 0.6 + r) };
      });
      labels.forEach((l, i) => pop(l, t, LEV[i]! + 0.9, 131.4));
      pop(lv, t, 125.6, 131.4);
      for (let i = 0; i < 100; i++) {
        const r = Math.floor(i / 10), c = i % 10, a = 132 + (r + c) * 0.1, p = seg(t, a, a + 0.6);
        many.put(i, -8 + c * 1.12, 0.55 + 0.12 * Math.sin(t * 2 - (r + c) * 0.5) + lerp(9, 0, bounce(p)), -5 + r * 1.12, p > 0 ? 1 : 0, undefined, K.copy(col(C.rust)).lerp(col(C.blush), ((r * 3 + c) % 4) * 0.12));
      }
      many.flush();
      few.visible = t > 135.4;
      few.position.set(6, lerp(12, 0.55, bounce(seg(t, 135.4, 136.2))) + 0.3 * Math.abs(Math.sin(t * 2.4)) * seg(t, 136.4, 137), 3);
      pop(big, t, 134.2, 145.4); pop(small, t, 136.4, 138.9);
      verdict.visible = t > 139;
      verdict.position.set(6, lerp(13, 0, bounce(seg(t, 139, 139.8))), -2.4);
    },
  };
}

/* ---------- 5 · equal prices keep their order ---------- */
const SHOP: [name: string, price: number, c: string][] = [['lamp', 20, C.ochre], ['mug', 8, C.teal], ['bag', 20, C.rust], ['pen', 8, C.plum]];
const AFTER = [2, 0, 3, 1];
function shop(k: Kit): Beat {
  const g = new THREE.Group(), X = (i: number) => (i - 1.5) * 4.7;
  const desk = k.box(19.2, 0.9, 4.4, C.deep, 0.26);
  g.add(desk);
  const goods = SHOP.map(([name, price, c], i) => {
    const b = k.block(4, 3.8, 2, c, undefined), cream = c !== C.ochre;
    const n = k.text(name, 1.9, cream ? C.cream : C.ink), r = k.text(`rated ${i + 1}`, 1.15, cream ? C.cream : C.ink);
    n.position.set(0, 0.6, 1.06); r.position.set(0, -1.05, 1.06);
    const coin = k.mesh(k.geo('coin', () => new THREE.CylinderGeometry(1.15, 1.15, 0.45, 32).rotateX(Math.PI / 2)), '#f2c45a'), p = k.text(String(price), 1.5);
    p.position.z = 0.25; coin.add(p); coin.position.set(0, 3.1, 0);
    b.g.add(n, r, coin); g.add(b.g);
    return { ...b, coin, i };
  });
  const tags = [k.tag('by rating', 1.45, C.plum), k.tag('by price', 1.45, C.sage), k.tag('lamp still before bag', 1.4, C.rust)] as const;
  tags[0].position.set(0, 8.8, 0); tags[1].position.set(0, 8.8, 0); tags[2].position.set(4.6, 8.6, 0);
  g.add(...tags);
  const verdict = k.plaque('stable', 'and always steady', C.sage);
  for (const x of [-1.7, 1.7]) { const l = k.box(0.4, 6.6, 0.4, C.deep, 0.15); l.position.set(x, -2.8, 0); verdict.add(l); }
  g.add(verdict);
  return {
    from: 146, to: 186, g,
    focus: (t) => track(t, [[150.4, [X(0), 4, 1.4]], [152, null], [156.6, [X(0), 4, 1.4]], [158.4, null], [161, [X(1), 4, 1.4]], [162.6, null], [165, [X(3), 4, 1.4]], [167, null]]),
    update(t) {
      desk.position.y = lerp(-1, 0.45, smooth(seg(t, 145, 146.2)));
      const dim = hold(t, 163.6, 170, 0.6);
      goods.forEach((b) => {
        const a = 146.6 + b.i * 0.35, s = smooth(seg(t, a, a + 0.8)), go = 156.6 + AFTER[b.i]! * 0.7, p = smooth(seg(t, go, go + 1.2));
        const x = lerp(X(b.i), X(AFTER[b.i]!), p), big = b.i % 2 === 0;
        b.g.visible = s > 0;
        b.g.position.set(x, 2.9 + 0.6 * Math.sin(Math.PI * p) + (big ? dim * 0.4 : 0) + Math.sin(t * 1.6 + b.i) * 0.04, (1 - s) * 14 + Math.sin(Math.PI * p) * (AFTER[b.i]! < b.i ? 4 : -3));
        b.g.scale.setScalar(Math.max(0.001, s));
        b.coin.rotation.y = 0.35 * Math.sin(t * 1.3 + b.i) + Math.PI * 2 * smooth(seg(t, 153.6 + b.i * 0.2, 154.8 + b.i * 0.2));
        b.mat.color.copy(col(SHOP[b.i]![2])).lerp(col(C.stone), big ? 0 : dim * 0.6);
      });
      pop(tags[0], t, 149.4, 156.4); pop(tags[1], t, 159.6, 163.4); pop(tags[2], t, 163.8, 170);
      verdict.visible = t > 172;
      verdict.position.set(0, lerp(16, 6, bounce(seg(t, 172, 172.8))), -2.2);
    },
  };
}

/* ---------- the code ---------- */
const program: Program[] = [
  {
    from: 0, to: 24, file: 'timeline.py',
    code: ['from heapq import merge', '', '# hours, each list in order', 'phone = [8, 11, 14, 17]', 'camera = [9, 10, 15, 18]', '', 'album = []', 'for hour in merge(phone, camera):', '    album.append(hour)', 'print(album)'],
    typing: [{ from: 4.9, to: 8.4, a: 1, b: 10 }],
    steps: [
      ...ROLL.map((a, i): Step => ({ at: a, line: 9, watch: [['hour', String(LINE[i])], ['album', `${i + 1} photo${i ? 's' : ''}`]] })),
      { at: 19.6, line: 10, out: `[${LINE.join(', ')}]` },
    ],
  },
  {
    from: 24, to: 60, file: 'merge.py',
    code: ['def merge(a, b):', '    out = []', '    i = j = 0', '    while i < len(a) and j < len(b):', '        if a[i] <= b[j]:', '            out.append(a[i])', '            i += 1', '        else:', '            out.append(b[j])', '            j += 1', '    return out + a[i:] + b[j:]', '', 'print(merge([2, 5, 7], [1, 3, 8]))'],
    typing: [{ from: 24.3, to: 32, a: 1, b: 13 }],
    steps: [
      { at: 33, line: 13, watch: [['a', '2, 5, 7'], ['b', '1, 3, 8']] },
      { at: 35.4, line: 3, watch: [['i', '0'], ['j', '0']] },
      ...TAKE.flatMap((e, n): Step[] => {
        const before = TAKE.slice(0, n), l = before.filter((q) => q.left).length, r = n - l;
        if (e.other === null) return [{ at: e.at, line: 11, watch: [['i', '3'], ['j', '2']] }];
        const cmp: Watch = [['a[i]', String(LEFT[l])], ['b[j]', String(RIGHT[r])]];
        return [{ at: e.at, line: 5, watch: cmp }, { at: e.at + 1.4, line: e.left ? 6 : 9, watch: [...cmp, ['out', String(n + 1)]] }];
      }),
      { at: 56, line: 13, out: '[1, 2, 3, 5, 7, 8]' },
    ],
  },
  {
    from: 60, to: 116, file: 'merge_sort.py',
    code: ['from heapq import merge', '', 'def merge_sort(a):', '    if len(a) < 2:', '        return a', '    mid = len(a) // 2', '    left = merge_sort(a[:mid])', '    right = merge_sort(a[mid:])', '    return list(merge(left, right))', '', 'nums = [6, 3, 8, 1, 7, 2, 5, 4]', 'print(merge_sort(nums))'],
    typing: [{ from: 60.3, to: 66.6, a: 1, b: 12 }],
    steps: [
      { at: 67.4, line: 11, watch: [['nums', '8 items']] },
      { at: 70.6, line: 5, watch: [['1 item', 'is sorted']] },
      ...CUTS.map((c): Step => ({ at: c.at, line: c.kind === 'split' ? 6 : 9, watch: c.kind === 'split' ? [['a', `${c.n} items`], ['mid', String(c.n / 2)]] : [['merged', c.items.join(' ')]] })),
      { at: 112, line: 12, out: '[1, 2, 3, 4, 5, 6, 7, 8]' },
    ],
  },
  {
    from: 116, to: 146, file: 'levels.py',
    code: ['from math import log2, ceil', '', 'for n in (8, 1000, 1000000):', '    k = ceil(log2(n))', '    print(n, "->", k, "levels")', '', 'n = 1000', 'print("all pairs:", n * n)', 'print("merge sort:", n * 10)'],
    typing: [{ from: 116.3, to: 118.8, a: 1, b: 5 }, { from: 131.4, to: 133.4, a: 7, b: 9 }],
    steps: [
      { at: 119.4, line: 3, watch: [['n', '8']] },
      { at: 125.4, line: 5, out: '8 -> 3 levels', watch: [['n', '8'], ['levels', '3']] },
      { at: 127, line: 5, out: '1000 -> 10 levels', watch: [['n', '1000'], ['levels', '10']] },
      { at: 129, line: 5, out: '1000000 -> 20 levels', watch: [['n', '1000000'], ['levels', '20']] },
      { at: 134, line: 8, out: 'all pairs: 1000000', watch: [['n', '1000']] },
      { at: 135.4, line: 9, out: 'merge sort: 10000', watch: [['n', '1000']] },
    ],
  },
  {
    from: 146, to: 186, file: 'shop.py',
    code: ['# best rated first', 'shop = [("lamp", 20), ("mug", 8),', '        ("bag", 20), ("pen", 8)]', '', 'def price(item):', '    return item[1]', '', '# equal prices keep their order', 'shop.sort(key=price)', 'print([name for name, _ in shop])'],
    typing: [{ from: 146.3, to: 149.6, a: 1, b: 3 }, { from: 152.4, to: 155.8, a: 5, b: 10 }],
    steps: [
      { at: 150.4, line: 2, watch: [['shop', '4 things']] },
      { at: 156.6, line: 9, watch: [['shop', '4 things'], ['sorted by', 'price']] },
      { at: 161, line: 10, out: "['mug', 'pen', 'lamp', 'bag']" },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 23.6, 'Two lines, one timeline'],
    [24.4, 59.6, 'Merging two piles'],
    [60.4, 115.6, 'Split down, merge up'],
    [116.4, 145.6, 'Counting the work'],
    [146.4, 170, 'Equal things keep order'],
    [170.4, 185.2, 'The steady sorter'],
  ],
  captions: [
    [4.8, 9.2, 'Photos on two devices. How do you make [s:one album]?'],
    [9.4, 14, 'Look at both front ones. The [o:earlier] one goes first.'],
    [14.2, 18.8, 'Then look again. That is all!'],
    [19, 23.6, 'Two sorted lines, [s:zipped together].'],
    [24.4, 28.6, 'Slow motion, with two piles of plates.'],
    [28.8, 34.8, 'Both have the [r:smallest on top].'],
    [35, 40.2, 'Which top is smaller? [p:The 1]. Take it.'],
    [40.4, 43.6, 'Now 2 against 3: [t:the 2] is next.'],
    [43.8, 49.4, 'You never have to look [o:deeper] in a pile.'],
    [49.6, 52.8, 'One look, one plate.'],
    [53, 55.8, 'One pile is empty? The rest just [s:follows].'],
    [56, 59.6, '6 plates, about 6 looks: that is [s:quick].'],
    [60.4, 64.6, 'But who sorts the piles in the first place?'],
    [64.8, 70, 'Here is the trick for a [o:mixed-up] list.'],
    [70.2, 73.6, 'A single item is [s:always sorted].'],
    [73.8, 79.4, 'So cut in [t:half], and in half again...'],
    [79.6, 82.2, '...until there are only single items.'],
    [82.4, 85, 'Then [s:merge]: 3 and 6, in order.'],
    [85.2, 89, '1 and 8 go the same way.'],
    [89.2, 91.8, 'Two pairs become a [s:sorted four].'],
    [92, 95.8, 'Now the right half does [t:the same].'],
    [96, 101.8, 'Cut into singles, merge back up...'],
    [102, 111.6, '...and two sorted fours become a [s:sorted eight].'],
    [111.8, 115.6, 'No long shifting. Only cutting and zipping.'],
    [116.4, 119.8, 'How much work was that?'],
    [120, 125.2, 'Each level moves [t:every item once].'],
    [125.4, 128.6, 'Halving 8 down to 1 takes [o:3 levels].'],
    [128.8, 133.2, 'A [r:million] items? Only [s:20 levels]!'],
    [133.4, 138.8, 'For 1000 items: [r:a whole field] or [s:one cube].'],
    [139, 145.6, 'Levels times items: that is [s:O(n log n)].'],
    [146.4, 151.8, 'One more talent. A shop, [p:best rated] first.'],
    [152, 156.4, 'You tap: sort by [o:price].'],
    [156.6, 162.8, 'The cheap things move to the front.'],
    [163, 170, 'Same price? Then the [p:better rated] one stays first.'],
    [170.4, 175.4, 'This is called [s:stable]. Merge sort always is.'],
    [175.6, 179.6, 'The price: it needs [r:extra space] to merge.'],
    [179.8, 185.2, 'Can we sort without it? Meet [t:quick sort].'],
  ],
  shots: [
    [0, 0, 0, 3.9, 0.4, -20, 14, 38, 1.08],
    [6, 0, 0, 3.9, 0.4, -8, 17, 38, 1.08],
    [15, 0, 0, 3.7, 0.6, 8, 19, 38, 1.08],
    [23, 0, 0, 3.6, 0.8, 18, 16, 38, 1.08],
    [28, 1, 0, 3.1, 1, 18, 22, 38],
    [40, 1, 0, 3, 1.2, 2, 24, 37],
    [50, 1, 0, 2.9, 1.2, -12, 25, 37],
    [59, 1, 0, 2.9, 1.4, 6, 22, 38],
    [64, 2, 0, 5.2, 0, 16, 8, 40, 1.14],
    [80, 2, 0, 5.2, 0, -4, 10, 40, 1.14],
    [95, 2, 0, 5.2, 0, -15, 11, 40, 1.14],
    [115, 2, 0, 5.2, 0, 10, 9, 40, 1.14],
    [119, 3, -0.2, 3.5, 0, 14, 12, 35, 1.05],
    [130, 3, -0.2, 3.5, 0, -6, 14, 35, 1.05],
    [134, 3, -0.6, 2.4, 0, -12, 27, 38],
    [145, 3, 0, 2.6, 0, 8, 24, 38],
    [149, 4, 0, 4.4, 0, 16, 13, 37, 1.08],
    [160, 4, 0, 4.4, 0, -2, 16, 37, 1.08],
    [170, 4, 0, 4.4, 0, -14, 13, 37, 1.08],
    [175, 4, 0, 5, 0, -6, 12, 39, 1.12],
    [186, 4, 0, 5, 0, 8, 13, 38, 1.12],
  ],
  build: (ctx) => playBeats(ctx, [chutes, plates, tree, cost, shop]),
};
