import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { bounce, C, hold, keys, lerp, outBack, seg, smooth, stepAt } from '../../ease';
import { arc, col, hop, link, pop, type Kit, type V3 } from '../../kit';
import { edge, flip } from '../../pieces';
import type { Program, SegmentScene, Step, Watch } from '../../segment';
import { twin } from './heapkit';

/* ---------- 1 · the waiting room ---------- */
const SICK = [
  { n: 4, name: 'cold', c: C.sage, push: 10.4, call: 22.4 }, { n: 3, name: 'cut', c: C.ochre, push: 11.8, call: 20.6 },
  { n: 1, name: 'heart', c: C.rust, push: 13.2, call: 16.8 }, { n: 2, name: 'arm', c: C.plum, push: 14.6, call: 18.8 },
];
function person(k: Kit, c: string) {
  const g = new THREE.Group();
  const body = k.lathe('person', [[0, 0], [1.05, 0.05], [1.12, 0.5], [0.95, 1.6], [0.62, 2.5], [0, 2.75]], c), head = k.ball(0.74, C.blush);
  head.position.y = 3.3;
  g.add(body, head);
  for (const x of [-0.24, 0.24]) { const e = k.ball(0.1, C.ink); e.position.set(x, 3.4, 0.7); g.add(e); }
  return { g, body, head };
}
function waiting(k: Kit): Beat {
  const g = new THREE.Group();
  const bench = k.box(13.6, 0.8, 2, C.deep, 0.25), wall = k.box(4.6, 7.4, 0.8, C.cream, 0.3), door = k.box(3, 5.4, 0.5, C.teal, 0.2), sign = k.block(4.4, 1.3, 0.7, C.rust, 'doctor', 1.2, C.cream);
  wall.position.set(6.8, 3.7, -3); door.position.set(6.8, 2.8, -2.5); sign.g.position.set(6.8, 6.5, -2.3);
  bench.position.set(-2.4, 0.4, -1.4);
  const x = (i: number) => -7.4 + i * 3.4;
  const folk = SICK.map((s) => {
    const p = person(k, s.c), badge = k.tag(`${s.n}`, 1.7, s.c), name = k.tag(s.name, 1.15, s.c);
    badge.position.set(0, 5.4, 0); name.position.set(0, 1.4, 1.4);
    p.g.add(badge, name);
    g.add(p.g);
    return { ...s, ...p, badge, name };
  });
  const why = k.tag('1 = most urgent', 1.35, C.rust);
  why.position.set(-3, 8.8, 0);
  g.add(bench, wall, door, sign.g, why);
  return {
    from: 0, to: 26, g,
    focus: (t) => { const c = [...folk].sort((a, b) => a.call - b.call), i = stepAt(t, c.map((s) => s.call)), j = stepAt(t, folk.map((s) => s.push)); return i >= 0 ? (t < 24 ? [6.8, 3, -1.5] : null) : j >= 0 && t < 16 ? [x(j), 2.4, 1.6] : null; },
    update(t) {
      folk.forEach((p, i) => {
        const a = 0.5 + i * 0.75, come = smooth(seg(t, a, a + 0.9)), go = smooth(seg(t, p.call, p.call + 1.3)), bob = (come < 1 || (go > 0 && go < 1) ? Math.abs(Math.sin(t * 9)) * 0.35 : 0) + Math.sin(t * 1.8 + i * 1.7) * 0.05 + 0.05;
        p.g.visible = t > a && go < 1;
        p.g.position.set(lerp(lerp(-13, x(i), come), 6.8, go), bob + (p.n === 1 ? 0 : 0), lerp(1 + (1 - come) * 4 + Math.sin(Math.PI * go) * 2.4, -2.2, go));
        p.g.rotation.y = lerp(0, Math.PI * 0.5, Math.sin(Math.PI * go) * 0.6);
        p.g.rotation.z = p.n === 1 ? Math.sin(t * 7) * 0.05 * (1 - go) : 0;
        p.g.scale.setScalar(1 - 0.3 * smooth(seg(go, 0.7, 1)));
        pop(p.badge, t, p.push + 0.1, p.call + 0.9);
        pop(p.name, t, a + 1, p.call + 0.4);
      });
      const open = folk.reduce((m, p) => Math.max(m, hold(t, p.call + 0.3, p.call + 1.6, 0.4)), 0);
      door.rotation.y = -open * 1.1;
      door.position.x = 6.8 - open * 0.9; door.position.z = -2.4 + open * 1.1;
      wall.position.y = lerp(-4, 3.7, smooth(seg(t, -1.2, 0.2))); sign.g.position.y = wall.position.y + 2.8; door.position.y = wall.position.y - 0.9;
      pop(why, t, 14.9, 25.4);
    },
  };
}

/* ---------- 2 · the rule, and the array underneath ---------- */
const HEAP = [1, 3, 5, 7, 4, 9, 6];
const CHECK = [1, 2, 3, 4, 5, 6].map((i) => 37 + (i - 1) * 1.7);
function rule(k: Kit): Beat {
  const g = new THREE.Group();
  const h = twin(k, HEAP.map((v, i) => ({ v: String(v), path: [[25.4 + i * 0.28, i]] as [number, number][] })), { slots: 7, at: 25.4, rowAt: 67.4, cubes: true, hue: C.teal, width: 17.6 });
  const oks = [1, 2, 3, 4, 5, 6].map((i) => { const a = h.treeAt(i), b = h.treeAt((i - 1) >> 1), m = k.tag('ok', 1.05, C.sage); m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.1, 0.6); g.add(m); return m; });
  const min = k.tag('smallest', 1.45, C.sage), lazy = k.tag('7 before 4? Fine!', 1.35, C.ochre), gaps = k.tag('no gaps', 1.35, C.teal);
  min.position.set(-4.2, 9.6, 0); lazy.position.set(-4.4, 2.1, 1.2); gaps.position.set(-5.2, 9, 0);
  const R = (i: number): V3 => [h.X(i), 2.8, 4.4];
  const kids = [3, 4].map((c, n) => { const tb = k.tube(arc(R(1), [h.X(c), 3.25, 4.4], 1.3 + n * 0.5), C.rust, 0.13); g.add(tb.mesh, tb.tip); return { tb, at: 77.2 + n * 2.2 }; });
  const dad = k.tube(arc(R(6), [h.X(2), 3.25, 4.4], 1.9), C.plum, 0.13);
  const calc = k.block(6.4, 1.8, 0.9, C.plum), say = flip(k, ['2 × 1 + 1 = 3', '2 × 1 + 2 = 4', '(6 - 1) // 2 = 2'], 1.35, C.cream, 5.8);
  say.g.position.z = 0.54; calc.g.add(say.g);
  g.add(h.g, min, lazy, gaps, dad.mesh, dad.tip, calc.g);
  return {
    from: 26, to: 108, g,
    focus: (t) => {
      const c = stepAt(t, CHECK);
      if (c >= 0 && t < 47.4) return h.face(c + 1);
      return track(t, [[29.6, h.face(0)], [34, null], [77, [h.X(3), 2.4, 5.3]], [79.2, [h.X(4), 2.4, 5.3]], [81.4, null], [84.4, [h.X(3), 2, 5.3]], [88, null], [90.6, [h.X(2), 2.4, 5.3]], [93, null]]);
    },
    update(t) {
      const c = t < 47.4 ? stepAt(t, CHECK) + 1 : 0, par = c > 0 ? (c - 1) >> 1 : -1;
      const fam = (s: number) => (s === 1 ? hold(t, 76.6, 87.6) : s === 3 ? hold(t, 77.6, 87.6) : s === 4 ? hold(t, 79.8, 87.6) : 0), up = (s: number) => (s === 6 ? hold(t, 89, 97.6) : s === 2 ? hold(t, 91, 97.6) : 0);
      const slow = seg(t, 98.6, 105);
      h.render(t, {
        size: 7,
        tint: (_, s) => {
          if (c > 0 && (s === c || s === par)) return [s === c ? C.ochre : C.sage, smooth(seg(t, CHECK[c - 1]!, CHECK[c - 1]! + 0.3))];
          if (fam(s) > 0) return [s === 1 ? C.rust : C.ochre, fam(s)];
          if (up(s) > 0) return [s === 6 ? C.rust : C.plum, up(s)];
          if (s === 0) { const m = hold(t, 30.4, 36.4); if (m > 0) return [C.sage, m]; }
          if ((s === 3 || s === 4) && t < 60) return [C.ochre, hold(t, 49, 55.6)];
          if (t > 98) { const d = Math.floor(Math.log2(s + 1)); return [[C.rust, C.ochre, C.sage][d]!, hold(t, 98.6 + s * 0.35, 107.6, 0.4) * (slow > 0 ? 1 : 0)]; }
          return null;
        },
      });
      // the tree pours into the row, level by level
      h.items.forEach((it, i) => {
        const a = 68.4 + i * 0.75, p = seg(t, a, a + 0.75), q = h.treeAt(i), r = h.rowSpot(i);
        it.low.g.visible = p > 0;
        it.low.g.position.set(lerp(q[0], r[0], smooth(p)), lerp(q[1], r[1], bounce(p)) + (p >= 1 ? Math.max(0, Math.sin(t * 2.2 - i * 0.6)) * 0.12 : 0), lerp(q[2] + 1, r[2], smooth(Math.min(1, p * 1.5))));
        it.low.g.scale.setScalar(1);
        const hit = Math.sin(Math.PI * seg(t, a, a + 0.4));
        it.up.g.scale.multiplyScalar(1 + 0.15 * hit);
        if (i === c || i === par) it.up.g.position.z += 0.5;
      });
      oks.forEach((m, i) => pop(m, t, CHECK[i]! + 0.4, 48.6));
      pop(min, t, 30.8, 36.4); pop(lazy, t, 49.4, 55.6); pop(gaps, t, 74, 88);
      kids.forEach((e) => e.tb.draw(t > 87.6 ? 0 : smooth(seg(t, e.at, e.at + 0.8))));
      dad.draw(t > 97.6 ? 0 : smooth(seg(t, 90.8, 91.7)));
      say.show(t < 79.2 ? '2 × 1 + 1 = 3' : t < 88.4 ? '2 × 1 + 2 = 4' : '(6 - 1) // 2 = 2');
      pop(calc.g, t, 77, 87.6);
      if (t > 88.4) pop(calc.g, t, 88.6, 97.6);
      calc.g.position.set(5.6, 9.1, 0.4);
    },
  };
}

/* ---------- 3 · turn it around: the max-heap ---------- */
function flipped(k: Kit): Beat {
  const g = new THREE.Group();
  const V = [[0, 8, 0], [-4.6, 4, 0], [4.6, 4, 0]].map((p) => new THREE.Vector3(...p));
  const rods = [1, 2].map(() => { const r = edge(k, C.cream, 0.2); g.add(r); return r; });
  const songs = [{ n: '40', c: C.sage, ink: C.ink, path: [[0, 0], [119, 1]] }, { n: '95', c: C.rust, ink: C.cream, path: [[0, 1], [119, 0]] }, { n: '70', c: C.ochre, ink: C.ink, path: [[0, 2]] }].map((s, i) => {
    const disc = k.lathe('disc', [[0, -0.3], [1.9, -0.3], [2.05, 0], [1.9, 0.3], [0, 0.3]], s.c), o = new THREE.Group(), words = flip(k, [s.n, `-${s.n}`], 2, s.ink, 2.9);
    disc.rotation.x = Math.PI / 2;
    words.g.position.z = 0.4;
    o.add(disc, words.g);
    g.add(o);
    return { ...s, o, words, i };
  });
  const minT = k.tag('min-heap: smallest on top', 1.3, C.teal), maxT = k.tag('max-heap: biggest on top', 1.3, C.rust), plays = k.tag('plays today', 1.3, C.plum);
  minT.position.set(0, 1, 2.5); maxT.position.set(0, 1, 2.5); plays.position.set(0, 1, 2.5);
  const crown = k.lathe('topper', [[0.75, 0], [0.8, 0.5], [0.95, 1], [0.7, 0.75], [0, 0.55]], '#ffd77a');
  g.add(minT, maxT, plays, crown);
  return {
    from: 108, to: 140, g,
    focus: (t) => track(t, [[112.4, [V[0]!.x, V[0]!.y, 0.6]], [114.6, [V[1]!.x, V[1]!.y, 0.6]], [117, null], [119, [V[0]!.x, V[0]!.y, 0.6]], [121.4, null], [126.6, [V[0]!.x, V[0]!.y, 0.6]], [129, null]]),
    update(t) {
      songs.forEach((s) => {
        const x = keys(t, s.path.map(([a, n]) => [a!, V[n!]!.x] as const), 1), y = keys(t, s.path.map(([a, n]) => [a!, V[n!]!.y] as const), 1), p = outBack(seg(t, 107 + s.i * 0.3, 107.7 + s.i * 0.3));
        const mid = Math.sin(Math.PI * seg(t, 119, 120));
        s.o.visible = p > 0.01;
        s.o.scale.setScalar(Math.max(0.001, p));
        s.o.position.set(x, y + Math.sin(t * 1.6 + s.i * 2) * 0.08, s.i === 1 ? mid * 2 : s.i === 0 ? -mid * 2 : 0);
        const t1 = seg(t, 114.8 + s.i * 0.35, 115.5 + s.i * 0.35), t2 = seg(t, 126.8 + s.i * 0.35, 127.5 + s.i * 0.35);
        const spin = (t1 < 0.5 ? t1 : t1 - 1) + (t2 < 0.5 ? t2 : t2 - 1);
        s.o.rotation.y = spin * Math.PI * (t1 < 1 || t2 > 0 ? 1 : 0) + Math.sin(t * 0.9 + s.i) * 0.06;
        s.words.show(t1 > 0.5 && t2 < 0.5 ? `-${s.n}` : s.n);
      });
      rods.forEach((r, i) => link(r, V[0]!, V[i + 1]!, smooth(seg(t, 107.8, 108.6))));
      pop(plays, t, 110, 114.4); pop(minT, t, 120.6, 126.2); pop(maxT, t, 128.2, 139.4);
      crown.visible = t > 128.6;
      crown.position.set(0, lerp(14, 10, bounce(seg(t, 128.6, 129.3))) + Math.sin(t * 1.6 + 2) * 0.08, 0);
      crown.rotation.y = t * 0.6;
    },
  };
}

/* ---------- 4 · the nearest car, and the price list ---------- */
const CARS = [{ n: 7, name: 'van', c: C.plum }, { n: 2, name: 'red', c: C.rust, go: 148.6 }, { n: 5, name: 'blue', c: C.teal }, { n: 4, name: 'green', c: C.sage }, { n: 1, name: 'taxi', c: C.ochre, come: 151.2, go: 153.8 }];
function rides(k: Kit): Beat {
  const g = new THREE.Group();
  const road = k.box(19, 0.3, 9.6, C.stone, 0.14), dashes = k.mob(k.rounded(1.2, 0.08, 0.24, 0.03), 14, false);
  const rider = person(k, C.blush), pin = k.lathe('pin', [[0, 0], [0.25, 0.4], [0.95, 1.5], [0.8, 2.3], [0, 2.7]], C.rust), dot = k.ball(0.34, C.paper);
  dot.position.set(0, 1.65, 0.75); pin.add(dot);
  const Z = [-2.6, 0.6, 3.8, -2.6, 0.6];
  const cars = CARS.map((c, i) => {
    const o = new THREE.Group(), body = k.box(3, 0.95, 1.6, c.c, 0.35), cab = k.box(1.6, 0.85, 1.4, C.cream, 0.3), tag = k.tag(`${c.n} min`, 1.25, c.c);
    body.position.y = 0.95; cab.position.set(-0.1, 1.75, 0); tag.position.set(0, 3.2, 0);
    for (const x of [-0.95, 0.95]) { const w = k.mesh(k.geo('wheel', () => new THREE.CylinderGeometry(0.44, 0.44, 1.75, 18).rotateX(Math.PI / 2)), C.ink, false); w.position.set(x, 0.55, 0); o.add(w); }
    o.add(body, cab, tag);
    g.add(o);
    // fewer minutes = closer to the rider on the right
    return { ...c, o, tag, i, x: 5.2 - c.n * 1.75, z: c.n === 1 ? 3.8 : Z[i]! };
  });
  const all = new THREE.Group();
  all.add(road, dashes.m, rider.g, pin);
  g.add(all);
  const prices = ([['O(1)', 'look at the top', C.sage], ['O(log n)', 'push one in', C.teal], ['O(log n)', 'pop the top', C.plum]] as const).map(([a, b, c], i) => { const p = k.plaque(a, b, c); g.add(p); return { p, at: 161 + i * 1.7, x: (i - 1) * 6.3 }; });
  const K = new THREE.Color();
  return {
    from: 140, to: 182, g,
    focus: (t) => {
      const c = (i: number): V3 => [cars[i]!.x, 1.4, cars[i]!.z + 0.8];
      return track(t, [[144.4, c(0)], [146.6, null], [148.6, c(1)], [150.2, null], [151.2, c(4)], [152.6, null], [153.8, c(4)], [155.4, null], [156.4, c(3)], [158.4, null]]);
    },
    update(t) {
      const away = smooth(seg(t, 159.4, 160.8)), y = -away * 10;
      road.position.set(0, lerp(-1, 0.15, smooth(seg(t, 138.8, 140))), 0.6);
      for (let i = 0; i < 14; i++) dashes.put(i, -8.4 + (i % 7) * 2.8, road.position.y + 0.17, i < 7 ? -1 : 2.2, 1, undefined, K.copy(col(C.cream)));
      dashes.flush();
      all.position.y = y; all.visible = away < 1;
      rider.g.position.set(7.6, 0.3 + Math.abs(Math.sin(t * 4)) * 0.12, 0.6);
      pin.position.set(7.6, 5.2 + Math.sin(t * 2.6) * 0.25, 0.6);
      pin.rotation.y = t * 0.9;
      cars.forEach((c) => {
        const a = c.come ?? 140.6 + c.i * 0.45, inP = smooth(seg(t, a, a + 1.1)), go = c.go ? smooth(seg(t, c.go, c.go + 1.4)) : 0;
        c.o.visible = t > a && go < 1 && away < 1;
        c.o.position.set(lerp(-15, c.x, inP) + go * (6 - c.x) + Math.sin(t * 1.3 + c.i) * 0.08, 0.3 + y + Math.abs(Math.sin(t * 11 + c.i)) * 0.04, c.z * (1 - go * 0.4));
        c.o.rotation.z = Math.sin(Math.PI * inP) * 0.05;
        c.o.scale.setScalar(1 - 0.5 * smooth(seg(go, 0.75, 1)));
        pop(c.tag, t, a + 0.8, c.go ? c.go + 1.1 : 159.6);
        const peek = c.n === 4 ? hold(t, 156.4, 159.2) : 0;
        c.tag.position.y = 3.2 + peek * 0.8;
      });
      prices.forEach((p, i) => { p.p.visible = t > p.at; p.p.position.set(p.x, lerp(13, 0, bounce(seg(t, p.at, p.at + 0.8))) + 0, i === 1 ? 1 : 0); p.p.rotation.y = Math.sin(t * 0.8 + i) * 0.05; });
    },
  };
}
/* ---------- a tower of levels rises behind the prices ---------- */
function withTower(k: Kit): Beat {
  const b = rides(k), mob = k.mob(k.rounded(0.7, 0.42, 0.7, 0.12), 63), K = new THREE.Color();
  b.g.add(mob.m);
  const base = b.update;
  return {
    ...b,
    update(t) {
      base(t);
      let n = 0;
      // one item sinks from the top to the bottom, again and again
      const lv = t < 169.4 ? -1 : (((t - 169.4) % 4.4) / 4.4) * 7;
      for (let d = 0; d < 6; d++) for (let j = 0; j < 2 ** d; j++, n++) {
        const a = 167 + d * 0.35 + j * 0.012, p = outBack(seg(t, a, a + 0.5)), on = j === Math.floor(2 ** d * 0.4) ? seg(lv, d - 0.3, d) * (1 - seg(lv, 6.4, 7)) : 0;
        mob.put(n, (j - (2 ** d - 1) / 2) * (15.5 / 2 ** d < 0.8 ? 0.5 : 15.5 / 2 ** d), 10.4 - d * 0.95, -2.4 + on * 0.6, p * (d === 5 ? 0.62 : 1), undefined, K.copy(col(C.cream)).lerp(col(C.rust), on));
      }
      mob.flush();
    },
  };
}

const er = (n: number, top: string): Watch => [['waiting', String(n)], ['top', top]];
const idx = (i: string, a: string, b: string): Watch => [['i', i], [a, b]];
const program: Program[] = [
  {
    from: 0, to: 26, file: 'emergency.py',
    code: ['from heapq import heappush, heappop', '', 'er = []', 'heappush(er, (4, "cold"))', 'heappush(er, (3, "cut"))', 'heappush(er, (1, "heart"))', 'heappush(er, (2, "arm"))', '', 'while er:', '    print(heappop(er))'],
    typing: [{ from: 4.9, to: 8.8, a: 1, b: 10 }],
    steps: [
      { at: 9.2, line: 3, watch: er(0, 'none') },
      { at: 10.4, line: 4, watch: er(1, '4 cold') }, { at: 11.8, line: 5, watch: er(2, '3 cut') }, { at: 13.2, line: 6, watch: er(3, '1 heart') }, { at: 14.6, line: 7, watch: er(4, '1 heart') },
      { at: 16.8, line: 10, out: "(1, 'heart')", watch: er(3, '2 arm') }, { at: 18.8, line: 10, out: "(2, 'arm')", watch: er(2, '3 cut') }, { at: 20.6, line: 10, out: "(3, 'cut')", watch: er(1, '4 cold') }, { at: 22.4, line: 10, out: "(4, 'cold')", watch: er(0, 'none') },
    ],
  },
  {
    from: 26, to: 64, file: 'rule.py',
    code: ['heap = [1, 3, 5, 7, 4, 9, 6]', 'print(heap[0])', '', '# rule: no child is smaller', '# than its parent', 'for i in range(1, len(heap)):', '    p = (i - 1) // 2', '    ok = heap[p] <= heap[i]', '    print(heap[p], heap[i], ok)'],
    typing: [{ from: 26.2, to: 27.6, a: 1, b: 2 }, { from: 34.2, to: 36.6, a: 4, b: 9 }],
    steps: [
      { at: 28, line: 1, watch: [['heap', '7 items']] },
      { at: 29.6, line: 2, out: '1', watch: [['heap', '7 items'], ['heap[0]', '1']] },
      ...CHECK.map((at, n): Step => { const i = n + 1, p = (i - 1) >> 1; return { at, line: 9, out: `${HEAP[p]} ${HEAP[i]} True`, watch: [['parent', String(HEAP[p])], ['child', String(HEAP[i])], ['ok', 'True']] }; }),
    ],
  },
  {
    from: 64, to: 108, file: 'array_tree.py',
    code: ['heap = [1, 3, 5, 7, 4, 9, 6]', '', 'def left(i):', '    return 2 * i + 1', 'def right(i):', '    return 2 * i + 2', 'def parent(i):', '    return (i - 1) // 2', '', 'print(left(1), right(1))', 'print(heap[left(1)], heap[right(1)])', 'print(parent(6), heap[parent(6)])'],
    typing: [{ from: 64.2, to: 68, a: 1, b: 12 }],
    steps: [
      { at: 68.4, line: 1, watch: [['heap', '7 items']] },
      { at: 77, line: 4, watch: idx('1', 'left', '3') }, { at: 79.2, line: 6, watch: idx('1', 'right', '4') },
      { at: 81.8, line: 10, out: '3 4', watch: [['i', '1'], ['left', '3'], ['right', '4']] },
      { at: 84.4, line: 11, out: '7 4', watch: [['heap[3]', '7'], ['heap[4]', '4']] },
      { at: 90.6, line: 8, watch: idx('6', 'parent', '2') },
      { at: 93, line: 12, out: '2 5', watch: [['parent', '2'], ['heap[2]', '5']] },
    ],
  },
  {
    from: 108, to: 140, file: 'most_played.py',
    code: ['from heapq import heapify', '', '# biggest on top? flip the signs', 'plays = [40, 95, 70]', 'heap = [-p for p in plays]', 'heapify(heap)', 'print(heap)', 'print(-heap[0], "plays")'],
    typing: [{ from: 108.2, to: 111.8, a: 1, b: 8 }],
    steps: [
      { at: 112.4, line: 4, watch: [['songs', '3']] },
      { at: 114.6, line: 5, watch: [['songs', '3'], ['heap[0]', '-40']] },
      { at: 119, line: 6, watch: [['songs', '3'], ['heap[0]', '-95']] },
      { at: 121.4, line: 7, out: '[-95, -40, -70]', watch: [['songs', '3'], ['heap[0]', '-95']] },
      { at: 126.6, line: 8, out: '95 plays', watch: [['top song', '95']] },
    ],
  },
  {
    from: 140, to: 182, file: 'taxi.py',
    code: ['from heapq import *', 'cars = [(7, "van"), (2, "red"),', '        (5, "blue"), (4, "green")]', 'heapify(cars)', 'print(heappop(cars))', '', 'heappush(cars, (1, "taxi"))', 'print(heappop(cars))', '', '# just look at the top', 'print(cars[0])'],
    typing: [{ from: 140.2, to: 144, a: 1, b: 11 }],
    steps: [
      { at: 144.4, line: 2, watch: [['cars', '4']] },
      { at: 146.6, line: 4, watch: [['cars', '4'], ['nearest', '2 min']] },
      { at: 148.6, line: 5, out: "(2, 'red')", watch: [['cars', '3'], ['nearest', '4 min']] },
      { at: 151.2, line: 7, watch: [['cars', '4'], ['nearest', '1 min']] },
      { at: 153.8, line: 8, out: "(1, 'taxi')", watch: [['cars', '3'], ['nearest', '4 min']] },
      { at: 156.4, line: 11, out: "(4, 'green')", watch: [['cars', '3'], ['nearest', '4 min']] },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 25.6, 'The emergency room'],
    [26.4, 63.6, 'One rule: small on top'],
    [64.4, 107.6, 'A tree inside an array'],
    [108.4, 139.6, 'Turn it around: max-heap'],
    [140.4, 160, 'The nearest ride, please'],
    [160.4, 181.4, 'What it costs'],
  ],
  captions: [
    [4.8, 9, 'Four people wait. Who should go [r:first]?'],
    [9.2, 13, 'Each one gets a number: [o:how urgent] is it?'],
    [13.2, 16.4, 'The third to arrive is the [r:most urgent].'],
    [16.8, 20.4, 'So number 1 goes in first, then 2...'],
    [20.6, 25.6, 'This is a [t:priority queue]: urgent goes first.'],
    [26.4, 29.4, 'Inside it hides a tree called a [t:heap].'],
    [29.6, 34, 'The smallest is always [s:on top]. One look!'],
    [34.2, 37, 'Why? There is just [p:one rule] to keep.'],
    [37.2, 41.8, 'No child may be [r:smaller] than its parent.'],
    [42, 47.6, 'Check every branch: 1, 3... 5, 6. All fine.'],
    [48, 55.6, 'Is it sorted? [o:No!] 7 stands before 4.'],
    [55.8, 63.6, 'We only ever ask for the top, so [s:that is enough].'],
    [64.4, 68.2, 'Now a trick. Take the tree [t:level by level]...'],
    [68.4, 73.6, '...and lay it down [o:in a row]. No arrows needed!'],
    [73.8, 76.8, 'But how do we find the children again?'],
    [77, 81.4, 'A tiny sum: [r:2 × i + 1] and [r:2 × i + 2].'],
    [81.6, 87.8, 'So index 1 has its children at [o:3 and 4].'],
    [88, 92.8, 'And back up: [p:minus 1, then halve].'],
    [93, 98, 'Index 6 has its parent at [p:index 2].'],
    [98.4, 107.6, 'One row, one level after the other, [s:no gaps].'],
    [108.4, 114.2, 'A music chart wants the [r:biggest] on top.'],
    [114.6, 118.8, 'Trick: put a [p:minus] in front of every number.'],
    [119, 126.2, 'Now the biggest is the smallest, and [s:rises].'],
    [126.6, 132, 'Flip the sign back: [r:95 plays] on top.'],
    [132.2, 139.6, 'Min-heap or max-heap: same rule, turned around.'],
    [140.4, 146.2, 'You order a taxi. Which car is [o:nearest]?'],
    [146.6, 150.8, 'Heapify the list, pop the top: [r:2 minutes].'],
    [151.2, 156, 'A new car, 1 minute away, [s:jumps ahead].'],
    [156.4, 160.4, 'Want only to look? The top is at [t:index 0].'],
    [160.8, 166.6, 'Looking is [s:O(1)]. Push and pop are [t:O(log n)].'],
    [166.8, 173.4, 'That means: at most [r:one step per level].'],
    [173.6, 181.4, 'Next: watch a heap [p:repair itself].'],
  ],
  shots: [
    [0, 0, 0, 4.2, 0, 20, 10, 37, 1.08],
    [4.4, 0, 0, 4.2, 0, 10, 12, 37, 1.08],
    [14, 0, 0, 4.4, 0, -10, 14, 37, 1.08],
    [25, 0, 0.6, 4.2, 0, -20, 12, 37, 1.08],
    [28, 1, 0, 6.2, 0, -12, 10, 37, 1.17],
    [38, 1, 0, 6.2, 0, 10, 12, 37, 1.17],
    [50, 1, 0, 6, 0, -8, 13, 36, 1.17],
    [63, 1, 0, 5.8, 0, 10, 11, 37, 1.17],
    [68, 1, 0, 4.1, 1, 6, 17, 39, 1.17],
    [78, 1, 0, 4.1, 1, -10, 19, 39, 1.17],
    [90, 1, 0, 4.1, 1, 10, 18, 39, 1.17],
    [107, 1, 0, 4.1, 1, -10, 16, 39, 1.17],
    [110, 2, 0, 5.6, 0, 16, 9, 36, 1.17],
    [122, 2, 0, 5.6, 0, -10, 12, 36, 1.17],
    [139, 2, 0, 5.8, 0, 12, 10, 37, 1.17],
    [142, 3, 0, 2.6, 0.4, -16, 24, 37, 1.05],
    [152, 3, 0, 2.6, 0.4, 4, 28, 36, 1.05],
    [159, 3, 0, 2.8, 0.4, 14, 22, 37, 1.05],
    [162, 3, 0, 4.4, 0, 8, 12, 38, 1.15],
    [172, 3, 0, 5.2, 0, -10, 10, 38, 1.17],
    [182, 3, 0, 5.2, 0, 8, 12, 39, 1.17],
  ],
  build: (ctx) => playBeats(ctx, [waiting, rule, flipped, withTower]),
};
