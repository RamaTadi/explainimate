import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { bounce, C, clamp, hold, lerp, outBack, seg, smooth, stepAt } from '../../ease';
import { col, pop, type Kit, type V3 } from '../../kit';
import { flip, grid, pointer } from '../../pieces';
import type { Program, SegmentScene, Step } from '../../segment';

const WET = '#2f8f88';

/* ---------- 1 · the paint bucket ---------- */
const ART = ['...........', '.....#.....', '....#.#....', '...#...#...', '..#.....#..', '..#.....#..', '..#######..', '...........'];
/** Rings of the flood around a start square: distance of every square it can reach. */
function reach(map: string[], r0: number, c0: number) {
  const d = new Map<string, number>([[`${r0},${c0}`, 0]]), q: [number, number][] = [[r0, c0]];
  for (const [r, c] of q) for (const [a, b] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]] as const) {
    if (map[a]?.[b] === '.' && !d.has(`${a},${b}`)) { d.set(`${a},${b}`, d.get(`${r},${c}`)! + 1); q.push([a, b]); }
  }
  return d;
}
function bucket(k: Kit): Beat {
  const g = new THREE.Group(), R = ART.length, W = ART[0]!.length;
  const wall = grid(k, R, W, { pitch: 1.16, standing: true, depth: 0.8 });
  const inside = reach(ART, 4, 5), sky = reach(ART, 0, 0), home = wall.at(4, 5);
  const pail = new THREE.Group(), can = k.lathe('pail', [[0, 0], [0.95, 0.02], [1.05, 0.2], [1.3, 1.9], [1.42, 2], [1.2, 1.95], [1, 0.4]], C.plum);
  const paint = k.mesh(k.geo('paint', () => new THREE.CylinderGeometry(1.18, 1.18, 0.1, 28)), WET);
  const grip = k.mesh(k.geo('grip', () => new THREE.TorusGeometry(1.3, 0.09, 8, 28, Math.PI)), C.ink, false);
  paint.position.y = 1.75; grip.position.y = 1.9;
  pail.add(can, paint, grip);
  const drops = k.mob(k.geo('drop', () => new THREE.SphereGeometry(0.26, 14, 10)), 14);
  const tap = k.tag('tap!', 1.6, C.rust);
  tap.position.set(home[0] + 2.4, home[1] + 1.6, 3);
  g.add(wall.g, pail, drops.m, tap);
  const K = new THREE.Color();
  return {
    from: 0, to: 28, g,
    focus: (t) => track(t, [[8, wall.at(1, 5)], [9.8, wall.at(0, 0)], [11.2, null], [13, [home[0], home[1], 1.2]], [15, null]]),
    update(t) {
      const flood = t < 14.6 ? -1 : (t - 14.6) * 1.15, out = t < 21.4 ? -1 : (t - 21.4) * 3.6;
      wall.render((r, c) => {
        const a = 0.4 + (c * 0.08 + (R - r) * 0.1), ink = ART[r]![c] === '#', i = inside.get(`${r},${c}`), s = sky.get(`${r},${c}`);
        const w = i !== undefined && flood >= 0 ? smooth(clamp(flood - i * 0.9)) : 0, y = s !== undefined && out >= 0 ? smooth(clamp((out - s) * 0.8)) : 0;
        const count = hold(t, 9.8, 12.4, 0.4) * clamp(1 - Math.abs((t - 9.8) * 12 - (r * W + c) * 0.33) / 3);
        const wave = Math.sin(t * 1.7 - c * 0.5 + r * 0.4) * 0.05;
        return {
          show: outBack(seg(t, a, a + 0.6)), base: ink ? '#4a2f2a' : (r + c) % 2 ? C.cream : '#f4dfb8',
          tint: y > 0 ? [C.ochre, y] : w > 0 ? [WET, w] : [C.plum, count * 0.7],
          lift: wave + (ink ? 0.4 : 0) + count * 0.5 + 0.7 * Math.sin(Math.PI * w) + 0.5 * Math.sin(Math.PI * y),
        };
      });
      const come = smooth(seg(t, 1.6, 2.8)), pour = hold(t, 13.4, 17.6, 0.8), go = smooth(seg(t, 17.8, 19.2)), sway = Math.sin(t * 1.3);
      pail.visible = come > 0;
      pail.position.set(lerp(lerp(12, 6.4, come), 3.1, pour) + go * 1.2, 1.2 + pour * 3.6 + sway * 0.1, 3.6);
      pail.rotation.z = pour * 1.25 + sway * 0.04;
      paint.material.color.copy(col(WET)).lerp(col(C.ochre), smooth(seg(t, 19.6, 20.4)));
      for (let i = 0; i < 14; i++) {
        const p = (t * 1.6 + i / 14 * 2) % 1, on = pour > 0.9 && t < 17 ? 1 : 0;
        drops.put(i, lerp(1.5, home[0], p) + Math.sin(i * 7) * 0.18, lerp(6, home[1], p * p), lerp(3.4, 1, p), on * (0.6 + 0.4 * Math.sin(i * 3)), undefined, K.copy(col(WET)));
      }
      drops.flush();
      pop(tap, t, 13, 14.6);
    },
  };
}

/* ---------- 2 · fill, call by call ---------- */
const MAP = ['..#.', '.##.', '...#'];
interface Call { r: number; c: number; line: number; from: number; what: 'paint' | 'edge' | 'ink' | 'done'; depth: number; at: number; back: number }
/** Runs fill(0, 0) once and writes down every call: which line made it, how it ended, how deep it was. */
const CALLS: Call[] = (() => {
  const m = MAP.map((s) => [...s]), out: Call[] = [];
  const visit = (r: number, c: number, from: number, depth: number) => {
    const at = 46.6 + (out.length < 7 ? out.length * 2.3 : 16.1 + (out.length - 7) * 1.5);
    const e: Call = { r, c, from, depth, at, back: 0, line: 9, what: 'paint' };
    out.push(e);
    if (r < 0 || r > 2) { e.line = 6; e.what = 'edge'; } else if (c < 0 || c > 3) { e.line = 7; e.what = 'edge'; } else if (m[r]![c] !== '.') { e.line = 8; e.what = m[r]![c] === '#' ? 'ink' : 'done'; } else {
      m[r]![c] = 'o';
      [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(([a, b], i) => visit(a!, b!, 10 + i, depth + 1));
    }
    const last = out[out.length - 1]!, n = out.length;
    e.back = n < 7 ? last.at + 2.2 : last.at + 1.45;
  };
  visit(0, 0, 0, 1);
  return out;
})();
const HALF = (i: number) => (i < 7 ? 1.1 : 0.7);
const ENDS = CALLS[CALLS.length - 1]!.at + 1.5;
function fill(k: Kit): Beat {
  const g = new THREE.Group(), GX = -3;
  const PIT = 2.35, at = (r: number, c: number): V3 => [GX + (c - 1.5) * PIT, 0.5, (r - 1) * PIT + 0.6];
  const tiles = MAP.flatMap((row, r) => [...row].map((ch, c) => { const m = k.box(2.12, 0.9, 2.12, ch === '#' ? '#4a2f2a' : C.cream, 0.24); g.add(m); return { r, c, ink: ch === '#', m, hit: CALLS.find((x) => x.what === 'paint' && x.r === r && x.c === c) }; }));
  const label = (s: string, p: V3) => { const o = new THREE.Group(), m = k.text(s, 1.3, '#7f3f72'); m.rotation.x = -1.0; o.add(m); o.position.set(...p); g.add(o); return o; };
  const rows = [0, 1, 2].map((r) => label(String(r), [GX - 5.6, 0.35, at(r, 0)[2]])), cols = [0, 1, 2, 3].map((c) => label(String(c), [at(0, c)[0], 0.35, at(2, 0)[2] + 2]));
  const ghost = k.box(2.12, 0.9, 2.12, C.rust, 0.24);
  const no = ['off the grid', 'ink: stop', 'already done'].map((s) => { const o = k.tag(s, 1.3, C.rust); g.add(o); return o; });
  const me = pointer(k, 'fill', WET), one = k.tag('row 1, column 2', 1.4, C.plum);
  one.position.set(at(1, 2)[0], 3.3, at(1, 2)[2]);
  // four arrows for the idea of neighbours
  const arrows = ([['up', 0, -1], ['down', 0, 1], ['left', -1, 0], ['right', 1, 0]] as const).map(([s, x, z]) => {
    const o = new THREE.Group(), cone = k.mesh(k.geo('dir', () => new THREE.ConeGeometry(0.55, 1.2, 16)), C.teal), tag = k.tag(s, 1.15, C.teal);
    cone.rotation.set(z * (Math.PI / 2), 0, -x * (Math.PI / 2));
    tag.position.set(x * 1.7, 0.35, z * 1.5);
    o.add(cone, tag);
    g.add(o);
    return { o, x, z };
  });
  // the pile of waiting calls
  const SX = 6.6, tray = k.box(4.4, 0.7, 3, C.deep, 0.24), pile = k.tag('call stack', 1.35, C.plum);
  tray.position.set(SX, 0.35, 0.4);
  pile.position.set(SX, 0.2, 3.2);
  const COLS = [C.rust, C.ochre, C.sage, C.plum, C.teal];
  const plates = CALLS.map((c) => { const paint = c.what === 'paint', hue = paint ? COLS[(c.depth - 1) % 5]! : C.stone, b = k.block(3.7, 1.12, 2, hue, `fill ${c.r}, ${c.c}`, 1.15, [C.ochre, C.sage, C.stone].includes(hue as never) ? C.ink : C.cream); g.add(b.g); return b; });
  g.add(ghost, me.g, one, tray, pile);
  const cell = (r: number, c: number): V3 => { const p = at(r, c); return [p[0], 1.1, p[2]]; };
  return {
    from: 28, to: 100, g,
    focus: (t) => {
      const i = stepAt(t, CALLS.map((c) => c.at));
      if (i >= 0 && t < ENDS) return cell(CALLS[i]!.r, CALLS[i]!.c);
      return track(t, [[30.4, cell(0, 0)], [32.4, null], [33.2, cell(1, 2)], [35, null], [92, cell(0, 1)], [94, null]]);
    },
    update(t) {
      const i = stepAt(t, CALLS.map((c) => c.at)), cur = i >= 0 && t < ENDS ? CALLS[i]! : null;
      const fate = cur ? seg(t, cur.at + HALF(i), cur.at + HALF(i) + 0.4) : 0;
      const ask = hold(t, 37.4, 45.8, 0.5);
      tiles.forEach((x, n) => {
        const p = at(x.r, x.c), a = 27.4 + n * 0.11, s = outBack(seg(t, a, a + 0.6));
        const wet = x.hit ? smooth(seg(t, x.hit.at + HALF(CALLS.indexOf(x.hit)), x.hit.at + HALF(CALLS.indexOf(x.hit)) + 0.5)) : 0;
        const poked = cur && cur.what !== 'paint' && cur.r === x.r && cur.c === x.c ? Math.sin(Math.PI * fate) : 0;
        const pick = x.r === 1 && x.c === 2 ? hold(t, 33.2, 36, 0.4) : 0, line = (x.r === 1 || x.c === 2) && !pick ? hold(t, 33.2, 36, 0.4) * 0.35 : 0;
        const near = Math.abs(x.r - 1) + Math.abs(x.c - 0) === 1 ? ask : 0, mid = x.r === 1 && x.c === 0 ? ask : 0;
        const dry = !x.hit && !x.ink ? hold(t, 94.4, 99.4) : 0;
        x.m.visible = s > 0.01;
        x.m.scale.setScalar(Math.max(0.001, s));
        x.m.position.set(p[0] + poked * Math.sin(t * 40) * 0.09, p[1] + (x.ink ? 0.35 : 0) + 0.7 * Math.sin(Math.PI * wet) + pick * 0.7 + near * 0.25 + Math.sin(t * 1.6 - x.c * 0.7 - x.r) * 0.04 + dry * 0.25 * Math.abs(Math.sin(t * 3)), p[2]);
        x.m.material.color.copy(col(x.ink ? '#4a2f2a' : C.cream)).lerp(col(WET), wet).lerp(col(C.plum), Math.max(pick, line)).lerp(col(C.ochre), Math.max(near * 0.6, dry * 0.8)).lerp(col(C.teal), mid * 0.7).lerp(col(C.rust), poked * 0.8);
      });
      rows.forEach((o, n) => { pop(o, t, 29 + n * 0.12); o.scale.multiplyScalar(1 + 0.5 * (n === 1 ? hold(t, 33.2, 36, 0.4) : 0)); });
      cols.forEach((o, n) => { pop(o, t, 29.4 + n * 0.12); o.scale.multiplyScalar(1 + 0.5 * (n === 2 ? hold(t, 33.2, 36, 0.4) : 0)); });
      pop(one, t, 33.4, 36);
      const c0 = at(1, 0);
      arrows.forEach((a, n) => {
        pop(a.o, t, 38 + n * 0.5, 45.8, 0.5);
        const push = 0.25 * Math.max(0, Math.sin(t * 3 - n * 1.5));
        a.o.position.set(c0[0] + a.x * (1.25 + push), 1.9, c0[2] + a.z * (1.25 + push));
      });
      // the finger: at the square being asked
      const show = cur ? 1 : 0, prev = i > 0 ? CALLS[i - 1]! : CALLS[0]!, walk = cur ? smooth(seg(t, cur.at, cur.at + 0.45)) : 1, to = cur ?? CALLS[0]!;
      const p = at(prev.r, prev.c), q = at(to.r, to.c);
      me.g.visible = show > 0;
      me.g.scale.setScalar(Math.max(0.001, i === 0 ? outBack(seg(t, CALLS[0]!.at, CALLS[0]!.at + 0.5)) : 1));
      me.to(lerp(p[0], q[0], walk), 1.6 + Math.sin(walk * Math.PI) * 0.6 + Math.sin(t * 4) * 0.08, lerp(p[2], q[2], walk));
      const off = cur?.what === 'edge' ? Math.sin(Math.PI * seg(t, cur.at + 0.35, cur.at + HALF(i) * 2)) : 0;
      ghost.visible = off > 0.02;
      if (cur) ghost.position.set(...at(cur.r, cur.c));
      ghost.scale.setScalar(Math.max(0.001, Math.min(1, off * 1.6) * 0.86));
      no.forEach((o, n) => {
        const mine = cur && ['edge', 'ink', 'done'][n] === cur.what && i < 12 ? cur : null;
        pop(o, t, mine ? mine.at + HALF(i) : Infinity, mine ? mine.at + HALF(i) * 2 + 0.05 : Infinity, 0.25);
        if (mine) { const s = at(mine.r, mine.c); o.position.set(s[0] + 0.4, 4.9, s[2]); }
      });
      const tr = outBack(seg(t, 45, 46));
      tray.visible = tr > 0.01;
      tray.scale.setScalar(Math.max(0.001, tr));
      pop(pile, t, 45.6, 99.4);
      plates.forEach((b, n) => {
        const c = CALLS[n]!, inn = smooth(seg(t, c.at, c.at + 0.45)), out = smooth(seg(t, c.back - 0.35, c.back));
        b.g.visible = inn > 0 && out < 1;
        b.g.position.set(SX + out * 5, 1.28 + (c.depth - 1) * 1.17 + (1 - inn) * 3, 0.4 + (1 - inn) * 2);
        b.g.rotation.z = -out * 0.5;
        b.g.scale.setScalar(Math.max(0.001, Math.min(inn * 1.4, 1) * (1 - out * 0.7)));
      });
    },
  };
}

/* ---------- 3 · counting islands ---------- */
const SEA = ['##...', '#..#.', '...##', '#....', '##..#'];
const ISLES = (() => {
  const land = new Set(SEA.flatMap((s, r) => [...s].flatMap((ch, c) => (ch === '#' ? [`${r},${c}`] : []))));
  const all: { start: [number, number]; at: number; cells: { r: number; c: number; at: number }[]; end: number }[] = [];
  const starts = [117.6, 124.8, 132, 139.2];
  while (land.size) {
    const [r, c] = [...land].sort()[0]!.split(',').map(Number) as [number, number], at = starts[all.length]!, cells: { r: number; c: number; at: number }[] = [];
    const sink = (a: number, b: number) => { if (!land.delete(`${a},${b}`)) return; cells.push({ r: a, c: b, at: at + 1.5 + cells.length * 1.3 }); sink(a - 1, b); sink(a + 1, b); sink(a, b - 1); sink(a, b + 1); };
    sink(r, c);
    all.push({ start: [r, c], at, cells, end: at + 1.5 + cells.length * 1.3 });
  }
  return all;
})();
function islands(k: Kit): Beat {
  const g = new THREE.Group(), R = 5, W = 5, PIT = 2.15, HUE = [C.rust, C.plum, C.ochre, C.sage];
  const f = grid(k, R, W, { pitch: PIT, depth: 1 });
  const rim = k.box(PIT * W + 1.1, 0.5, PIT * R + 1.1, C.deep, 0.22);
  rim.position.y = 0.15;
  const root = new THREE.Group();
  root.position.x = -2.3;
  root.add(f.g, rim);
  const flat = ISLES.flatMap((s, i) => s.cells.map((c) => ({ ...c, i })));
  const trees = flat.map((c) => {
    const o = new THREE.Group(), trunk = k.mesh(k.geo('stem', () => new THREE.CylinderGeometry(0.13, 0.18, 0.9, 8)), C.deep), top = k.mesh(k.geo('crown', () => new THREE.ConeGeometry(0.62, 1.4, 9)), '#6f9a55');
    trunk.position.y = 0.45; top.position.y = 1.4;
    o.add(trunk, top);
    root.add(o);
    return { o, c };
  });
  const flags = ISLES.map((s, i) => { const b = k.block(1.5, 1.5, 0.5, HUE[i]!, String(i + 1), 1.4, i > 1 ? C.ink : C.cream), pole = k.box(0.2, 2.2, 0.2, C.deep, 0.07), o = new THREE.Group(); b.g.position.y = 2.6; pole.position.y = 1.1; o.add(pole, b.g); const p = f.at(...s.start); o.position.set(p[0], 0.6, p[2]); root.add(o); return o; });
  const finger = pointer(k, 'land?', C.rust);
  root.add(finger.g);
  const board = k.block(5, 2.4, 1.1, C.teal), num = flip(k, ['count 0', 'count 1', 'count 2', 'count 3', 'count 4'], 1.8, C.cream);
  num.g.position.z = 0.6;
  board.g.add(num.g);
  // the same trick on a microscope picture
  const lens = new THREE.Group(), rimL = k.mesh(k.geo('lens', () => new THREE.TorusGeometry(2.5, 0.28, 12, 44)), C.ink, false), glass = k.mesh(k.geo('glass', () => new THREE.CylinderGeometry(2.45, 2.45, 0.2, 40)), '#f6ddd0'), stick = k.box(0.6, 2.6, 0.6, C.deep, 0.2);
  glass.rotation.x = Math.PI / 2; stick.position.set(0, -3.7, 0);
  const blobs = [[-1, 0.9, 0.62], [0.9, 1.1, 0.5], [0.1, -0.2, 0.55], [-1.2, -0.9, 0.45], [1.1, -0.9, 0.66]].map(([x, y, r], i) => { const b = k.ball(r!, i % 2 ? C.rust : '#b8485a'); b.scale.z = 0.4; b.position.set(x!, y!, 0.2); lens.add(b); return b; });
  lens.add(rimL, glass, stick);
  g.add(root, board.g, lens);
  const w = (r: number, c: number): V3 => { const p = f.at(r, c); return [p[0] - 2.3, 1.6, p[2]]; };
  return {
    from: 100, to: 150, g,
    focus: (t) => {
      const j = stepAt(t, flat.map((c) => c.at));
      const isl = ISLES.find((s) => t >= s.at && t < s.at + 1.4);
      if (isl) return w(...isl.start);
      if (j >= 0 && t < flat[j]!.at + 1.2) return w(flat[j]!.r, flat[j]!.c);
      return track(t, [[103.4, w(0, 0)], [105, null], [108.6, w(2, 3)], [110, null], [143.6, [6.6, 5, 1]], [145.4, null]]);
    },
    update(t) {
      f.render((r, c) => {
        const a = 99.4 + (r + c) * 0.12, land = SEA[r]![c] === '#', me = flat.find((x) => x.r === r && x.c === c);
        const up = land ? outBack(seg(t, 101.6 + (r * W + c) * 0.05, 102.3 + (r * W + c) * 0.05)) : 0, gone = me ? smooth(seg(t, me.at, me.at + 0.7)) : 0;
        const scan = hold(t, 105.6, 108.6, 0.2) * clamp(1 - Math.abs((t - 105.6) * 9 - (r * W + c)) / 1.5);
        const wave = Math.sin(t * 1.9 - c * 0.9 - r * 0.6) * 0.11 * (1 - up + gone * 0.3);
        return { show: outBack(seg(t, a, a + 0.6)), base: C.teal, tint: scan > 0.05 ? [C.paper, scan * 0.7] : gone > 0 ? [HUE[me!.i]!, 0.55 + 0.45 * (1 - gone)] : [C.ochre, up * 0.55 + up * 0.25], lift: 0.2 + wave + up * (1 - gone) * 0.65 + 0.25 * Math.sin(Math.PI * gone) };
      });
      trees.forEach(({ o, c }, n) => {
        const p = f.at(c.r, c.c), up = outBack(seg(t, 102.4 + n * 0.1, 103 + n * 0.1)) * (1 - smooth(seg(t, c.at + 0.1, c.at + 0.7)));
        o.visible = up > 0.01;
        o.scale.setScalar(Math.max(0.001, up));
        o.position.set(p[0], 1.8, p[2]);
        o.rotation.z = Math.sin(t * 1.6 + n) * 0.05;
      });
      const now = Math.max(0, stepAt(t, ISLES.map((s) => s.at))), sp = ISLES[now]!, before = now ? ISLES[now - 1]!.start : ([0, -1] as [number, number]);
      const cell = stepAt(t, flat.map((c) => c.at)), target = cell >= 0 && flat[cell]!.i === now ? flat[cell]! : { r: sp.start[0], c: sp.start[1], at: sp.at };
      const pr = cell >= 0 && flat[cell]!.i === now ? (cell > 0 && flat[cell - 1]!.i === now ? flat[cell - 1]! : { r: sp.start[0], c: sp.start[1] }) : { r: before[0], c: before[1] };
      const q = smooth(seg(t, target.at, target.at + (target.at === sp.at ? 1 : 0.5))), A = f.at(pr.r, pr.c), B = f.at(target.r, target.c);
      pop(finger.g, t, 117.4, 142.6);
      finger.to(lerp(A[0], B[0], q), 4.2 + Math.sin(t * 3.4) * 0.12 + 0.6 * Math.sin(Math.PI * q), lerp(A[2], B[2], q));
      flags.forEach((o, i) => { pop(o, t, ISLES[i]!.end); o.position.y = 0.6 + 0.25 * Math.abs(Math.sin(t * 2.4 + i)) * hold(t, 142.6, 145.2, 0.4); });
      num.show(`count ${ISLES.filter((s) => t >= s.end + 0.2).length}`);
      board.g.visible = t > 116.2;
      board.g.position.set(6.8, lerp(14, 4.6, bounce(seg(t, 116.2, 117))) + Math.sin(t * 1.5) * 0.07, 0.4);
      const l = smooth(seg(t, 145, 146.2));
      lens.visible = l > 0;
      lens.position.set(lerp(16, 6.4, l), 4.9 + Math.sin(t * 1.4) * 0.12, 4.6);
      lens.rotation.z = -0.25 + Math.sin(t * 0.9) * 0.05;
      board.g.position.y += l * 12;
      blobs.forEach((b, i) => { const on = outBack(seg(t, 146.2 + i * 0.35, 146.7 + i * 0.35)); b.scale.set(0.7 + 0.35 * on, 0.7 + 0.35 * on, 0.4); });
    },
  };
}

/* ---------- 4 · a big sheet, one stack ---------- */
const BR = 12, BW = 20, SNAKE_FROM = 156.8, SNAKE_TO = 170.6;
/** Order in which the program below paints the squares, and how long its list is at each moment. */
const SNAKE = (() => {
  const order = new Map<number, number>(), size: number[] = [], st: [number, number][] = [[0, 0]];
  while (st.length) {
    const [r, c] = st.pop()!;
    if (r < 0 || r >= BR || c < 0 || c >= BW || order.has(r * BW + c)) continue;
    order.set(r * BW + c, order.size);
    st.push([r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]);
    size.push(st.length);
  }
  return { order, size };
})();
const paintedAt = (t: number) => clamp(Math.floor(((t - SNAKE_FROM) / (SNAKE_TO - SNAKE_FROM)) * BR * BW) + 1, 0, BR * BW);
const BLOB = [[2.4, 3.2, 1.9], [8.4, 2.6, 2], [4.6, 9.4, 2.4], [9.6, 13.2, 1.7], [3, 16.4, 2.2]] as const;
function sheet(k: Kit): Beat {
  const g = new THREE.Group();
  const f = grid(k, BR, BW, { pitch: 0.9, depth: 0.6 });
  const head = k.ball(0.66, C.rust);
  const verdict = k.plaque('O(r×c)', 'one visit each', C.sage);
  const four = k.tag('asked 4 times at most', 1.45, C.plum), five = k.tag('5 blobs', 1.6, C.rust);
  four.position.set(0, 5.2, -2); five.position.set(1, 4.2, -2);
  g.add(f.g, head, verdict, four, five);
  const cells = [...SNAKE.order.entries()].sort((a, b) => a[1] - b[1]).map(([i]) => i);
  const P = new THREE.Vector3(), Q = new THREE.Vector3();
  return {
    from: 150, to: 194, g,
    focus: (t) => {
      const q = f.at(0, 0);
      if (t >= SNAKE_FROM && t < SNAKE_TO) return [head.position.x, 1.4, head.position.z];
      return track(t, [[155.4, [q[0], 1, q[2]]], [156.8, null]]);
    },
    update(t) {
      const x = ((t - SNAKE_FROM) / (SNAKE_TO - SNAKE_FROM)) * cells.length, wipe = seg(t, 177.4, 179) * 24, blob = seg(t, 180, 183.4);
      f.render((r, c) => {
        const i = r * BW + c, a = 148.9 + (r + c) * 0.045, o = SNAKE.order.get(i)!, wet = smooth(clamp((x - o) / 2)), tail = x < cells.length + 14 ? clamp(1 - (x - o) / 14) * (x > o ? 1 : 0) : 0;
        const dry = clamp(wipe - c - r * 0.3), b = BLOB.findIndex(([br, bc, rad]) => Math.hypot(r - br, c - bc) < rad);
        const mark = b >= 0 && blob > 0 ? smooth(clamp(blob * 5.6 - b)) : 0, ring = Math.hypot(r - 5.5, c - 9.5), wave = Math.sin(t * 1.8 - c * 0.45 - r * 0.5) * 0.06 + hold(t, 188.6, 194, 1) * 0.42 * Math.sin(ring * 1.1 - t * 4.4);
        const swirl = o / cells.length, hue = swirl < 0.5 ? C.teal : C.plum;
        if (dry > 0.5) return { show: 1, base: b >= 0 ? '#e9c9b4' : C.cream, tint: [[C.rust, C.plum, C.teal, C.ochre, C.sage][Math.max(0, b)]!, mark], lift: wave + mark * 0.35 + 0.3 * Math.sin(Math.PI * clamp((dry - 0.5) * 2)) + mark * 0.12 * Math.sin(t * 3 + b) };
        return { show: outBack(seg(t, a, a + 0.6)), base: (r + c) % 2 ? C.cream : '#f4dfb8', tint: tail > 0 ? [C.ochre, Math.max(tail, wet * 0.9)] : [hue, wet * (0.62 + 0.38 * Math.abs(swirl * 2 - 1))], lift: wave + tail * 0.75 + 0.3 * Math.sin(Math.PI * dry) };
      });
      const n = clamp(x, 0, cells.length - 1), i0 = Math.floor(n), i1 = Math.min(cells.length - 1, i0 + 1), at = (i: number) => f.at(Math.floor(cells[i]! / BW), cells[i]! % BW);
      head.position.lerpVectors(P.set(...at(i0)), Q.set(...at(i1)), n - i0);
      head.position.y = 1.5 + 0.2 * Math.abs(Math.sin(t * 9));
      pop(head, t, 155.4, 171.6);
      pop(four, t, 173.6, 177);
      verdict.visible = t > 175.2 && t < 180.4;
      verdict.position.set(-5.4, lerp(13, 0, bounce(seg(t, 175.2, 176))) - 9 * smooth(seg(t, 179.4, 180.4)), 7.2);
      verdict.rotation.y = 0.16;
      pop(five, t, 183.2, 187.4);
    },
  };
}

const HOW: Record<number, string> = { 10: 'up', 11: 'down', 12: 'left', 13: 'right' };
const program: Program[] = [
  {
    from: 0, to: 28, file: 'art.py',
    code: ['# . is paper, # is ink', 'art = ["...........",', '       ".....#.....",', '       "....#.#....",', '       "...#...#...",', '       "..#.....#..",', '       "..#.....#..",', '       "..#######..",', '       "..........."]', '', 'print(len(art), "rows")', 'print(len(art[0]), "columns")'],
    typing: [{ from: 4.9, to: 7.8, a: 1, b: 9 }, { from: 8.8, to: 9.6, a: 11, b: 12 }],
    steps: [
      { at: 8, line: 2, watch: [['art', '88 squares']] },
      { at: 9.8, line: 11, out: '8 rows', watch: [['rows', '8']] },
      { at: 11, line: 12, out: '11 columns', watch: [['rows', '8'], ['columns', '11']] },
      { at: 13, line: 0, in: 'art[4][5]', out: "'.'", watch: [['row', '4'], ['column', '5']] },
    ],
  },
  {
    from: 28, to: 100, file: 'fill.py',
    code: ['grid = [list("..#."),', '        list(".##."),', '        list("...#")]', '', 'def fill(r, c):', '    if r < 0 or r > 2: return', '    if c < 0 or c > 3: return', '    if grid[r][c] != ".": return', '    grid[r][c] = "o"', '    fill(r-1, c)', '    fill(r+1, c)', '    fill(r, c-1)', '    fill(r, c+1)'],
    typing: [{ from: 28.2, to: 30.2, a: 1, b: 3 }, { from: 36.4, to: 42, a: 5, b: 13 }],
    steps: [
      { at: 30.4, line: 1, watch: [['rows', '3'], ['columns', '4']] },
      { at: 33.2, line: 0, in: 'grid[1][2]', out: "'#'", watch: [['row', '1'], ['column', '2']] },
      ...CALLS.flatMap((c, i): Step[] => {
        const watch: Step['watch'] = [['r', String(c.r)], ['c', String(c.c)], ['waiting', String(c.depth)]];
        const second: Step = { at: c.at + HALF(i), line: c.line, watch };
        return [i ? { at: c.at, line: c.from, watch: [['ask', HOW[c.from]!], ['waiting', String(c.depth - 1)]] } : { at: c.at, line: 0, in: 'fill(0, 0)', watch }, second];
      }),
      { at: 92, line: 0, in: '"".join(grid[0])', out: "'oo#.'", watch: [['row', '0']] },
    ],
  },
  {
    from: 100, to: 112, file: 'map.py',
    code: ['# land is #, water is .', 'sea = ["##...", "#..#.", "...##",', '       "#....", "##..#"]', '', 'land = set()', 'for r in range(5):', '    for c in range(5):', '        if sea[r][c] == "#":', '            land.add((r, c))', '', 'print(len(land), "land squares")'],
    typing: [{ from: 100.2, to: 103.2, a: 1, b: 3 }, { from: 103.2, to: 105.4, a: 5, b: 11 }],
    steps: [
      { at: 105.6, line: 8, watch: [['r', '0'], ['c', '0'], ['land', '1']] },
      { at: 106.7, line: 8, watch: [['r', '2'], ['c', '0'], ['land', '4']] },
      { at: 107.8, line: 8, watch: [['r', '4'], ['c', '0'], ['land', '8']] },
      { at: 108.8, line: 11, out: '10 land squares', watch: [['land', '10']] },
    ],
  },
  {
    from: 112, to: 150, file: 'islands.py',
    code: ['def sink(r, c):', '    if (r, c) not in land: return', '    land.remove((r, c))', '    sink(r-1, c)', '    sink(r+1, c)', '    sink(r, c-1)', '    sink(r, c+1)', '', 'count = 0', 'while land:', '    sink(*min(land))', '    count += 1', 'print(count, "islands")'],
    typing: [{ from: 112.2, to: 116, a: 1, b: 13 }],
    steps: [
      { at: 116.4, line: 9, watch: [['land', '10'], ['count', '0']] },
      ...ISLES.flatMap((s, i): Step[] => {
        const before = ISLES.slice(0, i).reduce((m, x) => m - x.cells.length, 10);
        return [
          { at: s.at, line: 11, watch: [['first land', s.start.join(', ')], ['land', String(before)], ['count', String(i)]] },
          ...s.cells.map((c, j): Step => ({ at: c.at, line: 3, watch: [['r, c', `${c.r}, ${c.c}`], ['land', String(before - j - 1)], ['count', String(i)]] })),
          { at: s.end, line: 12, watch: [['land', String(before - s.cells.length)], ['count', String(i + 1)]] },
        ];
      }),
      { at: 143.4, line: 13, out: '4 islands', watch: [['land', '0'], ['count', '4']] },
    ],
  },
  {
    from: 150, to: 194, file: 'stack.py',
    code: ['grid = [["."]*20 for _ in range(12)]', 'stack, painted = [(0, 0)], 0', 'while stack:', '    r, c = stack.pop()', '    if not 0 <= r < 12: continue', '    if not 0 <= c < 20: continue', '    if grid[r][c] != ".": continue', '    grid[r][c] = "o"', '    painted += 1', '    stack += [(r-1, c), (r+1, c),', '              (r, c-1), (r, c+1)]', '', 'print(painted, "squares")'],
    typing: [{ from: 150.2, to: 155.2, a: 1, b: 13 }],
    steps: [
      { at: 155.4, line: 2, watch: [['stack', '1'], ['painted', '0']] },
      ...Array.from({ length: 12 }, (_, i): Step => { const at = SNAKE_FROM + i * 1.15, n = paintedAt(at); return { at, line: [4, 8, 9, 10][i % 4]!, watch: [['stack', String(SNAKE.size[n - 1])], ['painted', String(n)]] }; }),
      { at: 171.2, line: 13, out: '240 squares', watch: [['stack', '0'], ['painted', '240']] },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 27.6, 'The paint bucket'],
    [28.4, 45.8, 'Ask your neighbours'],
    [46.2, 99.6, 'As deep as it goes'],
    [100.4, 149.6, 'How many islands?'],
    [150.4, 193.4, 'One visit for each square'],
  ],
  captions: [
    [4.8, 9.4, 'A drawing is just a [p:grid] of little squares.'],
    [9.6, 12.8, '8 rows, 11 columns. Paper and ink.'],
    [13, 16.4, 'Now tap inside the house...'],
    [16.6, 21.2, 'Colour runs into every corner. [t:Never outside]!'],
    [21.4, 24.4, 'Tap the sky, and only the sky turns [o:yellow].'],
    [24.6, 27.6, 'How does it know [r:where to stop]?'],
    [28.4, 32.8, 'A smaller grid: 3 rows and 4 columns.'],
    [33, 36.2, 'grid[1][2] is row 1, column 2. That is ink.'],
    [36.4, 41.2, 'Each square has 4 neighbours: a [t:graph]!'],
    [41.4, 46, 'So: paint me, then [t:ask all four] the same.'],
    [46.4, 48.7, 'Start in the corner. Paper? [t:Paint it].'],
    [48.9, 51, 'Up is off the grid: [r:turn back].'],
    [51.2, 53.3, 'Down is free: [t:go deeper].'],
    [53.5, 55.6, 'Up again? Painted already: [r:turn back].'],
    [55.8, 60.2, 'Deeper. Unfinished calls wait in a pile: the [p:stack].'],
    [60.4, 64, 'Edge? Ink? Painted? [r:Stop], and try the next.'],
    [64.2, 69.4, 'Onwards first, back only when [r:stuck].'],
    [69.6, 74.4, 'That is why it is called [p:depth-first] search.'],
    [74.6, 77.5, 'The pile is at its tallest, and we are [r:stuck].'],
    [77.7, 82, 'So the calls end, one by one, [p:back to the start].'],
    [82.2, 87.6, 'The first square still had to [t:look right].'],
    [87.8, 89.6, 'One last look...'],
    [89.8, 94, 'Done. The pile is empty.'],
    [94.2, 99.6, 'These two stay dry: [r:the ink blocks every way].'],
    [100.4, 104.8, 'A map from above: water and [o:land].'],
    [105, 111.8, 'Easy to count squares. But how many [r:islands]?'],
    [112, 117.2, 'The trick: find some land, and [r:sink] all of it.'],
    [117.4, 124.2, 'DFS removes every square that is connected.'],
    [124.4, 131.4, 'One dive, [s:one island]. Look for more land.'],
    [131.6, 138.8, 'Each dive goes on until the island is gone.'],
    [139, 143, 'The last one is a single square.'],
    [143.2, 145.6, 'No land left: [s:4 islands]!'],
    [145.8, 149.6, 'Computers count [r:blood cells] just like this.'],
    [150.4, 155.4, 'For big pictures we keep [p:our own stack].'],
    [155.6, 160.8, 'Take the newest square, paint, add neighbours.'],
    [161, 166, 'See how it [o:winds along], always onwards?'],
    [166.2, 171.2, 'No square is ever painted twice.'],
    [171.4, 174.8, '240 squares, [s:240 visits].'],
    [175, 179.4, 'Twice the squares, twice the work. That is fair!'],
    [179.6, 185.8, 'A photo app finds [r:every blob] this way.'],
    [186, 189.6, 'But the winding way is [r:not the shortest].'],
    [189.8, 193.4, 'Next: a search that spreads [t:like a wave].'],
  ],
  shots: [
    [0, 0, 0, 4.8, 0, -24, 11, 35, 1.15],
    [4.4, 0, 0.4, 4.7, 0.2, -14, 12, 35, 1.15],
    [13, 0, 0.6, 4.7, 0.2, 6, 14, 34, 1.15],
    [21, 0, 0.6, 4.7, 0.2, 18, 12, 35, 1.15],
    [27, 0, 0.4, 4.7, 0.2, 4, 12, 36, 1.15],
    [30.4, 1, -2.4, 1.2, 0.6, 18, 34, 31, 1.08],
    [40, 1, -3.4, 1.2, 0.6, -4, 36, 31, 1.08],
    [47, 1, 0.3, 2.9, 0.4, 4, 27, 35, 1.12],
    [60, 1, 0.4, 2.9, 0.4, -10, 25, 35, 1.12],
    [75, 1, 0.4, 2.9, 0.4, 12, 28, 35, 1.12],
    [90, 1, 0.3, 2.6, 0.4, -4, 30, 35, 1.12],
    [99, 1, 0, 2, 0.4, 10, 32, 35, 1.12],
    [103, 2, -0.6, 1.6, 0.2, 20, 34, 35, 1.12],
    [114, 2, -0.2, 1.8, 0.2, 4, 31, 36, 1.12],
    [126, 2, 0.4, 2, 0.2, -14, 32, 36, 1.12],
    [138, 2, 0.4, 2, 0.2, 6, 34, 36, 1.12],
    [149, 2, 0.6, 2.2, 0.4, 14, 30, 36, 1.12],
    [153, 3, 0, 1, 0, 22, 34, 36, 1.12],
    [164, 3, 0, 0.8, 0.2, -6, 40, 35, 1.12],
    [175, 3, 0, 1.4, 1, 6, 32, 37, 1.12],
    [184, 3, 0, 1.4, 1, -14, 34, 37, 1.12],
    [194, 3, 0, 1.4, 1, 4, 30, 37, 1.12],
  ],
  build: (ctx) => playBeats(ctx, [bucket, fill, islands, sheet]),
};
