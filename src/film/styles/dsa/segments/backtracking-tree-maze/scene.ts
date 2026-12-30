import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { bounce, C, clamp, hold, keys, lerp, outBack, rnd, seg, smooth, stepAt } from '../../ease';
import { col, hop, link, pop, type Kit, type V3 } from '../../kit';
import { edge, flip, grid, node, pointer } from '../../pieces';
import type { Program, SegmentScene, Step, Watch } from '../../segment';

type Cell = [r: number, c: number];
const ROOMS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'out'] as const;
type Room = (typeof ROOMS)[number];
const ROOM_AT: Record<Room, Cell> = { A: [5, 5], B: [3, 3], C: [3, 7], D: [1, 1], E: [1, 3], F: [1, 5], G: [3, 9], out: [1, 9] };
/** Corridor from the parent room to this room, both ends included. */
const WAY: Record<Room, Cell[]> = {
  A: [[6, 5], [5, 5]], B: [[5, 5], [5, 4], [5, 3], [4, 3], [3, 3]], C: [[5, 5], [5, 6], [5, 7], [4, 7], [3, 7]],
  D: [[3, 3], [3, 2], [3, 1], [2, 1], [1, 1]], E: [[3, 3], [2, 3], [1, 3]], F: [[3, 7], [3, 6], [3, 5], [2, 5], [1, 5]],
  G: [[3, 7], [3, 8], [3, 9]], out: [[3, 9], [2, 9], [1, 9], [0, 9]],
};
/** The run of escape("A"): in = path.append, back = path.pop. */
const RUN: { at: number; room: Room; back?: boolean; path: string }[] = [
  { at: 28.6, room: 'A', path: 'A' }, { at: 31, room: 'B', path: 'A B' }, { at: 34, room: 'D', path: 'A B D' },
  { at: 38.4, room: 'D', back: true, path: 'A B' }, { at: 41, room: 'E', path: 'A B E' }, { at: 44, room: 'E', back: true, path: 'A B' },
  { at: 46.4, room: 'B', back: true, path: 'A' }, { at: 49.4, room: 'C', path: 'A C' }, { at: 52.2, room: 'F', path: 'A C F' },
  { at: 55.4, room: 'F', back: true, path: 'A C' }, { at: 58.2, room: 'G', path: 'A C G' }, { at: 60.6, room: 'out', path: 'A C G out' },
];
const DEAD: Partial<Record<Room, number>> = { D: 36.2, E: 43, B: 46.4, F: 54.4 };

/* ---------- 1 · the hedge maze ---------- */
const PITCH = 1.62, wx = (c: number) => (c - 5) * PITCH, wz = (r: number) => (r - 3) * PITCH;
function maze(k: Kit): Beat {
  const g = new THREE.Group();
  const open = new Set(Object.values(WAY).flat().map(([r, c]) => r * 11 + c));
  const hedgeCells: Cell[] = [], pathCells: Cell[] = [];
  for (let r = 0; r < 7; r++) for (let c = 0; c < 11; c++) (open.has(r * 11 + c) ? pathCells : hedgeCells).push([r, c]);
  const floor = k.box(18.4, 0.5, 12, C.cream, 0.2);
  const hedge = k.mob(k.rounded(1.6, 1.5, 1.6, 0.42), hedgeCells.length), tiles = k.mob(k.rounded(1.45, 0.24, 1.45, 0.1), pathCells.length, false);
  const crumbs = k.mob(k.geo('crumb', () => new THREE.SphereGeometry(0.24, 12, 10)), 40);
  const letters = (['A', 'B', 'C', 'D', 'E', 'F', 'G'] as Room[]).map((n) => { const m = k.text(n, 1.5, C.ink), o = new THREE.Group(), [r, c] = ROOM_AT[n]; m.rotation.x = -Math.PI / 2; o.add(m); o.position.set(wx(c), 0.64, wz(r)); g.add(o); return o; });
  const runner = new THREE.Group(), body = k.ball(0.62, C.rust), hat = k.lathe('hat', [[0.62, 0], [0.55, 0.12], [0.34, 0.16], [0.3, 0.55], [0, 0.6]], C.ochre);
  hat.position.y = 0.42;
  runner.add(body, hat);
  for (const x of [-0.2, 0.2]) { const e = k.ball(0.1, C.ink); e.position.set(x, 0.12, 0.58); runner.add(e); }
  const flag = new THREE.Group(), pole = k.box(0.16, 3, 0.16, C.deep, 0.06), cloth = k.box(1.7, 0.95, 0.14, C.teal, 0.06);
  pole.position.y = 1.5; cloth.position.set(0.9, 2.5, 0);
  const word = k.text('exit', 0.85, C.cream); word.position.set(0.9, 2.5, 0.12);
  flag.add(pole, cloth, word);
  flag.position.set(wx(10) - 0.2, 1.2, wz(0));
  const stuck = k.tag('dead end', 1.4, C.rust), here = k.tag('start', 1.35, C.ochre), free = k.tag('out!', 1.5, C.sage);
  here.position.set(wx(5) + 2.6, 1.6, wz(6) + 1);
  free.position.set(wx(8) - 0.6, 3.6, wz(0));
  g.add(floor, hedge.m, tiles.m, crumbs.m, runner, flag, stuck, here, free);
  const K = new THREE.Color();
  // an aimless walk for the opening
  const stroll = [...WAY.A, ...WAY.C.slice(1), ...WAY.F.slice(1), ...WAY.F.slice(0, -1).reverse(), ...WAY.C.slice(0, -1).reverse(), [6, 5] as Cell];
  const along = (cells: Cell[], p: number): V3 => {
    const u = clamp(p) * (cells.length - 1), i = Math.min(cells.length - 2, Math.floor(u)), f = u - i, a = cells[i]!, b = cells[i + 1]!;
    return [lerp(wx(a[1]), wx(b[1]), f), 0, lerp(wz(a[0]), wz(b[0]), f)];
  };
  const span = (e: (typeof RUN)[number]) => e.at + (WAY[e.room].length > 3 ? 1.9 : 1.4);
  const go = (e: (typeof RUN)[number], t: number) => smooth(seg(t, e.at, span(e)));
  /** How far into this room's corridor the trail reaches. */
  const reach = (room: Room, t: number) => { let v = 0; for (const e of RUN) if (e.room === room && t >= e.at) v = e.back ? 1 - go(e, t) : go(e, t); return v; };
  const trail = (Object.keys(WAY) as Room[]).flatMap((room) => { const w = WAY[room], n = (w.length - 1) * 2; return Array.from({ length: n }, (_, j) => ({ room, f: j / n, p: along(w, j / n) })); });
  const owner = pathCells.map(([r, c]) => ROOMS.filter((n) => WAY[n].slice(n === 'A' ? 0 : 1).some(([a, b]) => a === r && b === c))[0] ?? 'A');
  return {
    from: 0, to: 74, g,
    focus: (t) => {
      const e = RUN[stepAt(t, RUN.map((x) => x.at))];
      if (e && t < 63) { const [r, c] = ROOM_AT[e.room]; return [wx(c), 0.8, wz(r)]; }
      const spot = (n: Room): V3 => [wx(ROOM_AT[n][1]), 0.6, wz(ROOM_AT[n][0])];
      return track(t, [[12.4, spot('A')], [14, spot('D')], [15.6, spot('out')], [17.2, spot('A')], [19, null], [66.6, spot('G')], [68.6, null]]);
    },
    update(t) {
      floor.position.y = lerp(-1, 0.24, smooth(seg(t, -1.2, 0)));
      const wave = clamp((t - 0.2) / 1.6);
      hedgeCells.forEach(([r, c], i) => {
        const p = outBack(clamp(wave * 2.2 - (c + (6 - r)) * 0.075)), y = Math.sin(t * 1.3 + c * 0.7 + r) * 0.03;
        hedge.put(i, wx(c), 0.4 + (0.72 + y) * p, wz(r), p > 0.01 ? 1 : 0, Math.max(0.01, p), K.copy(col(C.sage)).lerp(col(i % 3 ? '#6fa06a' : '#a9c07a'), 0.5 * rnd(i)));
      });
      hedge.flush();
      pathCells.forEach(([r, c], i) => {
        const o = owner[i]!, dead = DEAD[o] ?? Infinity, closed = dead < Infinity ? smooth(seg(t, dead, dead + 0.8)) : 0;
        const lit = reach(o, t) * 0.55, won = ['A', 'C', 'G', 'out'].includes(o) ? smooth(seg(t, 62.6, 63.6)) : 0;
        tiles.put(i, wx(c), 0.46, wz(r), 1, undefined, K.copy(col(C.sand)).lerp(col(C.ochre), lit).lerp(col(C.blush), closed * 0.85 * (1 - lit)).lerp(col(C.teal), won * 0.6));
      });
      tiles.flush();
      trail.forEach((c, i) => {
        const on = reach(c.room, t) > c.f + 0.02;
        crumbs.put(i, c.p[0], 0.78 + Math.sin(t * 3 - i * 0.6) * 0.06, c.p[2], on ? 1 : 0, undefined, K.copy(col(C.rust)).lerp(col(C.ochre), 0.4));
      });
      for (let i = trail.length; i < 40; i++) crumbs.put(i, 0, -5, 0, 0);
      crumbs.flush();
      letters.forEach((l, i) => pop(l, t, 5.2 + i * 0.2));
      const e = RUN[stepAt(t, RUN.map((x) => x.at))];
      let p: V3 = along(WAY.A, 0);
      if (t < 12) p = along(stroll, seg(t, 1.4, 11.6));
      else if (e) p = along(WAY[e.room], e.back ? 1 - go(e, t) : go(e, t));
      const moving = t < 11.6 ? (t > 1.4 ? 1 : 0) : e && t < span(e) ? 1 : 0;
      runner.position.set(p[0], 1.15 + Math.abs(Math.sin(t * 9)) * 0.28 * moving + Math.sin(t * 2.2) * 0.04, p[2]);
      const party = seg(t, 62.6, 72);
      runner.position.y += Math.abs(Math.sin(t * 5)) * 0.8 * (party > 0 && party < 1 ? 1 : 0);
      runner.rotation.y = Math.sin(t * 1.1) * 0.35;
      runner.scale.setScalar(Math.max(0.001, outBack(seg(t, 1, 1.5))));
      flag.scale.setScalar(Math.max(0.001, outBack(seg(t, 1.8, 2.4))));
      cloth.rotation.y = word.rotation.y = Math.sin(t * 3) * 0.12;
      const d = t < 40 ? 'D' : t < 48 ? 'E' : 'F', [dr, dc] = ROOM_AT[d as Room];
      stuck.position.set(wx(dc) + (d === 'D' ? 1 : 0), 3.1, wz(dr));
      if (t < 40) pop(stuck, t, 36.2, 39.4); else if (t < 48) pop(stuck, t, 42.6, 45.2); else pop(stuck, t, 54.2, 57);
      pop(here, t, 7.4, 11.6);
      pop(free, t, 62.4, 73.4);
    },
  };
}

/* ---------- 2 · the same maze as a tree, then pruned ---------- */
const TREE: Record<Room, [number, number]> = { A: [0, 9.2], B: [-4.6, 6.6], C: [4.2, 6.6], D: [-6.7, 4], E: [-2.5, 4], F: [2, 4], G: [6.6, 4], out: [6.6, 1.5] };
const UP: Partial<Record<Room, Room>> = { B: 'A', C: 'A', D: 'B', E: 'B', F: 'C', G: 'C', out: 'G' };
/** Quick replay: [time, room, how many seconds until it is left again]. */
const REPLAY: [number, Room][] = [[79, 'A'], [80, 'B'], [81, 'D'], [82, 'B'], [82.7, 'E'], [83.6, 'B'], [84.1, 'A'], [84.8, 'C'], [85.6, 'F'], [86.5, 'C'], [87.2, 'G'], [88, 'out']];
const PRUNED: [number, Room][] = [[96.2, 'A'], [97.6, 'B'], [99.2, 'A'], [99.9, 'C'], [101, 'F'], [102, 'C'], [102.7, 'G'], [103.7, 'out']];
function treeMaze(k: Kit): Beat {
  const g = new THREE.Group();
  const home = Object.fromEntries(ROOMS.map((n) => [n, new THREE.Vector3(TREE[n][0], TREE[n][1], 0)])) as Record<Room, THREE.Vector3>;
  const rods = ROOMS.filter((n) => UP[n]).map((n) => { const r = edge(k, C.deep, 0.2); g.add(r); return { r, n }; });
  const nodes = ROOMS.map((n) => { const o = node(k, n, C.sage, n === 'out' ? 1.2 : 1.05); g.add(o.g); return { ...o, n }; });
  const now = Object.fromEntries(ROOMS.map((n) => [n, new THREE.Vector3()])) as Record<Room, THREE.Vector3>;
  const you = pointer(k, 'you', C.rust);
  const bar = k.box(3.4, 0.55, 0.5, C.rust, 0.15), stripe = [-1, 0, 1].map((i) => { const s = k.box(0.5, 0.57, 0.52, C.cream, 0.08); s.position.x = i; return s; });
  const gate = new THREE.Group();
  gate.add(bar, ...stripe);
  const root = k.tag('root: the entrance', 1.35, C.ochre), leaf = k.tag('leaves: the ends', 1.35, C.plum), cut = k.tag('pruned!', 1.6, C.rust);
  root.position.set(-5.6, 9.6, 0); leaf.position.set(-3.4, 1.6, 1); cut.position.set(-4.8, 2.6, 1);
  const count = k.block(5, 1.9, 1, C.teal), say = flip(k, Array.from({ length: 9 }, (_, i) => (i === 1 ? '1 room' : `${i} rooms`)), 1.6, C.cream);
  say.g.position.z = 0.58; count.g.add(say.g);
  g.add(you.g, gate, root, leaf, cut, count.g);
  const first = (list: [number, Room][], n: Room) => list.find(([, r]) => r === n)?.[0] ?? Infinity;
  return {
    from: 74, to: 108, g,
    focus: (t) => {
      const list = t < 92 ? REPLAY : PRUNED, e = list[stepAt(t, list.map(([a]) => a))];
      if (!e || t > 105 || (t > 89 && t < 96)) return null;
      const p = home[e[1]];
      return [p.x, p.y, 0.9];
    },
    update(t) {
      const cutP = seg(t, 98, 99.6), list = t < 92 ? REPLAY : PRUNED, times = list.map(([a]) => a), i = stepAt(t, times);
      const inPath = (n: Room) => { const cur = i >= 0 ? list[i]![1] : null; for (let r: Room | undefined = cur ?? undefined; r; r = UP[r]) if (r === n) return true; return false; };
      nodes.forEach((o, j) => {
        const a = 73.4 + j * 0.3, p = outBack(seg(t, a, a + 0.6)), gone = o.n === 'D' || o.n === 'E';
        const v = now[o.n].copy(home[o.n]);
        v.y += Math.sin(t * 1.5 + j) * 0.06;
        // the closed branch droops and drops away
        if (gone) { const f = cutP * cutP; v.y -= f * 9; v.x += (o.n === 'D' ? -1 : 1) * f * 1.5; }
        o.g.position.copy(v);
        o.g.visible = p > 0.01 && !(gone && cutP >= 1);
        o.g.scale.setScalar(Math.max(0.001, p));
        const seen = t >= first(list, o.n), on = seen && inPath(o.n) ? 1 : 0, dead = seen && !on ? 1 : 0;
        const fade = t < 92 ? 1 - seg(t, 91, 92) : 1;
        o.mat.color.copy(col(C.sage)).lerp(col(C.ochre), on * fade * 0.95).lerp(col(C.stone), dead * fade).lerp(col(C.rust), o.n === 'B' ? smooth(seg(t, 93.6, 94.2)) * 0.9 : 0).lerp(col(C.teal), on * (o.n === 'out' || t > 88.6 ? smooth(seg(t, t < 92 ? 88.6 : 104.4, t < 92 ? 89.2 : 105)) : 0) * fade);
      });
      rods.forEach(({ r, n }, j) => { const a = 73.6 + (j + 1) * 0.3; link(r, now[UP[n]!], now[n], (n === 'D' || n === 'E') && cutP > 0.02 ? 0 : smooth(seg(t, a, a + 0.5))); });
      pop(you.g, t, list === REPLAY ? 78.4 : 95.6, list === REPLAY ? 91.4 : 107.4);
      const at = list.map(([a, n]) => [a - 0.3, home[n]] as const);
      you.to(keys(t, at.map(([a, p]) => [a, p.x] as const), 0.55), keys(t, at.map(([a, p]) => [a, p.y + 1.15] as const), 0.55) + 0.25 * Math.abs(Math.sin(t * 3)), 0.3);
      you.g.scale.multiplyScalar(0.8);
      pop(gate, t, 93.6);
      gate.position.set(home.B.x + 1.5, home.B.y + 0.95, 1.2);
      gate.rotation.z = lerp(1.1, 0.5, outBack(seg(t, 93.8, 94.4))) + 0.06 * Math.sin(t * 20) * hold(t, 97.8, 98.6, 0.2);
      pop(root, t, 75, 78.4); pop(leaf, t, 76.2, 79); pop(cut, t, 99, 104);
      pop(count.g, t, 79, 91.4);
      if (t > 92) pop(count.g, t, 96, 107.6);
      count.g.position.set(1, 1.5, 0.6);
      const seen = new Set(list.slice(0, i + 1).map(([, n]) => n));
      if (t > 92) seen.delete('B');
      say.show(seen.size === 1 ? '1 room' : `${seen.size} rooms`);
    },
  };
}

/* ---------- 3 · take it or leave it ---------- */
const ITEMS = [{ kg: 4, name: 'boots', c: C.rust }, { kg: 3, name: 'camera', c: C.teal }, { kg: 2, name: 'book', c: C.ochre }];
/** Every line that matters in pack(0, []): t take, h too heavy, p print, u undo. */
const PACK: { at: number; do: 't' | 'h' | 'p' | 'u'; i?: number; bag: number[] }[] = [
  { at: 113.6, do: 't', i: 0, bag: [4] }, { at: 115.6, do: 't', i: 1, bag: [4, 3] }, { at: 117.2, do: 'h', bag: [4, 3] }, { at: 118.8, do: 'u', i: 1, bag: [4] },
  { at: 120.6, do: 't', i: 2, bag: [4, 2] }, { at: 122, do: 'h', bag: [4, 2] }, { at: 123.2, do: 'u', i: 2, bag: [4] }, { at: 124.8, do: 'p', bag: [4] },
  { at: 126.6, do: 'u', i: 0, bag: [] }, { at: 128.2, do: 't', i: 1, bag: [3] }, { at: 129.8, do: 't', i: 2, bag: [3, 2] }, { at: 131.4, do: 'p', bag: [3, 2] },
  { at: 133, do: 'u', i: 2, bag: [3] }, { at: 134.4, do: 'p', bag: [3] }, { at: 135.8, do: 'u', i: 1, bag: [] }, { at: 137, do: 't', i: 2, bag: [2] },
  { at: 138.4, do: 'p', bag: [2] }, { at: 139.6, do: 'u', i: 2, bag: [] }, { at: 140.8, do: 'p', bag: [] },
];
const PRINTS = PACK.filter((p) => p.do === 'p');
const total = (b: number[]) => b.reduce((a, x) => a + x, 0);
function packing(k: Kit): Beat {
  const g = new THREE.Group();
  const bagX = -1.1;
  const back = k.box(6.4, 3.4, 0.5, C.plum, 0.3), front = k.box(6.4, 2, 0.5, C.plum, 0.3), base = k.box(6.4, 0.5, 3.2, C.plum, 0.2), l = k.box(0.5, 2.4, 3, C.plum, 0.2), r = k.box(0.5, 2.4, 3, C.plum, 0.2);
  back.position.set(bagX, 1.9, -1.6); front.position.set(bagX, 1.1, 1.6); base.position.set(bagX, 0.3, 0); l.position.set(bagX - 3.1, 1.3, 0); r.position.set(bagX + 3.1, 1.3, 0);
  const max = k.text('max 5 kg', 1.3, C.cream); max.position.set(bagX, 1.15, 1.92);
  const shelf = k.box(11, 0.5, 2.4, C.deep, 0.2);
  shelf.position.set(bagX, 6, -3.4);
  const pegs = [-4.8, 4.8].map((x) => { const p = k.box(0.5, 6, 0.5, C.deep, 0.15); p.position.set(bagX + x, 3, -3.6); g.add(p); return p; });
  const things = ITEMS.map((it) => { const h = 1.5 + it.kg * 0.22, b = k.block(1.35 + it.kg * 0.3, h, 1.5, it.c, `${it.kg} kg`, 1.15, it.kg === 2 ? C.ink : C.cream), n = k.tag(it.name, 1.1, it.c); g.add(b.g, n); return { ...b, h, n }; });
  const onShelf = (i: number): V3 => [bagX + (i - 1) * 3.5, 6.3 + things[i]!.h / 2, -3.4];
  const board = k.block(4.4, 2.2, 0.9, C.teal), say = flip(k, ['0 kg', '2 kg', '3 kg', '4 kg', '5 kg', '6 kg', '7 kg'], 1.9, C.cream);
  say.g.position.z = 0.54; board.g.add(say.g);
  const no = k.tag('too heavy!', 1.5, C.rust);
  no.position.set(bagX, 5.2, 2);
  const list = k.tag('what fits', 1.3, C.sage);
  list.position.set(6.6, 7.4, 0);
  const out = PRINTS.map((p, i) => { const b = k.block(4, 1.15, 1.3, C.sage, `[${p.bag.join(', ')}]`, 1.15); g.add(b.g); b.g.position.x = 6.6; return { ...b, at: p.at, i }; });
  g.add(back, front, base, l, r, max, shelf, board.g, no, list);
  return {
    from: 108, to: 148, g,
    focus: (t) => {
      const e = PACK[stepAt(t, PACK.map((p) => p.at))];
      if (!e || t > 142.4) return null;
      if (e.do === 'p') return [4.9, 1 + PRINTS.indexOf(e) * 1.2, 0.8];
      if (e.do === 'h') return [bagX, 3, 1.8];
      return e.do === 't' ? [bagX, 2.6, 1.6] : onShelf(e.i!);
    },
    update(t) {
      const n = stepAt(t, PACK.map((p) => p.at)), e = PACK[n], w = total(e?.bag ?? []);
      const shake = e?.do === 'h' ? Math.sin(t * 40) * 0.1 * hold(t, e.at, e.at + 0.7, 0.15) : 0;
      [back, front, base, l, r, max].forEach((o, i) => { const h = [1.9, 1.1, 0.3, 1.3, 1.3, 1.15][i]!; o.position.y = lerp(-4, h, smooth(seg(t, 106.8, 108))); o.position.x = bagX + [0, 0, 0, -3.1, 3.1, 0][i]! + shake; });
      shelf.position.y = lerp(-1, 6, smooth(seg(t, 107, 108.4)));
      pegs.forEach((p) => { p.position.y = shelf.position.y - 3; });
      const slots = [-1.75, 0.35, 1.9];
      things.forEach((o, i) => {
        const mv = PACK.filter((p) => p.i === i), at = 108.6 + i * 0.35, a = onShelf(i), b: V3 = [bagX + slots[i]!, 1.75 + o.h / 2, 0];
        let p = 0, u = 0;
        for (const m of mv) if (t >= m.at) { u = seg(t, m.at, m.at + 0.85); p = m.do === 't' ? smooth(u) : 1 - smooth(u); }
        o.g.visible = t > at;
        hop(o.g, a, b, p, u > 0 && u < 1 ? 1.4 : 0);
        o.g.position.z += Math.sin(Math.PI * p) * 2.6;
        o.g.position.x += shake * (p > 0.5 ? 1 : 0);
        o.g.position.y += lerp(8, 0, bounce(seg(t, at, at + 0.7))) + (p > 0.98 ? 0.05 * Math.sin(t * 2 + i) : 0.05 * Math.sin(t * 1.6 + i));
        o.g.rotation.z = Math.sin(Math.PI * p) * 0.3;
        o.n.position.set(a[0], 5.2, -1.9);
        pop(o.n, t, at + 0.8, 113.4);
      });
      say.show(`${w} kg`);
      board.g.position.set(bagX - 5.3, 4.2 + Math.sin(t * 1.7) * 0.06, 1.2);
      pop(board.g, t, 112);
      board.mat.color.copy(col(C.teal)).lerp(col(C.rust), w > 5 ? 1 : 0);
      no.visible = false;
      PACK.forEach((p) => { if (p.do === 'h' && t >= p.at && t < p.at + 1.5) pop(no, t, p.at, p.at + 1.5, 0.35); });
      out.forEach((o) => { const p = seg(t, o.at, o.at + 0.7); o.g.visible = p > 0; o.g.position.set(6.6, 0.62 + o.i * 1.2 + 0.03 * Math.sin(t * 2 + o.i), lerp(9, 0, smooth(p))); });
      pop(list, t, 124.4, 147.4);
    },
  };
}

/* ---------- 4 · doubling, and a sudoku ---------- */
const FINAL = ['1234', '3412', '2143', '4321'].map((s) => [...s]);
const GIVEN = new Set(['0,0', '0,3', '1,1', '2,2', '3,0', '3,3', '1,3']);
/** Pencil moves: [time, row, column, digit]; an empty digit wipes the cell. */
const PENCIL: [number, number, number, string][] = [[168.2, 0, 1, '3'], [170.7, 0, 1, ''], [171.8, 0, 1, '2'], [172.5, 0, 2, '3'], [173.2, 1, 0, '3'], [173.9, 1, 2, '1'], [174.6, 2, 0, '2'], [175.3, 2, 1, '3'], [176.5, 2, 1, ''], [177.1, 2, 1, '1'], [177.7, 2, 3, '3'], [178.3, 3, 1, '3'], [178.9, 3, 2, '2']];
function doubling(k: Kit): Beat {
  const g = new THREE.Group(), fan = new THREE.Group();
  const cubes = k.mob(k.rounded(1, 1, 1, 0.2), 63);
  const K = new THREE.Color();
  const plaque = k.plaque('O(2^n)', 'every choice doubles', C.rust);
  const sign = flip(k, ['1', '2', '4', '8', '16', '32'].map((s) => `${s} ways`), 1.7, C.cream), board = k.block(5.4, 2, 1, C.plum);
  sign.g.position.z = 0.58; board.g.add(sign.g);
  fan.add(cubes.m, board.g);
  const wallG = new THREE.Group(), frame = k.box(9.4, 9.4, 0.7, C.deep, 0.3), wall = grid(k, 4, 4, { pitch: 2.15, standing: true, depth: 0.8 });
  frame.position.set(0, 4.5, -0.5);
  wallG.add(frame, wall.g);
  const cells = FINAL.flatMap((row, r) => row.map((d, c) => { const f = flip(k, ['1', '2', '3', '4'], 1.9, GIVEN.has(`${r},${c}`) ? C.ink : '#7f3f72'), p = wall.at(r, c); f.g.position.set(...p); wallG.add(f.g); return { f, d, r, c, p }; }));
  const bad = k.tag('nothing fits: undo', 1.4, C.rust);
  bad.position.set(0, 0.2, 3);
  g.add(fan, plaque, wallG, bad);
  return {
    from: 148, to: 186, g,
    focus: (t) => track(t, [[151.4, [0, 9, 0]], [153, null], [154.4, [2, 3.4, 0]], [156, null]]),
    update(t) {
      const away = smooth(seg(t, 164, 165.2));
      fan.visible = plaque.visible = away < 1;
      fan.position.y = -13 * away;
      let n = 0;
      const lv = stepAt(t, [148.2, 149, 150, 151.2, 152.6, 154.4]);
      for (let d = 0; d < 6; d++) for (let j = 0; j < 2 ** d; j++, n++) {
        const a = [148.2, 149, 150, 151.2, 152.6, 154.4][d]! + j * 0.02, p = outBack(seg(t, a, a + 0.5)), w = 18 / 2 ** d;
        const s = [1.25, 1.2, 1.1, 0.95, 0.78, 0.5][d]!;
        // half of the picture hangs under one pruned branch
        const cut = d > 0 && j < 2 ** (d - 1) ? seg(t, 160.4, 161.6) : 0;
        cubes.put(n, (j - (2 ** d - 1) / 2) * w, 9.2 - d * 1.55 - cut * cut * 12 + Math.sin(t * 1.8 + j * 0.5 + d) * 0.05, 0, p * s * (1 - cut), undefined, K.copy(col([C.rust, C.ochre, C.teal, C.plum, C.sage, C.blush][d]!)).lerp(col(C.stone), smooth(seg(t, 159.8, 160.4)) * (d > 0 && j < 2 ** (d - 1) ? 1 : 0)));
      }
      cubes.flush();
      sign.show(`${2 ** Math.max(0, lv)} ways`);
      pop(board.g, t, 148.6, 163.6);
      board.g.position.set(6.2, 9.4, -0.8);
      plaque.position.set(-5.4, lerp(-6, 0, bounce(seg(t, 156.6, 157.4))) - 13 * away, 5);
      plaque.visible = t > 156.6 && away < 1;
      wallG.visible = t > 164.4;
      wallG.position.set(0, lerp(-11, 0.5, smooth(seg(t, 164.4, 165.8))), 0);
      wallG.rotation.y = Math.sin(t * 0.5) * 0.05;
      const clash = hold(t, 169.1, 170.7, 0.25), clash2 = hold(t, 175.8, 176.5, 0.15);
      const state = (r: number, c: number) => { if (GIVEN.has(`${r},${c}`)) return { d: FINAL[r]![c]!, a: 0 }; let s = { d: '', a: 0 }; for (const [a, y, x, d] of PENCIL) if (t >= a && y === r && x === c) s = { d, a }; return s; };
      const liftOf = (r: number, c: number) => {
        const s = state(r, c), push = s.d && s.a ? Math.sin(Math.PI * seg(t, s.a, s.a + 0.45)) : 0;
        return push * 0.6 + 0.7 * Math.max(0, Math.sin(Math.PI * seg(t, 179.6 + (r + c) * 0.12, 180.3 + (r + c) * 0.12))) + Math.sin(t * 1.5 + r + c) * 0.03;
      };
      const done = t >= 179.6;
      wall.render((r, c) => {
        const s = state(r, c), given = GIVEN.has(`${r},${c}`);
        return { show: 1, base: given ? C.ochre : C.cream, tint: clash > 0 && r === 0 && c === 2 ? [C.rust, clash * 0.9] : clash2 > 0 && r === 2 && c === 3 ? [C.rust, clash2 * 0.9] : [C.sage, done ? 0.55 * seg(t, 179.6 + (r + c) * 0.12, 180 + (r + c) * 0.12) : s.d && !given ? 0.35 : 0], lift: liftOf(r, c) };
      });
      cells.forEach((c) => { c.f.show(state(c.r, c.c).d); c.f.g.position.z = c.p[2] + 0.1 + liftOf(c.r, c.c); });
      pop(bad, t, 169.2, 171.2);
    },
  };
}

const way = (path: string): Watch => [['path', path || 'empty']];
const packWatch = (b: number[]): Watch => [['bag', `[${b.join(', ')}]`], ['kilos', String(total(b))]];
const program: Program[] = [
  {
    from: 0, to: 22, file: 'maze.py',
    code: ['# each room and its doors', 'doors = {', '    "A": ["B", "C"],', '    "B": ["D", "E"],', '    "C": ["F", "G"],', '    "D": [], "E": [], "F": [],', '    "G": ["out"], "out": [],', '}', 'print(len(doors), "rooms")'],
    typing: [{ from: 6.6, to: 11.6, a: 1, b: 9 }],
    steps: [
      { at: 12.4, line: 3, watch: [['room', 'A'], ['doors', '2']] },
      { at: 14, line: 6, watch: [['room', 'D'], ['doors', '0']] },
      { at: 15.6, line: 7, watch: [['room', 'G'], ['doors', 'out']] },
      { at: 17.2, line: 9, out: '8 rooms', watch: [['rooms', '8']] },
    ],
  },
  {
    from: 22, to: 74, file: 'escape.py',
    code: ['def escape(room, path):', '    path.append(room)', '    if room == "out":', '        return True', '    for door in doors[room]:', '        if escape(door, path):', '            return True', '    path.pop()', '    return False', '', 'path = []', 'print(escape("A", path))', 'print(path)'],
    typing: [{ from: 22.2, to: 26.8, a: 1, b: 13 }],
    steps: ([
      { at: 27.4, line: 11, watch: way('') },
      ...RUN.map((e): Step => ({ at: e.at, line: e.back ? 8 : 2, watch: way(e.path) })),
      { at: 36.2, line: 5, watch: way('A B D') }, { at: 62.6, line: 4, watch: way('A C G out') },
      { at: 64.4, line: 12, out: 'True', watch: way('A C G out') },
      { at: 66.6, line: 13, out: "['A', 'C', 'G', 'out']", watch: way('A C G out') },
    ] as Step[]).sort((a, b) => a.at - b.at),
  },
  {
    from: 74, to: 89.2, file: 'tree.py',
    code: ['# walk the rooms like a tree', 'def show(room, depth):', '    print("--" * depth + room)', '    for door in doors[room]:', '        show(door, depth + 1)', '', 'show("A", 0)'],
    typing: [{ from: 74.2, to: 77.4, a: 1, b: 7 }],
    steps: [
      { at: 77.8, line: 7, watch: [['room', 'A'], ['depth', '0']] },
      ...ROOMS.map((n): [number, Room, number] => [REPLAY.find(([, r]) => r === n)![0], n, n === 'A' ? 0 : n === 'B' || n === 'C' ? 1 : n === 'out' ? 3 : 2]).sort((a, b) => a[0] - b[0])
        .map(([at, n, d]): Step => ({ at, line: 3, out: '--'.repeat(d) + n, watch: [['room', n], ['depth', String(d)]] })),
    ],
  },
  {
    from: 89.2, to: 108, file: 'prune.py',
    code: ['closed = {"B"}', '', 'def escape(room, path):', '    if room in closed:', '        return False', '    path.append(room)', '    if room == "out":', '        return True', '    for door in doors[room]:', '        if escape(door, path):', '            return True', '    path.pop()', '    return False'],
    typing: [{ from: 89.4, to: 93.2, a: 1, b: 13 }],
    steps: [
      { at: 93.6, line: 1, watch: [['closed', 'B']] },
      { at: 95, line: 0, in: 'path = []', watch: [['path', 'empty']] },
      { at: 96, line: 0, in: 'escape("A", path)', watch: [['path', 'A']] },
      { at: 97.6, line: 5, watch: [['room', 'B'], ['path', 'A']] },
      { at: 99.9, line: 6, watch: [['room', 'C'], ['path', 'A C']] },
      { at: 101, line: 6, watch: [['room', 'F'], ['path', 'A C F']] },
      { at: 102, line: 12, watch: [['room', 'F'], ['path', 'A C']] },
      { at: 102.7, line: 6, watch: [['room', 'G'], ['path', 'A C G']] },
      { at: 103.7, line: 8, out: 'True', watch: [['room', 'out'], ['path', 'A C G out']] },
    ],
  },
  {
    from: 108, to: 148, file: 'pack.py',
    code: ['kg = [4, 3, 2]', 'def pack(i, bag):', '    if sum(bag) > 5:', '        return', '    if i == 3:', '        print(bag)', '        return', '    bag.append(kg[i])', '    pack(i + 1, bag)', '    bag.pop()', '    pack(i + 1, bag)', '', 'pack(0, [])'],
    typing: [{ from: 108.2, to: 111.8, a: 1, b: 13 }],
    steps: [
      { at: 112.2, line: 13, watch: packWatch([]) },
      ...PACK.map((p): Step => ({ at: p.at, line: { t: 8, h: 4, p: 6, u: 10 }[p.do], ...(p.do === 'p' ? { out: `[${p.bag.join(', ')}]` } : {}), watch: packWatch(p.bag) })),
    ],
  },
  {
    from: 148, to: 164, file: 'doubling.py',
    code: ['# each yes/no choice doubles it', 'for n in [3, 10, 20]:', '    print(n, "items:", 2 ** n)'],
    typing: [{ from: 148.4, to: 150.8, a: 1, b: 3 }],
    steps: [
      { at: 151.4, line: 3, out: '3 items: 8', watch: [['n', '3'], ['ways', '8']] },
      { at: 153, line: 3, out: '10 items: 1024', watch: [['n', '10'], ['ways', '1024']] },
      { at: 154.8, line: 3, out: '20 items: 1048576', watch: [['n', '20'], ['ways', '1048576']] },
    ],
  },
  {
    from: 164, to: 186, file: 'sudoku.py',
    code: ['# fits() checks row, column, box', 'def solve(empty):', '    if not empty:', '        return True', '    r, c = empty[0]', '    for d in "4321":', '        if fits(r, c, d):', '            grid[r][c] = d', '            if solve(empty[1:]):', '                return True', '            grid[r][c] = ""', '    return False'],
    typing: [{ from: 164.2, to: 167.2, a: 1, b: 12 }],
    steps: ([
      { at: 167.4, line: 0, in: 'solve(empty)', watch: [['empty', '9']] },
      ...PENCIL.map(([at, r, c, d], i): Step => ({ at, line: d ? 8 : 11, watch: [['r, c', `${r}, ${c}`], ['d', d || PENCIL[i - 1]![3]], ['empty', String(9 - PENCIL.slice(0, i + 1).reduce((n, p) => n + (p[3] ? 1 : -1), 0))]] })),
      { at: 169.4, line: 12, watch: [['r, c', '0, 2'], ['empty', '8']] },
      { at: 179.6, line: 4, out: 'True', watch: [['empty', '0']] },
    ] as Step[]).sort((a, b) => a.at - b.at),
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 21.6, 'Lost in a hedge maze'],
    [22.4, 73.6, 'Try, get stuck, step back'],
    [74.4, 89, 'The maze is a tree'],
    [89.4, 107.6, 'Pruning: skip a branch'],
    [108.4, 147.6, 'Take it or leave it?'],
    [148.4, 164, 'Choices explode'],
    [164.4, 185.4, 'Solving with an eraser'],
  ],
  captions: [
    [4.8, 8.4, 'No map. You only see the [o:next junction].'],
    [8.6, 12.2, 'How would you get out? And how would a [t:robot]?'],
    [12.4, 15.4, 'A program needs only a list: [o:room and doors].'],
    [15.6, 21.6, 'D, E and F have no doors: [r:dead ends].'],
    [22.4, 26.8, 'The plan: step in, try each door, [p:step back].'],
    [27.4, 30.8, 'Every step goes into our [o:path], like crumbs.'],
    [31, 35.8, 'A has two doors. Try the first: B. Then D.'],
    [36.2, 38.2, 'No doors here. [r:Stuck!]'],
    [38.4, 42.4, 'So pop: [p:pick up the crumbs], back to B.'],
    [42.6, 46.2, 'B has one more door, E. [r:Stuck again].'],
    [46.4, 49.2, 'B has nothing left. Back to [o:A].'],
    [49.4, 54, 'A still has a door we never tried: C.'],
    [54.2, 58, 'F is a dead end too. Back to C...'],
    [58.2, 62.2, '...and on through [t:G]...'],
    [62.4, 66.4, '...[s:out!] And look at the crumbs.'],
    [66.6, 73.6, 'Only the [s:good way] is left. We undid the rest.'],
    [74.4, 78.6, 'Pull the maze up by its entrance: [o:a tree]!'],
    [78.8, 84.4, 'Go down one branch, then [p:climb back up].'],
    [84.6, 89, 'This took us through [o:all 8 rooms].'],
    [89.4, 93.4, 'But what if a sign says: [r:B is closed]?'],
    [93.6, 97.4, 'Check that [t:before] you step in.'],
    [97.6, 102.2, 'Then all rooms behind B [r:drop away] too.'],
    [102.4, 107.6, 'That is [s:pruning]: 5 rooms instead of 8.'],
    [108.4, 113.4, 'No maze now, but a bag that holds [o:5 kilos].'],
    [113.6, 117, 'Two doors per item: [t:take it], or leave it.'],
    [117.2, 120.4, '7 kilos is [r:too heavy]. Take the last one out.'],
    [120.6, 124.6, '6 is too much as well. [p:Undo] again.'],
    [124.8, 128, 'Boots alone fit. [s:Write that down].'],
    [128.2, 132.8, 'No boots? Camera and book: [s:exactly 5].'],
    [133, 140.6, 'Keep going: take, look, [p:undo], skip.'],
    [140.8, 147.6, 'Even the empty bag counts. [s:Five ways] fit.'],
    [148.4, 152.8, 'Each new item [r:doubles] the choices.'],
    [153, 156.4, '20 items? Over a [r:million] ways to pack.'],
    [156.6, 160, 'We call that [r:O(2^n)]. It grows very fast.'],
    [160.2, 164, 'So cut early: one prune can remove [s:half].'],
    [164.4, 168.9, 'Sudoku apps do this too: [p:pencil in] a guess...'],
    [169.1, 172.6, '...hit a wall, and [r:rub it out] again.'],
    [172.8, 179.2, 'Choose, explore, undo. Until it all fits.'],
    [179.6, 185.4, 'Next: who goes first? Meet the [o:heap].'],
  ],
  shots: [
    [0, 0, 0, 0.8, 0, -24, 34, 38, 1.08],
    [5, 0, 0, 0.8, 0, -12, 38, 37, 1.08],
    [14, 0, 0, 0.8, 0, 12, 42, 37, 1.08],
    [24, 0, 0, 0.8, 0, 2, 40, 37, 1.08],
    [34, 0, -1.6, 0.8, -0.4, -12, 40, 33, 1.12],
    [47, 0, -0.6, 0.8, 0, -4, 43, 35, 1.1],
    [56, 0, 1.2, 0.8, -0.4, 12, 40, 34, 1.12],
    [64, 0, 0, 0.8, 0, 8, 46, 37, 1.08],
    [73, 0, 0, 0.8, 0, -8, 40, 38, 1.08],
    [76, 1, 0, 5.9, 0, -14, 10, 37, 1.17],
    [88, 1, 0, 5.9, 0, 8, 13, 37, 1.17],
    [98, 1, -0.4, 5.9, 0, -8, 12, 36, 1.17],
    [107, 1, 0, 5.9, 0, 10, 11, 37, 1.17],
    [110, 2, 0.4, 4.6, 0, -14, 14, 37, 1.1],
    [122, 2, 0.4, 4.6, 0, 6, 17, 36, 1.1],
    [135, 2, 0.8, 4.6, 0, -8, 15, 36, 1.1],
    [147, 2, 0.8, 4.4, 0, 8, 18, 37, 1.1],
    [150, 3, 0, 5.4, 0, -12, 10, 38, 1.15],
    [163, 3, 0, 5, 0.4, 10, 14, 38, 1.15],
    [167, 3, 0, 4.9, 0, -14, 10, 35, 1.17],
    [176, 3, 0, 4.9, 0, 8, 12, 35, 1.17],
    [186, 3, 0, 4.9, 0, 16, 10, 37, 1.17],
  ],
  build: (ctx) => playBeats(ctx, [maze, treeMaze, packing, doubling]),
};
