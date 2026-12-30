import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { bounce, C, clamp, hold, lerp, outBack, seg, smooth, stepAt } from '../../ease';
import { col, pop, type Kit, type V3 } from '../../kit';
import { flip, grid } from '../../pieces';
import type { Program, SegmentScene, Step } from '../../segment';

type Cell = [number, number];
const FOUR = (r: number, c: number): Cell[] => [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]];
const key = (r: number, c: number) => `${r},${c}`;
/** Colours of the rings, near to far. */
const RING = [C.rust, C.ochre, C.sage, C.teal, C.plum, C.blush];
const ring = (d: number) => RING[d % RING.length]!;

interface Seen { r: number; c: number; d: number; from: number; pop: number }
/** Plain BFS (or DFS with `newest`): every square in the order it was discovered, who found it, and when it was served. */
function search(rows: number, cols: number, wall: (r: number, c: number) => boolean, starts: Cell[], newest = false, stop?: Cell) {
  const all: Seen[] = starts.map(([r, c]) => ({ r, c, d: 0, from: -1, pop: -1 })), at = new Map(all.map((s, i) => [key(s.r, s.c), i])), todo = all.map((_, i) => i);
  let n = 0;
  while (todo.length) {
    const i = newest ? todo.pop()! : todo.shift()!, s = all[i]!;
    s.pop = n++;
    if (stop && s.r === stop[0] && s.c === stop[1]) break;
    for (const [a, b] of FOUR(s.r, s.c)) {
      if (a < 0 || a >= rows || b < 0 || b >= cols || wall(a, b) || at.has(key(a, b))) continue;
      at.set(key(a, b), all.length); todo.push(all.length);
      all.push({ r: a, c: b, d: s.d + 1, from: i, pop: -1 });
    }
  }
  const way = (r: number, c: number) => { const out: Seen[] = []; for (let i = at.get(key(r, c)) ?? -1; i >= 0; i = all[i]!.from) out.push(all[i]!); return out; };
  return { all, pops: n, get: (r: number, c: number) => { const i = at.get(key(r, c)); return i === undefined ? null : { ...all[i]!, i }; }, way };
}

/** The little robot that walks the ways we find. Origin on the ground, about 2 high. */
function robot(k: Kit) {
  const g = new THREE.Group(), body = k.box(1.05, 0.95, 0.9, C.rust, 0.28), head = k.box(0.85, 0.62, 0.75, C.cream, 0.24), rod = k.box(0.09, 0.4, 0.09, C.ink, 0.03), bulb = k.ball(0.15, '#ffd77a', 0.8);
  body.position.y = 0.62; head.position.y = 1.42; rod.position.y = 1.85; bulb.position.y = 2.1;
  const eyes = [-0.18, 0.18].map((x) => { const e = k.mesh(k.geo('boteye', () => new THREE.SphereGeometry(0.085, 10, 8)), C.ink, false); e.position.set(x, 1.45, 0.4); return e; });
  g.add(body, head, rod, bulb, ...eyes);
  return g;
}
/** Walks o along points: p in steps (0 = first point). Hops a little and looks where it goes. */
function walk(o: THREE.Object3D, pts: V3[], p: number) {
  const i = Math.min(pts.length - 2, Math.max(0, Math.floor(p))), u = clamp(p - i), a = pts[i]!, b = pts[i + 1]!;
  o.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(Math.PI * u) * 0.25, lerp(a[2], b[2], u));
  o.rotation.y = Math.atan2(b[0] - a[0], b[2] - a[2]) * 0.7;
}
function flag(k: Kit, color: string = C.rust) {
  const g = new THREE.Group(), pole = k.box(0.16, 2.6, 0.16, C.deep, 0.06), cloth = k.box(1.2, 0.8, 0.14, color, 0.06);
  pole.position.y = 1.3; cloth.position.set(0.62, 2.15, 0);
  g.add(pole, cloth);
  return g;
}

/* ---------- 1 · click and go ---------- */
const ROOM = ['S...#.......', '.##.#.####..', '.#....#.....', '.#.####.##..', '...#....#...', '.###.##.#.#.', '.....#....#.', '###......#.F'];
function game(k: Kit): Beat {
  const g = new THREE.Group(), R = 8, W = 12, PIT = 1.3;
  const wall = (r: number, c: number) => ROOM[r]![c] === '#';
  const bfs = search(R, W, wall, [[0, 0]]), way = bfs.way(7, 11).reverse();
  const f = grid(k, R, W, { pitch: PIT, depth: 0.6 });
  const walls = ROOM.flatMap((s, r) => [...s].flatMap((ch, c) => (ch === '#' ? [[r, c] as Cell] : [])));
  const hedge = k.mob(k.rounded(1.22, 0.95, 1.22, 0.28), walls.length), K = new THREE.Color();
  const bot = robot(k), goal = flag(k), tap = k.tag('go here!', 1.5, C.rust);
  const top = (r: number, c: number): V3 => { const p = f.at(r, c); return [p[0], 0.62, p[2]]; };
  goal.position.set(...top(7, 11));
  tap.position.set(goal.position.x - 2.6, 4.2, goal.position.z);
  g.add(f.g, hedge.m, bot, goal, tap);
  return {
    from: 0, to: 28, g,
    focus: (t) => track(t, [[8.2, [top(0, 0)[0], 1.4, top(0, 0)[2]]], [10.2, null], [12, [goal.position.x, 2.4, goal.position.z]], [14, null]]),
    update(t) {
      const wave = (t - 13.2) * 5.4, glow = smooth(seg(t, 17.4, 18.2));
      f.render((r, c) => {
        const a = 0.4 + (r + c) * 0.07, s = bfs.get(r, c), on = way.find((x) => x.r === r && x.c === c);
        const d = s ? wave - s.d : -9, crest = clamp(1 - Math.abs(d - 0.8) / 1.6), wash = d > 0 ? smooth(clamp(d)) * (1 - glow) : 0;
        const done = on ? clamp((t - 17.4) * 9 - on.d) * (1 - smooth(seg(t, 26.6, 27.4))) : 0;
        return { show: outBack(seg(t, a, a + 0.6)), base: (r + c) % 2 ? C.cream : '#f1dcb4', tint: done > 0 ? [C.ochre, done] : [s ? ring(Math.floor(s.d / 2)) : C.cream, Math.max(crest * 0.9, wash * 0.72)], lift: Math.sin(t * 1.6 - c * 0.5 - r * 0.4) * 0.03 + crest * 0.45 + done * 0.1 };
      });
      walls.forEach(([r, c], i) => {
        const p = f.at(r, c), a = 1.4 + (r + c) * 0.07, s = outBack(seg(t, a, a + 0.6));
        hedge.put(i, p[0], 0.98 * clamp(s) + Math.sin(t * 1.4 + i) * 0.02, p[2], s, undefined, K.copy(col('#7f9d5a')).lerp(col(C.sage), (i * 0.37) % 1));
      });
      hedge.flush();
      pop(bot, t, 2.4);
      const pts = way.map((s) => top(s.r, s.c));
      walk(bot, pts, clamp((t - 18.8) / 7.2) * (pts.length - 1));
      if (t < 18.8) bot.rotation.y = 0.5 + Math.sin(t * 1.3) * 0.5;
      pop(goal, t, 3);
      goal.rotation.y = Math.sin(t * 2) * 0.15;
      goal.scale.multiplyScalar(1 + 0.25 * hold(t, 12, 13.6, 0.3) + 0.15 * Math.abs(Math.sin(t * 5)) * hold(t, 26, 28, 0.2));
      pop(tap, t, 12.2, 15);
    },
  };
}

/* ---------- 2 · rings, and the queue that makes them ---------- */
const FLOOR = search(5, 7, () => false, [[2, 3]]);
/** When each square is served, and when it is discovered. */
const POP = (n: number) => (n === 0 ? 37 : n === 1 ? 43 : 48.6 + (n - 2) * 0.36);
const FOUND = FLOOR.all.map((s, i) => {
  if (s.from < 0) return 35;
  const p = FLOOR.all[s.from]!.pop, nth = FOUR(FLOOR.all[s.from]!.r, FLOOR.all[s.from]!.c).findIndex(([a, b]) => a === s.r && b === s.c);
  return p < 2 ? POP(p) + 1.2 + nth * 1.1 : POP(p) + 0.06 * nth;
});
function rings(k: Kit): Beat {
  const g = new THREE.Group(), PIT = 1.72, f = grid(k, 5, 7, { pitch: PIT, depth: 0.7 }), Z = 1.6;
  f.g.position.z = Z;
  const top = (r: number, c: number): V3 => { const p = f.at(r, c); return [p[0], p[1], p[2] + Z]; };
  const nums = FLOOR.all.map((s) => { const o = new THREE.Group(), m = k.text(String(s.d), 1.35, s.d === 2 || s.d === 1 || s.d === 5 ? C.ink : C.cream); m.rotation.x = -1.25; o.add(m); g.add(o); return o; });
  // the queue: a belt at the back, front of the line on the left
  const BY = 1.1, BZ = -5.6, BX = (i: number) => -6.6 + i * 1.78;
  const belt = k.box(16.6, 0.7, 2.1, C.deep, 0.26), gate = k.box(0.4, 2.8, 2.2, C.plum, 0.14), next = k.tag('next', 1.25, C.plum), q = k.tag('the queue', 1.4, C.plum);
  belt.position.set(0.2, 0.35, BZ); gate.position.set(-7.8, 1.2, BZ); next.position.set(-6.8, 3.1, BZ); q.position.set(3.4, 3.4, BZ);
  const cubes = FLOOR.all.map((s) => { const b = k.block(1.62, 1.35, 1.4, ring(s.d), `${s.r}, ${s.c}`, 1.25, s.d === 2 || s.d === 1 || s.d === 5 ? C.ink : C.cream); g.add(b.g); return b; });
  const eye = k.mesh(k.geo('halo', () => new THREE.TorusGeometry(1, 0.13, 10, 36)), C.rust);
  eye.rotation.x = Math.PI / 2;
  g.add(f.g, belt, gate, next, q, eye);
  const popped = (t: number) => { let n = 0; for (let i = 0; i < FLOOR.pops; i++) { if (t < POP(i)) break; n += smooth(seg(t, POP(i), POP(i) + 0.34)); } return n; };
  const cur = (t: number) => { let n = -1; for (let i = 0; i < FLOOR.pops; i++) if (t >= POP(i)) n = i; return n; };
  const near = (t: number): V3 | null => {
    const n = cur(t);
    if (n < 0 || t > 61) return null;
    const j = FOUND.findIndex((a, i) => i > 0 && t >= a && t < a + 1);
    const s = FLOOR.all[t < 48 && j > 0 ? j : n]!;
    return top(s.r, s.c);
  };
  return {
    from: 28, to: 66, g,
    focus: (t) => (t >= 37 ? near(t) : track(t, [[33.4, top(2, 3)], [34.8, null], [35.2, [BX(0), 2, BZ + 0.6]], [36.6, null]])),
    update(t) {
      const n = cur(t), swell = t > 60.6 ? (t - 60.6) * 3.4 : -9;
      f.render((r, c) => {
        const s = FLOOR.get(r, c)!, a = 27.4 + (r + c) * 0.09, on = smooth(seg(t, FOUND[s.i]!, FOUND[s.i]! + 0.45));
        const serve = n === s.pop && t < 61 ? 1 : 0, w = clamp(1 - Math.abs((swell % 8) - s.d * 1.1) / 1.4) * (swell > 0 ? 1 : 0);
        return { show: outBack(seg(t, a, a + 0.6)), base: C.cream, tint: [ring(s.d), on * 0.92], lift: Math.sin(t * 1.5 - s.d * 0.8) * 0.05 + 0.6 * Math.sin(Math.PI * on) + serve * 0.12 + w * 0.8 };
      });
      nums.forEach((o, i) => {
        const s = FLOOR.all[i]!, p = top(s.r, s.c), w = clamp(1 - Math.abs((swell % 8) - s.d * 1.1) / 1.4) * (swell > 0 ? 1 : 0), on = smooth(seg(t, FOUND[i]!, FOUND[i]! + 0.45));
        pop(o, t, i ? FOUND[i]! + 0.1 : 33.6, Infinity, 0.4);
        o.position.set(p[0], p[1] + 0.12 + Math.sin(t * 1.5 - s.d * 0.8) * 0.05 + 0.6 * Math.sin(Math.PI * on) + w * 0.8, p[2]);
      });
      const gone = popped(t), bIn = smooth(seg(t, 33.8, 34.9));
      belt.position.y = lerp(-1, 0.35, bIn); gate.position.y = lerp(-2, 1.2, bIn);
      pop(q, t, 35, 60.8); pop(next, t, 36, 60.8);
      cubes.forEach((b, i) => {
        const a = FOUND[i]! + 0.15, inn = smooth(seg(t, a, a + 0.5)), pos = i - gone, off = clamp(-pos), show = outBack(seg(t, a, a + 0.4)) * (1 - off) * (pos > 8.1 ? 0 : clamp((8.6 - pos) * 2));
        b.g.visible = show > 0.02;
        b.g.scale.setScalar(Math.max(0.001, show));
        const s = FLOOR.all[i]!, p = top(s.r, s.c);
        b.g.position.set(lerp(p[0], BX(pos), inn), lerp(p[1] + 0.8, BY + 0.28, inn) + 2.2 * Math.sin(Math.PI * inn), lerp(p[2], BZ, inn));
      });
      const s = FLOOR.all[Math.max(0, n)]!, p = top(s.r, s.c);
      pop(eye, t, 37, 60.8);
      eye.position.set(p[0], p[1] + 0.35, p[2]);
    },
  };
}

/* ---------- 3 · the maze and the way back ---------- */
const MAZE = ['S.#....', '..#.##.', '....#..', '.##...#', '...#..E'];
const HUNT = search(5, 7, (r, c) => MAZE[r]![c] === '#', [[0, 0]], false, [4, 6]);
const WAY = HUNT.way(4, 6);
const SERVE = (n: number) => 84.6 + n * (12.6 / (HUNT.pops - 1));
const BACK = WAY.map((_, i) => 101.6 + i * 0.85);
function maze(k: Kit): Beat {
  const g = new THREE.Group(), PIT = 2.1, f = grid(k, 5, 7, { pitch: PIT, depth: 0.7 });
  g.add(f.g);
  const walls = MAZE.flatMap((s, r) => [...s].flatMap((ch, c) => (ch === '#' ? [[r, c] as Cell] : [])));
  const brick = k.mob(k.rounded(1.96, 2, 1.96, 0.24), walls.length), K = new THREE.Color();
  const top = (r: number, c: number): V3 => { const p = f.at(r, c); return [p[0], 0.75, p[2]]; };
  const cone = k.geo('back', () => new THREE.ConeGeometry(0.42, 1.05, 14));
  const arrows = HUNT.all.map((s) => { const m = k.mesh(cone, C.cream); m.visible = false; g.add(m); return { s, m }; });
  const start = k.tag('S', 1.5, C.rust), exit = flag(k, C.teal), bot = robot(k), backTag = k.tag('came from', 1.35, C.plum), ten = k.tag('10 steps', 1.7, C.sage);
  start.position.set(top(0, 0)[0] - 1.9, 1.6, top(0, 0)[2]);
  exit.position.set(...top(4, 6));
  backTag.position.set(top(0, 0)[0] + 0.6, 4.2, top(0, 0)[2]); ten.position.set(0, 4.9, -2);
  bot.scale.setScalar(1.25);
  g.add(brick.m, start, exit, bot, backTag, ten);
  const beads = k.mob(k.geo('bead', () => new THREE.SphereGeometry(0.3, 14, 10)), WAY.length * 2);
  g.add(beads.m);
  const found = (i: number) => (i ? SERVE(HUNT.all[HUNT.all[i]!.from]!.pop) + 0.12 : 80);
  const face = (r: number, c: number): V3 => { const p = top(r, c); return [p[0], 1.1, p[2]]; };
  return {
    from: 66, to: 120, g,
    focus: (t) => {
      const b = stepAt(t, BACK);
      if (b >= 0 && t < 111) return face(WAY[b]!.r, WAY[b]!.c);
      if (t >= 84.6 && t < 98.8) { const n = Math.min(HUNT.pops - 1, Math.floor((t - 84.6) / (12.6 / (HUNT.pops - 1)))), s = HUNT.all.find((x) => x.pop === n)!; return face(s.r, s.c); }
      return track(t, [[69.8, face(0, 0)], [71, null], [74.6, face(1, 0)], [76.4, null]]);
    },
    update(t) {
      const b = stepAt(t, BACK);
      f.render((r, c) => {
        const s = HUNT.get(r, c), a = 65.2 + (r + c) * 0.1, me = s && s.d >= 0 ? s : null, on = me ? smooth(seg(t, found(me.i), found(me.i) + 0.4)) : 0;
        const free = (r === 1 && c === 0) || (r === 0 && c === 1) ? hold(t, 74.8, 78.6, 0.4) : 0;
        const w = WAY.findIndex((x) => x.r === r && x.c === c), path = w >= 0 && b >= w ? smooth(seg(t, BACK[w]!, BACK[w]! + 0.35)) : 0, fade = smooth(seg(t, 111, 112.4));
        return { show: outBack(seg(t, a, a + 0.6)), base: (r + c) % 2 ? C.cream : '#f1dcb4', tint: path ? [C.ochre, path] : me && on ? [ring(me.d), on * lerp(0.78, 0.22, Math.max(fade, 0.5 * smooth(seg(t, 100, 101.4))))] : [C.sage, free], lift: Math.sin(t * 1.6 - c * 0.6 - r * 0.5) * 0.03 + 0.5 * Math.sin(Math.PI * on) + free * 0.35 + path * 0.2 };
      });
      walls.forEach(([r, c], i) => { const p = f.at(r, c), a = 66 + (r + c) * 0.1, s = outBack(seg(t, a, a + 0.7)); brick.put(i, p[0], 1.45 * clamp(s), p[2], s, undefined, K.copy(col(C.deep)).lerp(col(C.rust), 0.18 + 0.12 * Math.sin(i * 5))); });
      brick.flush();
      arrows.forEach(({ s, m }, i) => {
        const a = found(i) + 0.15, p = top(s.r, s.c);
        if (s.from < 0) { m.visible = false; return; }
        const q = HUNT.all[s.from]!, dx = q.c - s.c, dz = q.r - s.r, onWay = WAY.some((x) => x === s), hide = onWay ? 1 : 1 - 0.55 * smooth(seg(t, 111, 112.4));
        const pulse = onWay && b >= 0 && WAY[b] === s ? Math.sin(Math.PI * seg(t, BACK[b]!, BACK[b]! + 0.8)) : 0;
        pop(m, t, a, onWay ? 112.4 : Infinity, 0.4);
        m.scale.multiplyScalar(hide * (1 + pulse * 0.5));
        m.position.set(p[0] + dx * pulse * 0.4, 1.12 + pulse * 0.3, p[2] + dz * pulse * 0.4);
        m.rotation.set(dz * (Math.PI / 2), 0, -dx * (Math.PI / 2));
        m.material.color.copy(col(C.paper)).lerp(col(C.rust), pulse);
      });
      WAY.forEach((s, i) => {
        const p = top(s.r, s.c), n = WAY[Math.min(WAY.length - 1, i + 1)]!, q = top(n.r, n.c), on = t > 112 ? outBack(seg(t, 112 + (WAY.length - i) * 0.04, 112.4 + (WAY.length - i) * 0.04)) : 0;
        beads.put(i, p[0], 1.15, p[2], on, undefined, K.copy(col(C.cream)));
        beads.put(i + WAY.length, (p[0] + q[0]) / 2, 1.15, (p[2] + q[2]) / 2, on * 0.75, undefined, K.copy(col(C.cream)));
      });
      beads.flush();
      pop(start, t, 67.4); start.scale.multiplyScalar(1 - 0.98 * hold(t, 87, 90.8, 0.4)); pop(exit, t, 67.8);
      exit.scale.multiplyScalar(1 + 0.3 * Math.sin(Math.PI * seg(t, 97.4, 98.6)));
      pop(backTag, t, 87.2, 90.6);
      pop(ten, t, 111.8, 119.4);
      const pts = [...WAY].reverse().map((s) => { const p = top(s.r, s.c); return [p[0], p[1] + 0.2, p[2]] as V3; });
      pop(bot, t, 68.4);
      bot.scale.multiplyScalar(1.25);
      walk(bot, pts, clamp((t - 112.8) / 5.4) * (pts.length - 1));
      if (t < 112.8) bot.rotation.y = 0.4 + 0.4 * Math.sin(t * 1.4);
    },
  };
}

/* ---------- 4 · oldest or newest ---------- */
const OPEN = { bfs: search(8, 8, () => false, [[0, 0]]), dfs: search(8, 8, () => false, [[0, 0]], true) };
const RUNS = [{ s: OPEN.bfs, a: 126.6, b: 133.4, x: -4.8, steps: 14 }, { s: OPEN.dfs, a: 137.4, b: 144.2, x: 4.8, steps: 28 }];
function race(k: Kit): Beat {
  const g = new THREE.Group(), PIT = 1.06, K = new THREE.Color();
  const sides = RUNS.map((run, n) => {
    const f = grid(k, 8, 8, { pitch: PIT, depth: 0.55 }), way = run.s.way(7, 7).reverse(), root = new THREE.Group(), bot = robot(k), goal = flag(k, n ? C.plum : C.teal);
    const name = k.tag(n ? 'newest: DFS' : 'oldest: BFS', 1.45, n ? C.plum : C.teal), res = k.block(4.6, 2, 0.9, n ? C.plum : C.teal, `${run.steps} steps`, 1.6, C.cream);
    const beads = k.mob(k.geo('bead2', () => new THREE.SphereGeometry(0.2, 12, 8)), way.length);
    const p = f.at(7, 7);
    goal.position.set(p[0], 0.55, p[2]); goal.scale.setScalar(0.8);
    name.position.set(0, 0.8, 6);
    root.position.set(run.x, 0, 0.4);
    root.add(f.g, bot, goal, name, res.g, beads.m);
    g.add(root);
    return { ...run, f, way, root, bot, goal, name, res, beads };
  });
  return {
    from: 120, to: 158, g,
    focus: (t) => {
      for (const s of sides) if (t >= s.a && t < s.b) { const n = Math.min(s.s.pops - 1, Math.floor(((t - s.a) / (s.b - s.a)) * s.s.pops)), c = s.s.all.find((x) => x.pop === n)!, p = s.f.at(c.r, c.c); return [p[0] + s.x, 0.9, p[2] + 0.4]; }
      return track(t, [[133.8, [-4.8, 5.4, -3]], [135.4, null], [144.6, [4.8, 5.4, -3]], [146.4, null]]);
    },
    update(t) {
      sides.forEach((s, n) => {
        const run = ((t - s.a) / (s.b - s.a)) * s.s.pops, shown = s.b + 0.2, L = s.way.length;
        s.f.render((r, c) => {
          const a = 119.2 + n * 0.5 + (r + c) * 0.06, e = s.s.get(r, c)!, d = run - e.pop, on = smooth(clamp(d)), head = d > 0 ? clamp(1 - d / 9) * (run < s.s.pops + 8 ? 1 : 0) : 0, w = s.way.findIndex((x) => x.r === r && x.c === c);
          const path = w >= 0 ? smooth(clamp((t - shown) * (L / 1.4) - w)) : 0;
          return { show: outBack(seg(t, a, a + 0.6)), base: (r + c) % 2 ? C.cream : '#f1dcb4', tint: path ? [C.ochre, path] : head > 0 ? [C.rust, Math.max(head * 0.8, on * 0.3)] : [n ? C.plum : ring(e.d), on * (n ? 0.45 : 0.6) * (1 - 0.5 * smooth(seg(t, shown, shown + 1)))], lift: Math.sin(t * 1.6 - c * 0.6 - r * 0.5) * 0.03 + head * 0.4 + path * 0.15 };
        });
        s.way.forEach((w, i) => { const p = s.f.at(w.r, w.c); s.beads.put(i, p[0], 0.86, p[2], smooth(clamp((t - shown) * (L / 1.4) - i)), undefined, K.copy(col(C.paper))); });
        s.beads.flush();
        pop(s.name, t, 125.6 + n * 0.5);
        pop(s.goal, t, 121.4 + n * 0.3); s.goal.scale.multiplyScalar(0.8);
        pop(s.bot, t, 121 + n * 0.3); s.bot.scale.multiplyScalar(0.8);
        const pts = s.way.map((w) => { const p = s.f.at(w.r, w.c); return [p[0], 0.75, p[2]] as V3; });
        const loop = t > 148 ? Math.min(pts.length - 1, (t - 148) * 3.4) : 0;
        walk(s.bot, pts, loop);
        s.res.g.visible = t > s.b + 0.4;
        s.res.g.position.set(0, lerp(13, 3.6, bounce(seg(t, s.b + 0.4, s.b + 1.2))) + Math.sin(t * 1.5 + n) * 0.05, -5.6);
      });
    },
  };
}

/* ---------- 5 · many starts ---------- */
const SHOPS: Cell[] = [[2, 2], [7, 6], [3, 12]];
const CITY = search(10, 16, () => false, SHOPS), OWNER = CITY.all.map((s, i) => { let j = i; while (CITY.all[j]!.from >= 0) j = CITY.all[j]!.from; return j; });
const FAR = Math.max(...CITY.all.map((s) => s.d)), GROW = 1.15;
function shops(k: Kit): Beat {
  const g = new THREE.Group(), f = grid(k, 10, 16, { pitch: 1.03, depth: 0.6 }), HUE = [C.teal, C.ochre, C.rust];
  g.add(f.g);
  const huts = SHOPS.map(([r, c], i) => {
    const o = new THREE.Group(), base = k.box(1.3, 1.1, 1.2, C.cream, 0.14), roof = k.mesh(k.geo('roof', () => new THREE.ConeGeometry(1.15, 0.95, 4)), HUE[i]!), door = k.box(0.36, 0.6, 0.12, C.deep, 0.05);
    base.position.y = 0.55; roof.position.y = 1.55; roof.rotation.y = Math.PI / 4; door.position.set(0, 0.32, 0.62);
    o.add(base, roof, door);
    const p = f.at(r, c);
    o.position.set(p[0], 0.62, p[2]);
    g.add(o);
    return o;
  });
  const verdict = k.plaque('O(r×c)', 'one visit each', C.sage), out = flip(k, ['?', String(CITY.get(9, 15)!.d)], 1.7), pin = k.block(1.7, 1.5, 0.5, C.cream), stem = k.box(0.16, 1.6, 0.16, C.deep, 0.06), home = new THREE.Group();
  out.g.position.z = 0.32;
  pin.g.add(out.g); pin.g.position.y = 2.2; stem.position.y = 0.8;
  home.add(pin.g, stem);
  const hp = f.at(9, 15);
  home.position.set(hp[0], 0.62, hp[2]);
  const bots = SHOPS.map(() => { const b = robot(k); g.add(b); return b; });
  g.add(verdict, home);
  const trips = [[0, 9, 1], [1, 9, 11], [2, 0, 15]].map(([i, r, c]) => ({ i: i!, pts: CITY.way(r!, c!).reverse().map((s) => { const p = f.at(s.r, s.c); return [p[0], 0.75, p[2]] as V3; }) }));
  return {
    from: 158, to: 197, g,
    focus: (t) => track(t, [[163.8, [huts[0]!.position.x, 2, huts[0]!.position.z]], [165.2, null], [176.4, [hp[0], 2.6, hp[2]]], [178.2, null]]),
    update(t) {
      const w = (t - 165.4) / GROW, late = smooth(seg(t, 189.6, 191));
      f.render((r, c) => {
        const s = CITY.get(r, c)!, a = 157.2 + (r + c) * 0.055, own = SHOPS.findIndex((_, i) => OWNER[s.i] === i), d = w - s.d, on = d > 0 ? smooth(clamp(d * 1.6)) : 0, crest = clamp(1 - Math.abs(d - 0.4) / 0.9);
        const rip = t > 179 ? 0.22 * Math.sin(s.d * 1.3 - t * 3.6) * (1 - late * 0.4) : 0;
        return { show: outBack(seg(t, a, a + 0.6)), base: (r + c) % 2 ? C.cream : '#f1dcb4', tint: [HUE[own]!, Math.max(on * (0.92 - 0.05 * s.d), crest * 0.9)], lift: Math.sin(t * 1.6 - c * 0.5 - r * 0.4) * 0.03 + crest * 0.55 + Math.max(0, rip) };
      });
      huts.forEach((o, i) => { pop(o, t, 159.6 + i * 0.4); o.scale.multiplyScalar(1 + 0.18 * hold(t, 163.8 + i * 0.4, 165.4 + i * 0.4, 0.3)); });
      pop(home, t, 173.4);
      out.show(t < 176.4 ? '?' : String(CITY.get(9, 15)!.d));
      bots.forEach((b, i) => {
        pop(b, t, 178.6 + i * 0.3);
        b.scale.multiplyScalar(0.85);
        const tr = trips[i]!, L = tr.pts.length - 1, u = ((t - 179 - i * 0.3) * 1.5) % (2 * L), p = t < 179 + i * 0.3 ? 0 : u > L ? 2 * L - u : u;
        walk(b, tr.pts, p);
      });
      verdict.visible = t > 183.6;
      verdict.position.set(-4.4, lerp(13, 0, bounce(seg(t, 183.6, 184.4))), 7.6);
      verdict.rotation.y = 0.12 + Math.sin(t * 0.8) * 0.03;
    },
  };
}

const sizeAt = (n: number, all: Seen[]) => { let q = 1; for (let i = 0; i < all.length; i++) if (i && all[all[i]!.from]!.pop <= n) q++; return q - (n + 1); };
const cellOf = (all: Seen[], n: number) => all.find((s) => s.pop === n)!;
const seenAt = (n: number, all: Seen[]) => sizeAt(n, all) + n + 1;
const program: Program[] = [
  {
    from: 0, to: 28, file: 'game.py',
    code: ['# . floor, # hedge, S you, F flag', 'room = ["S...#.......",', '        ".##.#.####..",', '        ".#....#.....",', '        ".#.####.##..",', '        "...#....#...",', '        ".###.##.#.#.",', '        ".....#....#.",', '        "###......#.F"]', '', 'print(room[0][0])', 'print(room[7][11])'],
    typing: [{ from: 4.9, to: 8, a: 1, b: 9 }, { from: 9.4, to: 10.2, a: 11, b: 12 }],
    steps: [
      { at: 8.2, line: 2, watch: [['rows', '8'], ['columns', '12']] },
      { at: 10.4, line: 11, out: 'S', watch: [['you', '0, 0']] },
      { at: 12, line: 12, out: 'F', watch: [['you', '0, 0'], ['flag', '7, 11']] },
    ],
  },
  {
    from: 28, to: 66, file: 'rings.py',
    code: ['from collections import deque', 'R, C = range(5), range(7)', 'dist = {(2, 3): 0}', 'queue = deque([(2, 3)])', 'while queue:', '    r, c = queue.popleft()', '    d = dist[r, c]', '    for a, b in [(r-1, c), (r+1, c),', '                (r, c-1), (r, c+1)]:', '        if (a, b) in dist: continue', '        if a in R and b in C:', '            dist[a, b] = d + 1', '            queue.append((a, b))', 'print(max(dist.values()), "steps")'],
    typing: [{ from: 28.2, to: 33.2, a: 1, b: 14 }],
    steps: [
      { at: 33.4, line: 3, watch: [['dist[2, 3]', '0']] },
      { at: 35.2, line: 4, watch: [['in queue', '1'], ['seen', '1']] },
      { at: 37, line: 6, watch: [['r, c', '2, 3'], ['dist', '0'], ['in queue', '0']] },
      ...[0, 1, 2, 3].map((i): Step => { const s = FLOOR.all[i + 1]!; return { at: FOUND[i + 1]!, line: 12, watch: [['a, b', `${s.r}, ${s.c}`], ['dist', '1'], ['in queue', String(i + 1)]] }; }),
      { at: 43, line: 6, watch: [['r, c', '1, 3'], ['dist', '1'], ['in queue', '3']] },
      { at: 44.2, line: 12, watch: [['a, b', '0, 3'], ['dist', '2'], ['in queue', '4']] },
      { at: 45.3, line: 10, watch: [['a, b', '2, 3'], ['seen?', 'yes']] },
      { at: 46.4, line: 12, watch: [['a, b', '1, 2'], ['dist', '2'], ['in queue', '5']] },
      { at: 47.5, line: 12, watch: [['a, b', '1, 4'], ['dist', '2'], ['in queue', '6']] },
      ...[2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32].map((n): Step => { const s = cellOf(FLOOR.all, n); return { at: POP(n), line: 6, watch: [['r, c', `${s.r}, ${s.c}`], ['dist', String(s.d)], ['in queue', String(sizeAt(n - 1, FLOOR.all) - 1)]] }; }),
      { at: 61, line: 14, out: '5 steps', watch: [['farthest', '5'], ['in queue', '0']] },
    ],
  },
  {
    from: 66, to: 78, file: 'maze.py',
    code: ['maze = ["S.#....",', '        "..#.##.",', '        "....#..",', '        ".##...#",', '        "...#..E"]', '', 'def near(r, c):', '    four = [(r-1, c), (r+1, c),', '            (r, c-1), (r, c+1)]', '    return [(a, b) for a, b in four', '            if a in R and b in C', '            and maze[a][b] != "#"]'],
    typing: [{ from: 66.2, to: 69.6, a: 1, b: 5 }, { from: 71, to: 74.4, a: 7, b: 12 }],
    steps: [
      { at: 69.8, line: 1, watch: [['start', '0, 0'], ['exit', '4, 6']] },
      { at: 74.6, line: 0, in: 'near(0, 0)', out: '[(1, 0), (0, 1)]', watch: [['free squares', '2']] },
    ],
  },
  {
    from: 78, to: 120, file: 'path.py',
    code: ['came = {(0, 0): None}', 'queue = deque(came)', 'while queue:', '    r, c = queue.popleft()', '    if maze[r][c] == "E": break', '    for n in near(r, c):', '        if n not in came:', '            came[n] = (r, c)', '            queue.append(n)', '', 'path, at = [], (4, 6)', 'while at:', '    path.append(at)', '    at = came[at]'],
    typing: [{ from: 78.2, to: 83, a: 1, b: 9 }, { from: 99, to: 101.4, a: 11, b: 14 }],
    steps: [
      { at: 83.2, line: 1, watch: [['came', '1'], ['queue', '1']] },
      ...Array.from({ length: 12 }, (_, i): Step => { const n = i * 2 + 1, s = cellOf(HUNT.all, n) ?? cellOf(HUNT.all, HUNT.pops - 1); return { at: SERVE(n), line: 8, watch: [['r, c', `${s.r}, ${s.c}`], ['came', String(seenAt(n, HUNT.all))]] }; }).filter((s) => s.at < 97),
      { at: 97.3, line: 5, watch: [['r, c', '4, 6'], ['maze[r][c]', 'E']] },
      ...WAY.map((s, i): Step => ({ at: BACK[i]!, line: 14, watch: [['at', `${s.r}, ${s.c}`], ['came[at]', i < WAY.length - 1 ? `${WAY[i + 1]!.r}, ${WAY[i + 1]!.c}` : 'None'], ['path', String(i + 1)]] })),
      { at: 111.8, line: 0, in: 'len(path) - 1', out: '10', watch: [['squares', '11'], ['steps', '10']] },
    ],
  },
  {
    from: 120, to: 158, file: 'race.py',
    code: ['R = C = range(8)', 'maze = ["." * 8] * 8  # open floor', 'def steps(take):', '    came = {(0, 0): None}', '    todo = deque(came)', '    while todo:', '        at = take(todo)', '        for s in near(*at):', '            if s not in came:', '                came[s] = at', '                todo.append(s)', '    at, n = came[7, 7], 0', '    while at: at, n = came[at], n+1', '    return n'],
    typing: [{ from: 120.2, to: 126, a: 1, b: 14 }],
    // same function, told to take the oldest or the newest square
    steps: [
      ...RUNS.flatMap((r, n): Step[] => [
        ...[0, 1, 2, 3, 4, 5].map((i): Step => ({ at: r.a + i * 1.1, line: i % 2 ? 10 : 7, watch: [['take', n ? 'newest' : 'oldest'], ['visited', String(Math.min(64, Math.round(((i * 1.1) / (r.b - r.a)) * 64) + 1))]] })),
        { at: r.b + 0.4, line: 0, in: `steps(deque.${n ? 'pop' : 'popleft'})`, out: String(r.steps), watch: [['take', n ? 'newest' : 'oldest'], ['visited', '64'], ['steps', String(r.steps)]] },
      ]),
    ],
  },
  {
    from: 158, to: 197, file: 'shops.py',
    code: ['R, C = range(10), range(16)', 'shops = [(2, 2), (7, 6), (3, 12)]', 'dist = {s: 0 for s in shops}', 'queue = deque(shops)', 'while queue:', '    r, c = queue.popleft()', '    d = dist[r, c]', '    for a, b in [(r-1, c), (r+1, c),', '                (r, c-1), (r, c+1)]:', '        if (a, b) in dist: continue', '        if a in R and b in C:', '            dist[a, b] = d + 1', '            queue.append((a, b))', 'print(dist[9, 15], "to a shop")'],
    typing: [{ from: 158.2, to: 163.4, a: 1, b: 14 }],
    steps: [
      { at: 163.8, line: 3, watch: [['shops', '3'], ['dist', '0']] },
      ...Array.from({ length: FAR }, (_, i): Step => ({ at: 165.2 + (i + 1) * GROW, line: i % 2 ? 6 : 12, watch: [['dist', String(i + 1)], ['seen', String(CITY.all.filter((s) => s.d <= i + 1).length)]] })),
      { at: 176.4, line: 14, out: `${CITY.get(9, 15)!.d} to a shop`, watch: [['seen', '160'], ['dist[9, 15]', String(CITY.get(9, 15)!.d)]] },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 27.6, 'Click, and off it goes'],
    [28.4, 65.6, 'Search in rings'],
    [66.4, 98.8, 'Through the maze'],
    [99, 119.6, 'Follow the arrows home'],
    [120.4, 157.6, 'Oldest or newest?'],
    [158.4, 196.4, 'The nearest shop'],
  ],
  captions: [
    [4.8, 9.2, 'A garden in a game: hedges, and a [r:little robot].'],
    [9.4, 13, 'You click on the flag, far away.'],
    [13.2, 17.4, 'A [t:wave] races through the garden...'],
    [17.6, 22.4, '...and there it is: the [o:shortest way].'],
    [22.6, 27.6, 'How can it be sure that none is shorter?'],
    [28.4, 33.2, 'Let us watch it slowly, on an empty floor.'],
    [33.4, 36.6, 'The start is 0 steps away. It joins a [p:queue].'],
    [36.8, 42.6, 'Take it out. Its 4 neighbours are [o:1 step] away.'],
    [42.8, 48.2, 'Take the oldest. New neighbours: [s:2 steps].'],
    [48.4, 54.6, 'New ones join [p:at the back], old ones go first.'],
    [54.8, 60.6, 'So all the 2s come before any 3.'],
    [60.8, 65.6, 'Rings! That is [t:breadth-first] search, or BFS.'],
    [66.4, 70.6, 'Now a maze, with walls between S and the flag.'],
    [70.8, 74.4, 'Walls are simply [r:not neighbours].'],
    [74.6, 78, 'From the start, only two squares are free.'],
    [78.2, 84.2, 'This time each square notes [p:who found it].'],
    [84.4, 90.8, 'A small arrow points back to that square.'],
    [91, 96.8, 'The wave tries every corridor [t:at once].'],
    [97, 101, 'It touches the exit. Stop!'],
    [101.4, 106.8, 'Now just follow the arrows [o:backwards].'],
    [107, 111.4, 'Each one leads one ring closer to the start.'],
    [111.6, 119.6, '[s:10 steps], and no way can be shorter.'],
    [120.4, 126.2, 'Remember DFS? The code is nearly the same.'],
    [126.4, 133.4, 'Take the [t:oldest] square: the wave rolls evenly.'],
    [133.6, 137, 'The way to the corner: [s:14 steps].'],
    [137.2, 144.2, 'Take the [p:newest]: it runs off and winds around.'],
    [144.4, 147.8, 'It arrives too, after [r:28 steps].'],
    [148, 152.8, 'Both visited all 64 squares.'],
    [153, 157.6, 'But only BFS promises the [s:shortest] way.'],
    [158.4, 163.4, 'A city with [r:three shops]. Which one is nearest?'],
    [163.6, 168.4, 'Put all three into the queue at the start!'],
    [168.6, 173.4, 'Three waves grow, and stop [p:where they meet].'],
    [173.6, 178.2, 'Now every corner knows its distance.'],
    [178.4, 183.2, 'So [t:deliveries] start from the closest shop.'],
    [183.4, 188.4, 'One visit for each square: [s:O(rows × columns)].'],
    [188.6, 192.2, 'But most of the world is not a tidy grid.'],
    [192.4, 196.4, 'Next: how to [p:store any graph] at all.'],
  ],
  shots: [
    [0, 0, 0, 0.8, 0.6, -26, 32, 34, 1.12],
    [4.4, 0, 0, 0.7, 0.6, -16, 34, 34, 1.12],
    [13, 0, 0, 0.7, 0.6, 2, 38, 34, 1.12],
    [20, 0, 0.3, 0.7, 0.6, 14, 34, 33, 1.12],
    [27, 0, 0, 0.7, 0.6, 4, 36, 34, 1.12],
    [31, 1, 0, 0.7, -0.6, 14, 34, 34, 1.2],
    [42, 1, 0, 0.7, -0.6, -4, 32, 33, 1.2],
    [54, 1, 0, 0.7, -0.6, -14, 35, 34, 1.2],
    [65, 1, 0, 0.5, 0, 6, 38, 34, 1.2],
    [68.6, 2, 0, 1.2, 0.2, 18, 36, 34, 1.12],
    [82, 2, 0, 1.1, 0.2, 2, 39, 34, 1.12],
    [96, 2, 0.2, 1.1, 0.2, -12, 38, 34, 1.12],
    [108, 2, 0, 1.1, 0.2, 4, 40, 34, 1.12],
    [119, 2, 0, 1.2, 0.2, 14, 36, 34, 1.12],
    [123, 3, 0, 1.4, 0.2, 10, 34, 38, 1.12],
    [138, 3, 0, 1.4, 0.2, -6, 36, 38, 1.12],
    [148, 3, 0, 1.4, 0.2, 4, 32, 38, 1.12],
    [157, 3, 0, 1.4, 0.2, 12, 34, 38, 1.12],
    [161, 4, 0, 1, 0.6, 20, 34, 36, 1.12],
    [174, 4, 0, 1, 0.6, -4, 38, 36, 1.12],
    [186, 4, 0, 1.2, 1, -14, 34, 37, 1.12],
    [197, 4, 0, 1.2, 1, 6, 32, 37, 1.12],
  ],
  build: (ctx) => playBeats(ctx, [game, rings, maze, race, shops]),
};
