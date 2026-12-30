import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { bounce, C, clamp, hold, lerp, outBack, outCubic, seg, smooth, stepAt } from '../../ease';
import { col, hop, link, pop, type Kit, type V3 } from '../../kit';
import { edge } from '../../pieces';
import type { Program, SegmentScene, Step, Watch } from '../../segment';
import { clayTree, type Spot } from '../binary-tree/tree';
import { archipelago, ISLES } from './islands';

const K = new THREE.Color();

/* ---------- 1 · the way through a maze ---------- */
const MAZE = ['###########', '#S..#.....#', '###.#.###.#', '#.....#...#', '#.###.#####', '#...#....E#', '###########'];
const CELL = 1.62;
const cell = (r: number, c: number): V3 => [(c - 5) * CELL, 0.55, (r - 3) * CELL];
const LEG1: [number, number][] = [[1, 1], [1, 2], [1, 3], [2, 3], [3, 3]], LEG2: [number, number][] = [[3, 3], [3, 2], [3, 1], [4, 1], [5, 1], [5, 2], [5, 3]], LEG3: [number, number][] = [[3, 3], [3, 4], [3, 5], [4, 5], [5, 5], [5, 6], [5, 7], [5, 8], [5, 9]];
/** Point at share p of a list of cells. */
const along = (list: [number, number][], p: number): V3 => {
  const u = clamp(p) * (list.length - 1), i = Math.min(list.length - 2, Math.floor(u)), a = cell(...list[i]!), b = cell(...list[i + 1]!);
  return [lerp(a[0], b[0], u - i), a[1], lerp(a[2], b[2], u - i)];
};
const FORK_IN = 9.6, DEAD = 11.8, BACK = 14.6, OUT = 19.2;
function maze(k: Kit): Beat {
  const g = new THREE.Group();
  const walls = MAZE.flatMap((s, r) => [...s].map((ch, c) => ({ ch, r, c }))).filter((w) => w.ch === '#');
  const mob = k.mob(k.rounded(1.56, 1.5, 1.56, 0.3), walls.length);
  g.add(mob.m);
  const crumbs = k.mob(k.geo('crumb', () => new THREE.SphereGeometry(0.2, 12, 10)), 22, false);
  g.add(crumbs.m);
  const me = k.ball(0.62, '#ffd77a', 0.5);
  const start = k.tag('start', 1.3, C.teal), fork = k.tag('fork', 1.35, C.ochre), dead = k.tag('dead end', 1.4, C.rust), exit = k.tag('exit!', 1.5, C.sage);
  const put = (o: THREE.Object3D, r: number, c: number, y: number) => { const p = cell(r, c); o.position.set(p[0], y, p[2]); };
  put(start, 1, 1, 2.7); put(fork, 3, 3, 2.6); put(dead, 5, 3, 2.6); put(exit, 5, 9, 2.7);
  const door = k.box(1.3, 0.2, 1.3, C.sage, 0.09);
  put(door, 5, 9, 0.12);
  g.add(me, start, fork, dead, exit, door);
  const trail = [...LEG1, ...LEG3.slice(1)], lost = LEG2.slice(1);
  return {
    from: 0, to: 26, g,
    focus: (t) => track(t, [[8.4, cell(1, 1)], [9.8, null], [12.2, cell(5, 3)], [14, null], [BACK, cell(5, 3)], [16, null], [17.4, cell(3, 3)], [18.8, null], [OUT, cell(3, 5)], [20.6, null], [22.4, cell(5, 9)], [23.8, null]]),
    update(t) {
      walls.forEach((w, i) => {
        const a = 0.2 + (w.r + w.c) * 0.13, p = outBack(seg(t, a, a + 0.6)), wave = 0.1 * Math.sin(t * 1.6 - w.c * 0.5 - w.r * 0.4);
        const p0 = cell(w.r, w.c);
        mob.put(i, p0[0], 0.7 * p + wave * 0.5, p0[2], p, undefined, K.copy(col((w.r + w.c) % 2 ? C.teal : '#4aa59c')));
      });
      mob.flush();
      let p: V3;
      if (t < 8.4) p = along(LEG1, 0);
      else if (t < FORK_IN + 0.4) p = along(LEG1, seg(t, 8.4, FORK_IN));
      else if (t < BACK) p = along(LEG2, seg(t, FORK_IN + 0.4, DEAD));
      else if (t < OUT) p = along(LEG2, 1 - seg(t, BACK, 17));
      else p = along(LEG3, seg(t, OUT, 22.2));
      pop(me, t, 2.4);
      me.position.set(p[0], p[1] + 0.25 + Math.abs(Math.sin(t * 5)) * 0.18, p[2]);
      me.position.x += Math.sin(t * 24) * 0.1 * hold(t, DEAD + 0.2, DEAD + 1.2, 0.2);
      trail.forEach((c, i) => {
        const at = i < LEG1.length ? lerp(8.4, FORK_IN, i / 4) : lerp(OUT, 22.2, (i - 4) / 8), q = cell(...c);
        crumbs.put(i, q[0], 0.2, q[2], outBack(seg(t, at, at + 0.3)), undefined, K.copy(col(C.ochre)));
      });
      lost.forEach((c, i) => {
        const at = lerp(FORK_IN + 0.4, DEAD, (i + 1) / 6), gone = lerp(BACK, 17, 1 - (i + 1) / 6), q = cell(...c);
        crumbs.put(trail.length + i, q[0], 0.2, q[2], outBack(seg(t, at, at + 0.3)) * (1 - 0.35 * seg(t, gone, gone + 0.4)), undefined, K.copy(col(C.ochre)).lerp(col(C.rust), seg(t, gone, gone + 0.4)));
      });
      for (let i = trail.length + lost.length; i < 22; i++) crumbs.put(i, 0, -5, 0, 0);
      crumbs.flush();
      pop(start, t, 3, 9.4);
      pop(fork, t, FORK_IN, 11.4);
      if (t > 14) pop(fork, t, 17, 19.6);
      pop(dead, t, DEAD, 15);
      pop(exit, t, 22.2, 25.6);
    },
  };
}

/* ---------- 2 · recursion: the explorer and the pile of open calls ---------- */
/** The whole walk, steps back included. */
const WALK: [at: number, isle: string, back: boolean][] = [
  [33.4, 'A', false], [36.8, 'B', false], [40, 'D', false], [43.6, 'B', true], [45.8, 'E', false], [48.4, 'B', true], [50, 'A', true],
  [52, 'C', false], [54.4, 'F', false], [56.6, 'C', true], [58.4, 'G', false], [60.4, 'C', true], [61.8, 'A', true],
];
const CALLS: [string, number, number, number][] = [['A', 0, 33.4, 63], ['B', 1, 36.8, 49.6], ['D', 2, 40, 43.2], ['E', 2, 45.8, 48], ['C', 1, 52, 61.4], ['F', 2, 54.4, 56.2], ['G', 2, 58.4, 60]];
const FIRST = WALK.filter((w) => !w[2]);
/** The islands light up once more in the order they were visited. */
const replay = (t: number, from: number, s: string) => { const a = from + FIRST.findIndex((f) => f[1] === s) * 0.7; return hold(t, a, a + 1.2, 0.4); };
function recursion(k: Kit): Beat {
  const a = archipelago(k, 'open calls');
  const back = k.tag('step back', 1.4, C.rust);
  a.g.add(back);
  const iso = (s: string): V3 => { const p = ISLES[s]!; return [p[0], 1.2, p[2]]; };
  return {
    from: 26, to: 72, g: a.g,
    focus: (t) => { const i = stepAt(t, WALK.map((w) => w[0])); return i >= 0 && t < 62.6 ? iso(WALK[i]![1]) : null; },
    update(t) {
      const i = stepAt(t, WALK.map((w) => w[0]));
      a.render(t, 26.2, {
        seen: (s) => smooth(seg(t, FIRST.find((w) => w[1] === s)![0], FIRST.find((w) => w[1] === s)![0] + 0.4)),
        now: (s) => (i >= 0 && t < 63 && WALK[i]![1] === s ? 1 : replay(t, 64, s)),
        bridge: (s) => { const f = FIRST.find((w) => w[1] === s)![0]; return seg(t, f - 0.9, f - 0.1); },
        pile: CALLS.map(([s, level, on, off]) => ({ s, level: () => level, on, off })),
      });
      // walking: he leaves a little before each arrival
      const j = Math.max(0, i), nx = WALK[j + 1];
      let p = iso(WALK[j]![1]);
      if (i >= 0 && nx && t > nx[0] - 1) { const q = iso(nx[1]), m = smooth(seg(t, nx[0] - 1, nx[0])); p = [lerp(p[0], q[0], m), 1.2, lerp(p[2], q[2], m)]; }
      pop(a.me, t, 31, 71.6);
      a.me.position.set(p[0] + 0.75, p[1] - 0.25 + Math.abs(Math.sin(t * 6)) * 0.14, p[2] + 0.35);
      const b = i >= 0 && WALK[i]![2] && t < 62.6 ? WALK[i]![0] : nx?.[2] ? nx[0] : -9;
      pop(back, t, b === 43.6 ? 42.8 : b === 50 ? 49.2 : 999, b === 43.6 ? 45 : b === 50 ? 51.2 : 1000);
      back.position.set(p[0] + 1.4, 3.6, p[2]);
    },
  };
}

/* ---------- 3 · one walk, three moments ---------- */
const VAL = [50, 30, 70, 20, 40, 60, 80];
const LX = (v: number) => (v - 50) * 0.262;
const LV: Record<number, number> = { 50: 0, 30: 1, 70: 1, 20: 2, 40: 2, 60: 2, 80: 2 };
const KIDS: Record<number, [number, number]> = { 50: [30, 70], 30: [20, 40], 70: [60, 80] };
const NP = (v: number): V3 => [LX(v), 8.1 - LV[v]! * 1.95, -2.2];
type Kind = 0 | 1 | 2;
/** Every touch of the walk: value, and whether it is before, between or after. */
const TOUCH: { v: number; kind: Kind }[] = [];
(function go(v: number) { TOUCH.push({ v, kind: 0 }); if (KIDS[v]) go(KIDS[v]![0]); TOUCH.push({ v, kind: 1 }); if (KIDS[v]) go(KIDS[v]![1]); TOUCH.push({ v, kind: 2 }); })(50);
const TT = TOUCH.map((_, i) => 82 + i * 0.95 + (i > 0 ? 1.6 : 0) + (i > 4 ? 1.4 : 0));
const TEND = TT[20]! + 0.9;
const KCOL = [C.teal, C.ochre, C.rust] as const;
function orders(k: Kit): Beat {
  const g = new THREE.Group();
  const list: Spot[] = VAL.map((v) => ({ id: String(v), at: NP(v), up: v === 50 ? undefined : v < 50 ? (v === 30 ? '50' : '30') : v === 70 ? '50' : '70', color: C.plum }));
  const tree = clayTree(k, list, { r: 0.82, rod: 0.12 });
  g.add(tree.g);
  const side = (v: number, kind: Kind): V3 => { const p = NP(v), d = 1.22; return kind === 1 ? [p[0], p[1] - d, p[2] + 0.5] : [p[0] + (kind ? d : -d), p[1] + 0.1, p[2] + 0.5]; };
  const pts = [[-1.5, 9.6, -1.7] as V3, ...TOUCH.map((q) => side(q.v, q.kind)), [1.5, 9.6, -1.7] as V3].map((p) => new THREE.Vector3(...p));
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const D = 16, len = curve.getLengths((pts.length - 1) * D), total = len[len.length - 1]!;
  const U = TOUCH.map((_, i) => len[(i + 1) * D]! / total);
  curve.arcLengthDivisions = 400;
  const rope = k.tube(curve, '#ffd77a', 0.1, false, 260);
  g.add(rope.mesh, rope.tip);
  const pins = k.mob(k.geo('pin', () => new THREE.SphereGeometry(0.3, 16, 12)), 21);
  g.add(pins.m);
  const ball = k.ball(0.42, '#ffd77a', 0.7);
  g.add(ball);
  // three rows of answers, lying in front like steps
  const rows = (['before', 'between', 'after'] as const).map((s, r) => {
    const z = 1.2 + r * 1.5, y = 0.68 + (2 - r) * 1.05, name = k.block(3.5, 1.3, 1.2, KCOL[r]!, s, 1.15, r === 1 ? C.ink : C.cream);
    name.g.position.set(-7, y, z);
    g.add(name.g);
    const chips = TOUCH.filter((q) => q.kind === r).map((q, n) => { const b = k.block(1.5, 1.25, 1.2, r === 0 ? '#bfe0d6' : r === 1 ? '#ffd993' : '#f2a68e', String(q.v), 1.2); g.add(b.g); return { b: b.g, to: [-4.3 + n * 1.66, y, z] as V3, at: TT[TOUCH.indexOf(q)]!, from: side(q.v, q.kind) }; });
    return { name: name.g, chips };
  });
  const sorted = k.tag('sorted!', 1.25, C.ochre);
  sorted.position.set(8.3, 1.75, 3.3);
  g.add(sorted);
  return {
    from: 72, to: 116, g,
    focus: (t) => { const i = stepAt(t, TT); return i >= 0 && t < TEND ? side(TOUCH[i]!.v, TOUCH[i]!.kind) : track(t, [[106.4, [-4.3, 2.8, 1.9]], [108.2, [-4.3, 1.8, 3.4]], [110, [-4.3, 0.7, 4.9]], [111.8, null]]); },
    update(t) {
      const i = stepAt(t, TT);
      tree.render(t, {
        show: (id) => outBack(seg(t, 71 + VAL.indexOf(Number(id)) * 0.18, 71.6 + VAL.indexOf(Number(id)) * 0.18)),
        tint: (id) => (i >= 0 && t < TEND && TOUCH[i]!.v === Number(id) ? [KCOL[TOUCH[i]!.kind], 0.85 * (1 - seg(t, TT[i]! + 0.6, TT[i]! + 0.9))] : null),
      });
      const u = i < 0 ? U[0]! * smooth(seg(t, 80.8, TT[0]!)) : i === 20 ? lerp(U[20]!, 1, smooth(seg(t, TT[20]! + 0.4, TEND))) : lerp(U[i]!, U[i + 1]!, smooth(seg(t, Math.max(TT[i]! + 0.25, TT[i + 1]! - 0.75), TT[i + 1]!)));
      rope.draw(t < 80.8 ? 0 : u);
      ball.visible = t > 80.6 && t < TEND + 0.4;
      const q = curve.getPointAt(clamp(u));
      ball.position.set(q.x, q.y, q.z + 0.1);
      TOUCH.forEach((o, n) => { const p = side(o.v, o.kind), a = 74.8 + o.kind * 1.6 + LV[o.v]! * 0.2, hit = Math.sin(Math.PI * seg(t, TT[n]!, TT[n]! + 0.5)); pins.put(n, p[0], p[1], p[2] + 0.1, outBack(seg(t, a, a + 0.5)) * (1 + hit * 0.9), undefined, K.copy(col(KCOL[o.kind]))); });
      pins.flush();
      rows.forEach((r, n) => {
        pop(r.name, t, 75 + n * 1.6);
        r.chips.forEach((c, m) => {
          const p = smooth(seg(t, c.at + 0.1, c.at + 0.85));
          c.b.visible = t > c.at + 0.1;
          hop(c.b, c.from, c.to, p, 0.9);
          const cheer = 0.4 * Math.sin(Math.PI * seg(t, 106.4 + n * 1.8 + m * 0.12, 106.9 + n * 1.8 + m * 0.12));
          c.b.position.y += cheer;
          c.b.scale.setScalar(lerp(0.3, 1, p));
        });
      });
      pop(sorted, t, 109.2, 115.4);
    },
  };
}

/* ---------- 4 · how big is a folder? ask the children first ---------- */
const DISK: { s: string; gb: number; at: V3; up?: number; sum: number; done: number; c: string; ink?: boolean }[] = [
  { s: 'home', gb: 1, at: [0, 7.6, 0], sum: 12, done: 141, c: C.rust },
  { s: 'photos', gb: 2, at: [-4.4, 4.7, 0], up: 0, sum: 10, done: 135.4, c: C.teal },
  { s: 'work', gb: 1, at: [4.8, 4.7, 0], up: 0, sum: 1, done: 138.4, c: C.plum },
  { s: 'trips', gb: 5, at: [-7, 1.8, 0], up: 1, sum: 5, done: 129.4, c: C.ochre, ink: true },
  { s: 'pets', gb: 3, at: [-1.8, 1.8, 0], up: 1, sum: 3, done: 132.4, c: C.blush, ink: true },
];
const ASKED = [124.6, 126, 136.9, 127.4, 131];
function sizes(k: Kit): Beat {
  const g = new THREE.Group();
  const items = DISK.map((f) => {
    const b = k.block(4.1, 1.6, 1.4, f.c, f.s, 1.4, f.ink ? C.ink : C.cream), tab = k.box(1.5, 0.55, 1.2, f.c, 0.16), rod = f.up === undefined ? null : edge(k, C.cream, 0.14);
    tab.position.set(-1.1, 0.95, -0.05);
    const own = k.tag(`${f.gb} GB`, 1.25, C.stone), all = k.block(2.7, 1.35, 1, C.sage, `${f.sum} GB`, 1.25, C.cream);
    b.g.add(tab);
    if (rod) g.add(rod);
    g.add(b.g, own, all.g);
    return { ...f, b, rod, own, all: all.g };
  });
  const coins = [3, 4, 1, 2].map((i) => { const m = k.ball(0.5, C.sage, 0.15); g.add(m); return { m, i }; });
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  return {
    from: 116, to: 150, g,
    focus: (t) => {
      const ev: [number, V3 | null][] = [...DISK.map((d, i): [number, V3] => [ASKED[i]!, d.at]), ...DISK.map((d): [number, V3] => [d.done, d.at])];
      ev.sort((p, q) => p[0] - q[0]);
      const p = track(t, [...ev, [143, null]]);
      return p ? [p[0], p[1], 0.9] : null;
    },
    update(t) {
      items.forEach((o, i) => {
        const s = 116 + i * 0.3, ask = hold(t, ASKED[i]!, o.done + 0.2, 0.3);
        pop(o.b.g, t, s);
        o.b.g.position.set(o.at[0], o.at[1] + Math.sin(t * 1.5 + i) * 0.06, 0);
        o.b.mat.color.copy(col(o.c)).lerp(col('#ffd77a'), ask * 0.6);
        pop(o.own, t, s + 0.8, o.done);
        o.own.position.set(o.at[0] + 0.3, o.at[1] - 1.35, 1);
        pop(o.all, t, o.done + 0.05);
        o.all.position.set(o.at[0] + 0.3, o.at[1] - 1.35 + Math.sin(t * 1.5 + i) * 0.06, 0.7);
      });
      items.forEach((o, i) => { if (o.rod) link(o.rod, a.copy(items[o.up!]!.b.g.position).setZ(-0.3), b.copy(o.b.g.position).setZ(-0.3), outCubic(seg(t, 116.1 + i * 0.3, 116.7 + i * 0.3))); });
      coins.forEach(({ m, i }) => {
        const o = DISK[i]!, up = DISK[o.up!]!, p = seg(t, o.done + 0.7, o.done + 1.8);
        m.visible = p > 0 && p < 1;
        hop(m, [o.at[0] + 0.3, o.at[1] - 0.6, 1.3], [up.at[0], up.at[1], 1.2], smooth(p), 0.9);
      });
    },
  };
}

/* ---------- 5 · the same dive with our own stack ---------- */
const VISIT: [string, number][] = [['A', 156.4], ['B', 160.4], ['D', 163.8], ['E', 165.8], ['C', 167.8], ['F', 171.2], ['G', 173.2]];
const PUSHED: Record<string, [on: number, level: number]> = { A: [154.6, 0], C: [158, 0], B: [159, 1], E: [161.8, 1], D: [162.7, 2], G: [169.2, 0], F: [170.1, 1] };
function ownStack(k: Kit): Beat {
  const a = archipelago(k, 'stack');
  const verdict = k.plaque('O(n)', 'each node once', C.sage);
  a.g.add(verdict);
  const top = k.tag('top goes first', 1.35, C.rust);
  a.g.add(top);
  const iso = (s: string): V3 => { const p = ISLES[s]!; return [p[0], 1.2, p[2]]; };
  return {
    from: 150, to: 190, g: a.g,
    focus: (t) => {
      const i = stepAt(t, VISIT.map((v) => v[1]));
      if (i < 0) return t > 154.5 ? [6.6, 1.6, 1.8] : null;
      if (t > 175.4) return null;
      const last = Object.entries(PUSHED).filter(([, v]) => t >= v[0] && v[0] > VISIT[i]![1])[0];
      return last ? [6.6, 1.6 + PUSHED[last[0]]![1] * 1.25, 1.8] : iso(VISIT[i]![0]);
    },
    update(t) {
      const when = (s: string) => VISIT.find((v) => v[0] === s)![1], i = stepAt(t, VISIT.map((v) => v[1]));
      a.render(t, 150, {
        seen: (s) => smooth(seg(t, when(s) + 0.5, when(s) + 0.9)),
        now: (s) => (i >= 0 && t < 176 && VISIT[i]![0] === s ? seg(t, when(s) + 0.3, when(s) + 0.6) : Math.max(replay(t, 178.6, s), replay(t, 183.8, s))),
        bridge: () => 0,
        pile: Object.entries(PUSHED).map(([s, [on, level]]) => ({ s, level: () => level, on, off: when(s) })),
      });
      const j = Math.max(0, i), to = iso(VISIT[j]![0]), from = iso(VISIT[Math.max(0, j - 1)]![0]), p = smooth(seg(t, VISIT[j]![1], VISIT[j]![1] + 0.8));
      pop(a.me, t, 155.8, 189);
      hop(a.me, [from[0] + 0.75, 0.95, from[2] + 0.35], [to[0] + 0.75, 0.95, to[2] + 0.35], p, 2.4);
      a.me.position.y += Math.abs(Math.sin(t * 4)) * 0.12 * (p === 1 ? 1 : 0);
      if (i < 1) a.me.position.set(to[0] + 0.75, 0.95 + Math.abs(Math.sin(t * 4)) * 0.12, to[2] + 0.35);
      top.position.set(6.6, 5, 1.6);
      pop(top, t, 159.4, 163);
      verdict.visible = t > 177.4;
      verdict.position.set(6.4, lerp(12, 0, bounce(seg(t, 177.4, 178.2))), 0.4);
      verdict.rotation.y = -0.15;
      a.pileOut(smooth(seg(t, 176.4, 177.2)));
    },
  };
}


/* ---------- the monitor ---------- */
const w = (...x: [string, string][]): Watch => x;
const seq = (n: number) => FIRST.slice(0, n).map((f) => f[1]).join(' ');
const diveSteps: Step[] = WALK.flatMap(([at, s, back], i): Step[] => {
  if (!back) return [{ at, line: 6, out: seq(FIRST.findIndex((f) => f[1] === s) + 1), watch: w(['node', s], ['depth', String(ISLES[s]![3])]) }, ...(WALK[i + 1]![2] ? [] : [{ at: at + 1.6, line: 7, watch: w(['node', s], ['go', 'left']) }])];
  const more = WALK[i + 1] && !WALK[i + 1]![2];
  return more ? [{ at, line: 8, watch: w(['node', s], ['go', 'right']) }] : [];
});
const LINES: Record<Kind, number> = { 0: 7, 1: 9, 2: 11 };
const NAMES = ['before', 'between', 'after'];
const pick = (kind: Kind) => TOUCH.filter((q) => q.kind === kind).map((q) => q.v).join(' ');
const stackSteps: Step[] = VISIT.flatMap(([s, at], i): Step[] => {
  const kids: Record<string, [string, string]> = { A: ['C', 'B'], B: ['E', 'D'], C: ['G', 'F'] }, k = kids[s];
  const left = Object.entries(PUSHED).filter(([q, v]) => v[0] < at && VISIT.find((x) => x[0] === q)![1] > at).sort((p, q) => p[1][1] - q[1][1]).map((e) => e[0]);
  const show = (l: string[]) => (l.length ? l.join(' ') : 'empty');
  return [
    { at, line: 5, watch: w(['node', s], ['stack', show(left)]) },
    { at: at + 0.8, line: 6, out: VISIT.slice(0, i + 1).map((v) => v[0]).join(' '), watch: w(['node', s], ['stack', show(left)]) },
    ...(k ? [{ at: PUSHED[k[0]]![0], line: 8, watch: w(['node', s], ['stack', show([...left, k[0]])]) }, { at: PUSHED[k[1]]![0], line: 10, watch: w(['node', s], ['stack', show([...left, k[0], k[1]])]) }] : []),
  ];
});
const program: Program[] = [
  {
    from: 0, to: 26, file: 'maze.py',
    code: ['path = ["start", "fork", "dead end"]', 'print("at", path[-1])', '', '# one step back', 'path.pop()', 'print("at", path[-1])', '', '# try the other way', 'path.append("exit")', 'print(path)'],
    typing: [{ from: 4.9, to: 8, a: 1, b: 10 }],
    steps: [
      { at: 8.4, line: 1, watch: w(['steps', '3']) },
      { at: 12.2, line: 2, out: 'at dead end', watch: w(['steps', '3']) },
      { at: BACK, line: 5, watch: w(['steps', '2']) },
      { at: 17.4, line: 6, out: 'at fork', watch: w(['steps', '2']) },
      { at: OUT, line: 9, watch: w(['steps', '3']) },
      { at: 22.4, line: 10, out: "['start', 'fork', 'exit']", watch: w(['steps', '3']) },
    ],
  },
  {
    from: 26, to: 72, file: 'dive.py',
    code: ['from tree import root', '', 'def dive(node):', '    if node is None:', '        return', '    print(node.value, end=" ")', '    dive(node.left)', '    dive(node.right)'],
    typing: [{ from: 26.2, to: 30.6, a: 1, b: 8 }],
    steps: [{ at: 31.6, line: 0, in: 'dive(root)', watch: w(['node', 'A']) }, ...diveSteps],
  },
  {
    from: 72, to: 116, file: 'orders.py',
    code: ['from numbers_tree import root', '', 'before, between, after = [], [], []', '', 'def walk(node):', '    if node:', '        before.append(node.value)', '        walk(node.left)', '        between.append(node.value)', '        walk(node.right)', '        after.append(node.value)'],
    typing: [{ from: 72.2, to: 79, a: 1, b: 11 }],
    steps: [
      { at: 80.4, line: 0, in: 'walk(root)', watch: w(['node', '50']) },
      ...TOUCH.map((q, i): Step => ({ at: TT[i]!, line: LINES[q.kind], watch: w(['node', String(q.v)], ['list', NAMES[q.kind]!]) })),
      { at: 106.4, line: 0, in: 'print(*before)', out: pick(0), watch: w(['name', 'preorder']) },
      { at: 108.2, line: 0, in: 'print(*between)', out: pick(1), watch: w(['name', 'inorder']) },
      { at: 110, line: 0, in: 'print(*after)', out: pick(2), watch: w(['name', 'postorder']) },
    ],
  },
  {
    from: 116, to: 150, file: 'size.py',
    code: ['from disk import home', '', 'def size(folder):', '    if folder is None:', '        return 0', '    left = size(folder.left)', '    right = size(folder.right)', '    inside = left + right', '    return folder.value + inside'],
    typing: [{ from: 118.4, to: 122.4, a: 1, b: 9 }],
    steps: [
      { at: 123.6, line: 0, in: 'size(home)', watch: w(['folder', 'home']) },
      { at: ASKED[0]!, line: 6, watch: w(['folder', 'home']) },
      { at: ASKED[1]!, line: 6, watch: w(['folder', 'photos']) },
      { at: ASKED[3]!, line: 6, watch: w(['folder', 'trips']) },
      { at: DISK[3]!.done, line: 9, watch: w(['folder', 'trips'], ['returns', '5']) },
      { at: ASKED[4]!, line: 7, watch: w(['folder', 'photos'], ['left', '5']) },
      { at: DISK[4]!.done, line: 9, watch: w(['folder', 'pets'], ['returns', '3']) },
      { at: DISK[1]!.done, line: 9, watch: w(['folder', 'photos'], ['returns', '10']) },
      { at: ASKED[2]!, line: 7, watch: w(['folder', 'home'], ['left', '10']) },
      { at: DISK[2]!.done, line: 9, watch: w(['folder', 'work'], ['returns', '1']) },
      { at: DISK[0]!.done, line: 9, out: '12', watch: w(['folder', 'home'], ['returns', '12']) },
    ],
  },
  {
    from: 150, to: 190, file: 'stack.py',
    code: ['from tree import root', '', 'stack = [root]', 'while stack:', '    node = stack.pop()', '    print(node.value, end=" ")', '    if node.right:', '        stack.append(node.right)', '    if node.left:', '        stack.append(node.left)'],
    typing: [{ from: 150.2, to: 154, a: 1, b: 10 }],
    steps: [{ at: 154.6, line: 3, watch: w(['stack', 'A']) }, ...stackSteps],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 25.6, 'One path to its end'],
    [26.4, 71.6, 'Dive deep, step back'],
    [72.4, 115.6, 'One walk, three moments'],
    [116.4, 149.6, 'How big is a folder?'],
    [150.4, 189.4, 'A dive with a stack'],
  ],
  captions: [
    [4.8, 9.4, 'How do you get through a [t:maze]?'],
    [9.6, 14.2, 'Pick a path, follow it to the end. [r:Dead end!]'],
    [14.4, 18.8, 'Go back to the last [o:fork]...'],
    [19, 22.2, '...and take the way you have not tried.'],
    [22.4, 25.6, 'That is [s:depth-first search], DFS for short.'],
    [26.4, 31.4, 'This tree is a map of islands. Visit them all!'],
    [31.6, 36.4, 'Start at A. Say its name, then go [t:left].'],
    [36.6, 39.8, 'B is new. Say it, and go left again.'],
    [40, 43.2, 'D has no more bridges: the end of this path.'],
    [43.4, 45.6, 'So [r:back] to B, and now to the right.'],
    [45.8, 49.6, 'E is an end too. This whole side is [s:done].'],
    [49.8, 53.8, 'All the way back to A. Now its right side.'],
    [54, 57.6, 'See the pile? It holds the [p:calls not finished].'],
    [57.8, 61.6, 'It is how the computer finds [o:the way back].'],
    [61.8, 66.4, 'G was the last. Every island [s:seen once].'],
    [66.6, 71.6, 'Deep first, back later: that is [t:depth first].'],
    [72.4, 76, 'The walk touches each node [o:three times].'],
    [76.2, 81.8, '[t:Before] its children, [o:between] them, and [r:after].'],
    [82, 87.6, 'Follow the rope: 50, 30, 20 on the way down.'],
    [87.8, 93.4, 'Each touch drops the number in [t:one of three rows].'],
    [93.6, 99.4, 'Same walk, same rope, three different lists.'],
    [99.6, 106.2, 'Now the right side, in just the same way.'],
    [106.4, 108, 'Before: [t:preorder].'],
    [108.2, 109.8, 'Between: [o:inorder].'],
    [110, 111.6, 'After: [r:postorder].'],
    [111.8, 115.6, 'In a search tree, inorder comes out [o:sorted]!'],
    [116.4, 121, 'Your computer wants the size of [r:home].'],
    [121.2, 125.8, 'But first it must know what is [t:inside].'],
    [126, 130.6, 'Down to trips. No folders inside: [s:5 GB].'],
    [130.8, 135.2, 'Then pets: [s:3 GB].'],
    [135.4, 138.2, 'Photos: its own 2, plus 5, plus 3 is [s:10].'],
    [138.4, 142.8, 'Work adds 1, and home adds its own 1.'],
    [143, 149.6, 'Children first, then the parent: [r:postorder].'],
    [150.4, 154.4, 'No recursion? Keep the pile [p:yourself].'],
    [154.6, 157.8, 'Take the top one off the [p:stack], and visit it.'],
    [158, 163.6, 'Push right first, then left, so [t:left is on top].'],
    [163.8, 170, 'The newest goes first. That is why it [o:dives].'],
    [170.2, 176, 'Same order as before: A B D E C F G.'],
    [176.2, 181.4, 'n nodes, each visited once: [s:O(n)].'],
    [181.6, 185.6, 'Mazes, puzzles, folders: DFS finds a way.'],
    [185.8, 189.4, 'But is it the [r:shortest] way? Next: BFS.'],
  ],
  shots: [
    [0, 0, 0, 1.4, 0, 16, 34, 36, 1],
    [4.4, 0, 0, 1.4, 0, 10, 38, 37, 1],
    [14, 0, -0.2, 1.2, 0, -8, 40, 37, 1],
    [25.4, 0, 0, 1.2, 0, 8, 36, 37, 1],
    [28.6, 1, 0, 1.8, 0, 14, 29, 37, 1],
    [40, 1, -0.4, 1.8, 0, 2, 31, 36, 1],
    [52, 1, 0, 1.8, 0, -12, 29, 37, 1],
    [71, 1, 0, 1.8, 0, 6, 27, 38, 1],
    [74.6, 2, 0, 4, 0, 10, 19, 39, 1.12],
    [90, 2, 0, 4, 0, -4, 18, 38, 1.12],
    [105, 2, 0, 3.8, 0, -10, 20, 39, 1.12],
    [115, 2, 0, 3.8, 0, 6, 21, 39, 1.12],
    [118.4, 3, 0, 4.5, 0, 14, 12, 37, 1.12],
    [130, 3, -0.6, 4.4, 0, -4, 13, 36, 1.12],
    [149, 3, 0, 4.4, 0, 8, 12, 37, 1.12],
    [152.4, 4, 0, 1.8, 0, 12, 28, 37, 1],
    [164, 4, 0, 1.8, 0, -4, 30, 36, 1],
    [176, 4, 0, 1.8, 0, -12, 28, 37, 1],
    [190, 4, 0, 1.8, 0, 8, 26, 38, 1],
  ],
  build: (ctx) => playBeats(ctx, [maze, recursion, orders, sizes, ownStack]),
};
