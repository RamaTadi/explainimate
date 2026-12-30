import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { bounce, C, hold, lerp, outBack, outCubic, seg, smooth, stepAt } from '../../ease';
import { col, link, pop, type Kit, type V3 } from '../../kit';
import { edge, flip, pointer } from '../../pieces';
import type { Program, SegmentScene, Step, Watch } from '../../segment';
import { clayTree, type Spot } from './tree';

const pulse = (t: number, a: number, d = 0.7) => Math.sin(Math.PI * seg(t, a, a + d));

/* ---------- 1 · folders ---------- */
const FOLDERS: { s: string; at: V3; up?: number; c: string; ink?: boolean }[] = [
  { s: 'home', at: [0, 7.3, 0], c: C.rust },
  { s: 'photos', at: [-4.6, 4.4, 0], up: 0, c: C.teal },
  { s: 'work', at: [4.6, 4.4, 0], up: 0, c: C.plum },
  { s: 'trips', at: [-6.9, 1.5, 0], up: 1, c: C.ochre, ink: true },
  { s: 'pets', at: [-2.3, 1.5, 0], up: 1, c: C.blush, ink: true },
  { s: 'plans', at: [4.6, 1.5, 0], up: 2, c: C.sage, ink: true },
];
const TURN = 20.6;
function folders(k: Kit): Beat {
  const g = new THREE.Group();
  const items = FOLDERS.map((f) => {
    const o = new THREE.Group(), back = k.box(3.7, 2, 0.5, f.c, 0.2), tab = k.box(1.4, 0.6, 0.5, f.c, 0.16), front = k.box(3.7, 1.75, 0.4, f.c, 0.2), hinge = new THREE.Group();
    const name = k.text(f.s, 1.5, f.ink ? C.ink : C.cream, 3.3), sheet = k.box(2.9, 1.7, 0.12, C.paper, 0.05);
    tab.position.set(-1, 1.1, 0);
    sheet.position.set(0.1, 0.35, 0.3);
    front.position.set(0, 0.875, 0);
    name.position.set(0, 0.85, 0.26);
    hinge.position.set(0, -1, 0.52);
    hinge.add(front, name);
    o.add(back, tab, sheet, hinge);
    g.add(o);
    const rod = f.up === undefined ? null : edge(k, C.deep, 0.13);
    if (rod) g.add(rod);
    return { ...f, o, hinge, sheet, rod };
  });
  const hand = k.ball(0.55, '#ffd77a', 0.6);
  g.add(hand);
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  const OPEN: [number, number][] = [[0, 10.6], [1, 13.6]];
  return {
    from: 0, to: 26, g,
    focus: (t) => track(t, [[8.4, [-4.6, 4.4, 0.8]], [9.4, [0, 7.3, 0.8]], [10.6, null], [10.9, [0, 7.3, 0.8]], [12.4, null], [13.9, [-4.6, 4.4, 0.8]], [15.6, null]]),
    update(t) {
      const flipOver = smooth(seg(t, TURN, TURN + 1)) * (1 - smooth(seg(t, 23.6, 24.6)));
      items.forEach((f, i) => {
        const at = 0.4 + i * 0.4, p = outBack(seg(t, at, at + 0.7));
        const open = OPEN.reduce((m, [n, x]) => Math.max(m, n === i ? smooth(seg(t, x, x + 0.6)) * (1 - smooth(seg(t, 19.4, 20))) : 0), 0);
        const lit = pulse(t, i === 3 ? 16.6 : i === 1 ? 13.6 : i === 0 ? 10.6 : -9, 1);
        f.o.visible = p > 0.01;
        f.o.scale.setScalar(Math.max(0.001, p) * (1 + lit * 0.1));
        f.o.position.set(f.at[0], lerp(f.at[1], 8.8 - f.at[1], flipOver) + Math.sin(t * 1.5 + i) * 0.07, f.at[2]);
        f.hinge.rotation.x = open * 0.75;
        f.sheet.position.y = 0.05 + open * 0.75;
      });
      items.forEach((f, i) => {
        if (!f.rod) return;
        const up = items[f.up!]!;
        link(f.rod, a.copy(up.o.position).setZ(-0.3), b.copy(f.o.position).setZ(-0.3), outCubic(seg(t, 0.4 + i * 0.4, 1 + i * 0.4)));
      });
      const path = [0, 1, 3].map((i) => items[i]!.at);
      const n = t < 13.2 ? 0 : t < 16.2 ? 1 : 2, p = smooth(seg(t, n === 1 ? 13.2 : 16.2, n === 1 ? 13.9 : 16.9)), to = path[n]!, from = path[Math.max(0, n - 1)]!;
      hand.visible = t > 10 && t < 20;
      hand.position.set(lerp(from[0], to[0], n ? p : 1) + 1.5, lerp(from[1], to[1], n ? p : 1) + 1.3 + Math.abs(Math.sin(t * 3)) * 0.35, 1.3);
      hand.scale.setScalar(Math.max(0.001, outBack(seg(t, 10, 10.5)) * (1 - seg(t, 19.6, 20))));
    },
  };
}

/* ---------- the little family used from here on ---------- */
const AT: Record<string, V3> = { A: [0, 7.5, 0], B: [-4.2, 4.7, 0], C: [4.2, 4.7, 0], D: [-6.3, 1.9, 0], E: [-2.1, 1.9, 0], G: [2.1, 1.9, 0], F: [6.3, 1.9, 0] };
const UP: Record<string, string> = { B: 'A', C: 'A', D: 'B', E: 'B', G: 'C', F: 'C' };
const HUE: Record<string, string> = { A: C.rust, B: C.teal, C: C.teal, D: C.plum, E: C.plum, F: C.plum, G: C.plum };
const spots = (ids: string): Spot[] => [...ids].map((id) => ({ id, at: AT[id]!, up: UP[id], color: HUE[id]! }));

/* ---------- 2 · one node, two arms ---------- */
const BORN: [string, number][] = [['A', 32.4], ['B', 40.6], ['C', 43], ['D', 45.4], ['E', 47.8]];
function build(k: Kit): Beat {
  const g = new THREE.Group();
  const boxes = BORN.map(([s, at]) => {
    const b = k.block(3, 1.5, 1.6, HUE[s]!, s, 1.5, C.cream), arms = [-1, 1].map((d) => { const m = k.ball(0.42, C.blush); m.position.set(d * 0.95, -0.85, 0.1); b.g.add(m); return m; });
    const rod = UP[s] ? edge(k, C.cream, 0.14) : null;
    if (rod) g.add(rod);
    g.add(b.g);
    return { ...b, s, at, arms, rod };
  });
  const by = Object.fromEntries(boxes.map((b) => [b.s, b]));
  const none = ['left: None', 'right: None'].map((s, i) => { const o = k.tag(s, 1.3, C.rust); o.position.set(i ? 3.6 : -3.6, 4.4, 0); g.add(o); return o; });
  const ball = k.ball(0.55, '#ffd77a', 0.6);
  g.add(ball);
  // the class is only a pattern: a blank node that gets its parts while the code is typed
  const blank = k.block(4.4, 2.2, 1.8, C.stone, '?', 2.2), hooks = [-1, 1].map((d) => { const m = k.ball(0.6, C.blush); m.position.set(d * 1.4, -1.25, 0.1); blank.g.add(m); return m; });
  const names = ([['value', 0, 8.3, C.rust, 27.4], ['left', -3.6, 4.2, C.teal, 28.3], ['right', 3.6, 4.2, C.plum, 29.2]] as const).map(([w, x, y, c, at]) => { const o = k.tag(w, 1.5, c); o.position.set(x, y, 1); g.add(o); return { o, at }; });
  g.add(blank.g);
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  const side = (s: string) => (AT[s]![0] < AT[UP[s]!]![0] ? -1 : 1);
  return {
    from: 26, to: 62, g,
    focus: (t) => track(t, [[32.4, [0, 7.6, 0.9]], [33.8, [0, 7.5, 0.9]], [35, [-0.95, 6.6, 0.6]], [36.2, [0.95, 6.6, 0.6]], [37.6, null], ...BORN.slice(1).map(([s, at]): [number, V3] => [at, [AT[s]![0], AT[s]![1] + 0.2, 0.9]]), [49.6, null], [52, [-4.2, 4.7, 0.9]], [54, null], [55.6, [-6.3, 1.9, 0.9]], [57.4, null]]),
    update(t) {
      boxes.forEach((o, i) => {
        const [x, y] = AT[o.s]!, p = seg(t, o.at, o.at + 0.8);
        o.g.visible = p > 0;
        o.g.position.set(x, y + Math.sin(t * 1.5 + i) * 0.06, (1 - outCubic(p)) * 12);
        o.g.rotation.y = (1 - outCubic(p)) * 1.2;
        const lit = o.s === 'B' ? hold(t, 52, 54.4) + hold(t, 55.9, 56.9, 0.3) : o.s === 'D' ? hold(t, 56.6, 60) : o.s === 'A' ? pulse(t, 33.8) + pulse(t, 51.4) : 0;
        o.mat.color.copy(col(HUE[o.s]!)).lerp(col(C.ochre), Math.min(1, lit));
        o.arms.forEach((m, d) => {
          const kid = boxes.find((q) => UP[q.s] === o.s && (side(q.s) < 0 ? 0 : 1) === d);
          const used = kid ? smooth(seg(t, kid.at + 0.5, kid.at + 1)) : 0, wave = i === 0 ? hold(t, d ? 36.2 : 35, 39.8) : 0;
          m.material.color.copy(col(C.blush)).lerp(col(C.sage), used);
          m.scale.setScalar(1 + wave * 0.25 + 0.2 * Math.sin(Math.PI * used));
          m.position.x = (d ? 1 : -1) * (0.95 + wave * 0.12 * Math.sin(t * 5));
        });
      });
      boxes.forEach((o) => {
        if (!o.rod) return;
        const up = by[UP[o.s]!]!, d = side(o.s);
        a.copy(up.g.position); a.x += d * 0.95; a.y -= 0.85;
        b.copy(o.g.position); b.y += 0.6;
        link(o.rod, a, b, outCubic(seg(t, o.at + 0.45, o.at + 1.1)));
      });
      pop(blank.g, t, 26.7, 32);
      blank.g.position.set(0, 5.9 + Math.sin(t * 1.6) * 0.1, 0);
      blank.g.rotation.y = Math.sin(t * 0.9) * 0.18;
      hooks.forEach((m, i) => m.scale.setScalar(Math.max(0.001, outBack(seg(t, 28 + i * 0.9, 28.5 + i * 0.9)))));
      names.forEach((o) => pop(o.o, t, o.at, 31.8));
      none.forEach((o, i) => pop(o, t, i ? 36.4 : 35.2, 40.2));
      // the value lookup walks along the arms
      const legs: [number, V3, V3][] = [[51.4, AT.A!, AT.B!], [55, AT.A!, AT.B!], [56, AT.B!, AT.D!]];
      const n = stepAt(t, legs.map((l) => l[0]));
      ball.visible = n >= 0 && t < 60;
      if (n >= 0) {
        const [at, p0, p1] = legs[n]!, p = smooth(seg(t, at, at + 0.8));
        ball.position.set(lerp(p0[0], p1[0], p), lerp(p0[1], p1[1], p) + 1.5 + Math.abs(Math.sin(t * 3)) * 0.25, 0.8);
      }
    },
  };
}

/* ---------- 3 · root, leaf, depth, height ---------- */
const HEIGHTS: [string, number, number][] = [['D', 1, 90.4], ['E', 1, 92.4], ['B', 2, 94.6], ['C', 1, 96.8], ['A', 3, 99]];
function words(k: Kit): Beat {
  const g = new THREE.Group();
  const tree = clayTree(k, spots('ABCDE'), { r: 1.12, rod: 0.17 });
  g.add(tree.g);
  const planks = [0, 1, 2].map((d) => {
    const y = 7.5 - d * 2.8, p = k.box(17.4, 0.3, 1.8, [C.blush, C.ochre, C.sage][d]!, 0.12), tag = k.tag(`depth ${d}`, 1.35, [C.rust, C.ochre, C.sage][d]!);
    p.position.set(0, y - 1.35, -1.6);
    tag.position.set(d === 2 ? 5.4 : 8, y - 0.3, 0);
    g.add(p, tag);
    return { p, tag };
  });
  const root = k.tag('root', 1.5, C.rust), leaf = ['D', 'E', 'C'].map((s) => { const o = k.tag('leaf', 1.4, C.sage), [x, y] = AT[s]!; o.position.set(x, y - 1.7, 1.2); return o; });
  root.position.set(-3.1, 7.6, 1);
  const parent = k.tag('parent', 1.4, C.teal), child = k.tag('children', 1.4, C.plum);
  parent.position.set(-7.4, 5, 1);
  child.position.set(-4.2, 0.7, 1.4);
  g.add(root, ...leaf, parent, child);
  const badges = HEIGHTS.map(([s, h]) => { const b = k.block(1.15, 1.15, 0.7, C.ochre, String(h), 1.15); b.g.position.set(AT[s]![0] + 1.5, AT[s]![1] + 0.75, 1); g.add(b.g); return b.g; });
  const lit = (t: number, id: string) => {
    const leafy = id === 'D' || id === 'E' || id === 'C';
    if (t < 83) return id === 'A' ? [C.ochre, hold(t, 63, 67)] as const : leafy ? [C.sage, hold(t, 71.6, 76.6)] as const : id === 'B' ? [C.ochre, hold(t, 67.4, 71.4)] as const : null;
    const h = HEIGHTS.find((e) => e[0] === id)!;
    return [C.sage, smooth(seg(t, h[2], h[2] + 0.5))] as const;
  };
  const DOWN: Record<string, number> = { A: 86.6, B: 87.6, D: 88.6, E: 91.6, C: 95.9 };
  return {
    from: 62, to: 104, g,
    focus: (t) => track(t, [[64, [0, 7.5, 1]], [65.6, null], [72.6, [-6.3, 1.9, 1]], [74.4, null], [86.6, [0, 7.5, 1]], [87.6, [-4.2, 4.7, 1]], [88.6, [-6.3, 1.9, 1]], ...HEIGHTS.map(([s, , at]): [number, V3] => [at, [AT[s]![0] + 1, AT[s]![1] + 0.6, 1.2]]), [101, null]]),
    update(t) {
      const show = (id: string) => outBack(seg(t, 61 + 'ABCDE'.indexOf(id) * 0.2, 61.6 + 'ABCDE'.indexOf(id) * 0.2));
      tree.render(t, {
        show: (id) => show(id) * (1 + 0.16 * pulse(t, DOWN[id]!, 0.9)), tint: (id) => lit(t, id),
        rodTint: (id) => [C.ochre, Math.max(id === 'D' || id === 'E' ? hold(t, 67.4, 71.4) : 0, hold(t, DOWN[id]! - 0.3, HEIGHTS.find((h) => h[0] === id)![2] + 0.6, 0.3))],
      });
      planks.forEach((o, d) => {
        const a = 76.8 + d * 0.5, p = outCubic(seg(t, a, a + 0.6)) * (1 - smooth(seg(t, 102.6, 103.4)));
        o.p.visible = p > 0.01;
        o.p.scale.x = Math.max(0.001, p);
        pop(o.tag, t, a + 0.3, 86);
      });
      pop(root, t, 63.4, 67);
      pop(parent, t, 67.6, 71.2);
      pop(child, t, 68.6, 71.2);
      leaf.forEach((o, i) => pop(o, t, 72 + i * 0.3, 76.4));
      badges.forEach((b, i) => pop(b, t, HEIGHTS[i]![2]));
    },
  };
}

/* ---------- 4 · full, complete, and how fast levels grow ---------- */
const LEVEL = [122.8, 125.2, 127.6, 130];
function shapes(k: Kit): Beat {
  const g = new THREE.Group();
  const tree = clayTree(k, spots('ABCDEGF'), { r: 1.1, rod: 0.17 });
  g.add(tree.g);
  const full = k.tag('full: 0 or 2 children', 1.45, C.sage), one = k.tag('only one child', 1.45, C.rust), gap = k.tag('gap!', 1.4, C.rust), done = k.tag('every place taken', 1.45, C.sage);
  full.position.set(4.4, 1.9, 1);
  one.position.set(6, 6.9, 1);
  gap.position.set(2.1, 1.9, 1);
  done.position.set(0, -0.1, 1.4);
  const hole = k.box(1.7, 1.7, 0.4, C.stone, 0.18);
  hole.position.set(2.1, 1.9, -0.6);
  g.add(full, one, gap, done, hole);
  // the perfect tree: 1, 2, 4, 8 on a staircase of rows
  const dots = k.mob(k.geo('dot', () => new THREE.SphereGeometry(0.62, 22, 16)), 15);
  const rods = Array.from({ length: 14 }, () => { const r = edge(k, C.cream, 0.1); g.add(r); return r; });
  g.add(dots.m);
  const P = (i: number): V3 => { const d = Math.floor(Math.log2(i + 1)), n = 2 ** d, j = i + 1 - n; return [((j + 0.5) / n - 0.5) * 15.6 - 1.2, 7.5 - d * 2.15, 0]; };
  const counts = [1, 2, 4, 8].map((n, d) => { const b = k.block(1.9, 1.35, 1, [C.rust, C.teal, C.plum, C.ochre][d]!, String(n), 1.3, d === 3 ? C.ink : C.cream); b.g.position.set(8.3, 7.5 - d * 2.15, 0); g.add(b.g); return b.g; });
  const million = k.tag('20 levels: a million nodes', 1.5, C.teal);
  million.position.set(-1.2, -0.5, 1.4);
  g.add(million);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), K = new THREE.Color();
  return {
    from: 104, to: 142, g,
    focus: (t) => track(t, [[108.4, [0, 7.5, 1]], [110, null], [111.6, [6.3, 1.9, 1]], [113.4, [4.2, 4.7, 1]], [115, null], [117.2, [2.1, 1.9, 1]], [118.8, [0, 7.5, 1]], [120.2, null], ...LEVEL.map((l, d): [number, V3] => [l, P(2 ** d - 1)]), [131.6, null]]),
    update(t) {
      const out = smooth(seg(t, 121, 121.9));
      tree.g.visible = out < 1;
      tree.render(t, {
        show: (id) => (id === 'F' ? outBack(seg(t, 111.6, 112.2)) : id === 'G' ? outBack(seg(t, 117.2, 117.8)) : outBack(seg(t, 102.8 + 'ABCDE'.indexOf(id) * 0.2, 103.4 + 'ABCDE'.indexOf(id) * 0.2))) * (1 - out),
        tint: (id) => (id === 'C' ? [C.rust, hold(t, 113.4, 117.2)] : [C.sage, hold(t, 108.6 + 'ABCDE'.indexOf(id) * 0.15, 111.2) + hold(t, 119 + 'ABCDEGF'.indexOf(id) * 0.1, 121.6)]),
        shift: (id) => { const s = id === 'F' ? 111.6 : id === 'G' ? 117.2 : 0; return s ? [0, 0, (1 - outCubic(seg(t, s, s + 0.7))) * 9] : null; },
      });
      pop(full, t, 108.8, 111.4);
      pop(one, t, 113.6, 116.8);
      pop(gap, t, 114.6, 116.8);
      pop(hole, t, 114.3, 117.2);
      pop(done, t, 119.2, 121.4);
      for (let i = 0; i < 15; i++) {
        const d = Math.floor(Math.log2(i + 1)), at = LEVEL[d]! + (i + 1 - 2 ** d) * 0.12, p = P(i), q = outBack(seg(t, at, at + 0.5)), y = p[1] + Math.sin(t * 1.7 + i) * 0.05;
        dots.put(i, p[0], y, 0, q * (1 + 0.18 * Math.max(0, Math.sin(t * 2.4 - d * 1.2)) * seg(t, 131.4, 132)), undefined, K.copy(col([C.rust, C.teal, C.plum, C.ochre][d]!)));
        if (i) { const u = P(Math.floor((i - 1) / 2)); link(rods[i - 1]!, a.set(u[0], u[1], -0.1), b.set(p[0], y, -0.1), outCubic(seg(t, at - 0.1, at + 0.35))); }
      }
      dots.flush();
      counts.forEach((c, d) => pop(c, t, LEVEL[d]! + 0.4));
      pop(million, t, 134.4, 141.4);
    },
  };
}

/* ---------- 5 · a web page is a tree ---------- */
const PAGE: { s: string; at: V3; up?: string; c: string; ink?: boolean }[] = [
  { s: 'page', at: [-4.8, 7.4, 0], c: C.rust },
  { s: 'menu', at: [-7.4, 4.5, 0], up: 'page', c: C.plum },
  { s: 'story', at: [-2.2, 4.5, 0], up: 'page', c: C.teal },
  { s: 'photo', at: [-4.2, 1.6, 0], up: 'story', c: C.ochre, ink: true },
  { s: 'text', at: [-0.2, 1.6, 0], up: 'story', c: C.sage, ink: true },
];
const BUILD = [150.2, 151.2, 152.2, 153.2, 154.2], VISIT = [158, 160, 162, 164, 166];
function webpage(k: Kit): Beat {
  const g = new THREE.Group();
  const nodes = PAGE.map((p) => {
    const b = k.block(3.5, 1.6, 1.4, p.c, p.s, 1.45, p.ink ? C.ink : C.cream), rod = p.up ? edge(k, C.cream, 0.13) : null;
    if (rod) g.add(rod);
    g.add(b.g);
    return { ...p, ...b, rod };
  });
  // the page on a screen: frame, menu strip, story card, photo with hills, text lines
  const S: V3 = [6, 4.7, 0], screen = new THREE.Group();
  screen.position.set(...S);
  const frame = k.box(7.2, 7.6, 0.6, C.deep, 0.35), sheet = k.box(6.4, 6.8, 0.3, C.paper, 0.2);
  sheet.position.z = 0.3;
  const part = (w: number, h: number, x: number, y: number, z: number, c: string) => { const m = k.box(w, h, 0.4, c, 0.14); m.position.set(x, y, z); return m; };
  const menu = new THREE.Group(), story = new THREE.Group(), photo = new THREE.Group(), text = new THREE.Group();
  menu.add(part(5.8, 0.9, 0, 2.7, 0.7, C.plum), ...[-1.9, 0, 1.9].map((x) => part(1.1, 0.34, x, 2.7, 0.95, C.cream)));
  story.add(part(5.8, 5, 0, -0.55, 0.6, C.teal));
  photo.add(part(5.1, 2.2, 0, 0.6, 0.95, C.ochre));
  const hill = k.ball(0.75, C.rust), sun = k.ball(0.35, C.cream);
  hill.position.set(-0.9, 0.2, 1.1); hill.scale.set(1.5, 0.9, 0.4); sun.position.set(1.3, 1.1, 1.2); sun.scale.z = 0.5;
  photo.add(hill, sun);
  text.add(...[-1.1, -1.75, -2.4].map((y, i) => part(i === 2 ? 3 : 5.1, 0.36, i === 2 ? -1.05 : 0, y, 0.95, C.sage)));
  screen.add(frame, sheet, menu, story, photo, text);
  g.add(screen);
  const parts = [sheet, menu, story, photo, text];
  const walker = pointer(k, 'visit', C.rust);
  g.add(walker.g);
  const kids = ['family tree', 'folders', 'quiz bracket'].map((s, i) => { const b = k.block(5.6, 1.5, 1.4, [C.plum, C.ochre, C.teal][i]!, s, 1.3, i === 1 ? C.ink : C.cream); g.add(b.g); return b.g; });
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  return {
    from: 142, to: 180, g,
    focus: (t) => {
      const i = stepAt(t, VISIT), n = stepAt(t, BUILD);
      if (i >= 0) return t < VISIT[4]! + 1.8 ? [PAGE[i]!.at[0], PAGE[i]!.at[1], 0.9] : null;
      return n >= 0 && t < 156 ? [PAGE[n]!.at[0], PAGE[n]!.at[1], 0.9] : null;
    },
    update(t) {
      const down = smooth(seg(t, 172.4, 173.4));
      nodes.forEach((o, i) => {
        const p = outBack(seg(t, BUILD[i]!, BUILD[i]! + 0.6)), seen = smooth(seg(t, VISIT[i]!, VISIT[i]! + 0.4));
        o.g.visible = p > 0.01;
        o.g.scale.setScalar(Math.max(0.001, p) * (1 + 0.14 * pulse(t, VISIT[i]!)));
        o.g.position.set(o.at[0], o.at[1] + Math.sin(t * 1.5 + i) * 0.06 + down * 1.6, o.at[2]);
        o.mat.color.copy(col(C.stone)).lerp(col(o.c), Math.max(1 - seg(t, 156, 156.8), seen));
      });
      nodes.forEach((o, i) => {
        if (!o.rod) return;
        const up = nodes.find((n) => n.s === o.up)!;
        link(o.rod, a.copy(up.g.position).setZ(-0.2), b.copy(o.g.position).setZ(-0.2), outCubic(seg(t, BUILD[i]!, BUILD[i]! + 0.5)));
      });
      const aside = smooth(seg(t, 148.8, 150));
      screen.scale.setScalar(lerp(1.12, 1, aside));
      screen.position.set(lerp(0, S[0], aside), lerp(-6, S[1], outCubic(seg(t, 142.6, 143.8))) + down * 1.6, S[2]);
      screen.rotation.y = -0.12 + Math.sin(t * 0.7) * 0.03;
      parts.forEach((m, i) => {
        // whole page first, then empty, then drawn part by part as the walk reaches it
        const p = i === 0 ? 1 : (1 - smooth(seg(t, 156 + i * 0.12, 156.5 + i * 0.12))) * outBack(seg(t, 143.4 + i * 0.4, 144 + i * 0.4)) + outBack(seg(t, VISIT[i]! + 0.3, VISIT[i]! + 0.9));
        m.visible = p > 0.01;
        m.scale.setScalar(Math.max(0.001, p));
      });
      const n = Math.max(0, stepAt(t, VISIT)), to = PAGE[n]!.at, from = PAGE[Math.max(0, n - 1)]!.at, p = smooth(seg(t, VISIT[n]! - 0.05, VISIT[n]! + 0.5));
      pop(walker.g, t, 156.8, 169);
      walker.to(lerp(from[0], to[0], p), lerp(from[1], to[1], p) + 1 + Math.sin(Math.PI * p) * 0.8 + Math.sin(t * 3) * 0.08, 0.6);
      kids.forEach((o, i) => { pop(o, t, 173.2 + i * 0.6); o.position.set((i - 1) * 6.2, lerp(-1, 1.15, bounce(seg(t, 173.2 + i * 0.6, 174 + i * 0.6))), 2.4); });
    },
  };
}

/* ---------- the monitor ---------- */
const w = (...x: [string, string][]): Watch => x;
const program: Program[] = [
  {
    from: 0, to: 26, file: 'folders.py',
    code: ['photos = ["trips", "pets"]', 'work = ["plans"]', '', 'home = {"photos": photos,', '        "work": work}', '', '# open home', 'print(list(home))', '', '# open photos', 'print(home["photos"])'],
    typing: [{ from: 4.9, to: 8, a: 1, b: 11 }],
    steps: [
      { at: 8.4, line: 1, watch: w(['photos', '2 folders']) },
      { at: 9.4, line: 4, watch: w(['photos', '2 folders'], ['home', '2 folders']) },
      { at: 10.9, line: 8, out: "['photos', 'work']", watch: w(['open', 'home']) },
      { at: 13.9, line: 11, out: "['trips', 'pets']", watch: w(['open', 'photos']) },
    ],
  },
  {
    from: 26, to: 62, file: 'node.py',
    code: ['class Node:', '    def __init__(self, value):', '        self.value = value', '        self.left = None', '        self.right = None', '', 'root = Node("A")', 'root.left = Node("B")', 'root.right = Node("C")', 'root.left.left = Node("D")', 'root.left.right = Node("E")'],
    typing: [{ from: 26.2, to: 29.8, a: 1, b: 5 }, { from: 30.2, to: 31.4, a: 7, b: 7 }, { from: 38, to: 40.2, a: 8, b: 11 }],
    steps: [
      { at: 32.4, line: 7, watch: w(['nodes', '1']) },
      { at: 33.8, line: 3, watch: w(['value', 'A']) },
      { at: 35, line: 4, watch: w(['value', 'A'], ['left', 'None']) },
      { at: 36.2, line: 5, watch: w(['value', 'A'], ['left', 'None'], ['right', 'None']) },
      ...BORN.slice(1).map(([s, at], i): Step => ({ at, line: 8 + i, watch: w(['nodes', String(i + 2)], ['new', s]) })),
      { at: 51.4, line: 0, in: 'root.left.value', out: "'B'", watch: w(['steps', '1']) },
      { at: 55, line: 0, in: 'root.left.left.value', out: "'D'", watch: w(['steps', '2']) },
    ],
  },
  {
    from: 62, to: 104, file: 'height.py',
    code: ['from node import root', '', 'def height(node):', '    if node is None:', '        return 0', '    left = height(node.left)', '    right = height(node.right)', '    return 1 + max(left, right)'],
    typing: [{ from: 62.2, to: 63, a: 1, b: 1 }, { from: 82.6, to: 85.6, a: 3, b: 8 }],
    steps: [
      { at: 63.4, line: 0, in: 'root.value', out: "'A'", watch: w(['root', 'A']) },
      { at: 72.6, line: 0, in: 'root.left.left.left is None', out: 'True', watch: w(['node', 'D'], ['children', '0']) },
      { at: 86, line: 0, in: 'height(root)', watch: w(['node', 'A']) },
      { at: 86.8, line: 6, watch: w(['node', 'A']) },
      { at: 87.6, line: 6, watch: w(['node', 'B']) },
      { at: 88.6, line: 6, watch: w(['node', 'D'], ['left', '0']) },
      { at: 89.5, line: 7, watch: w(['node', 'D'], ['left', '0'], ['right', '0']) },
      ...HEIGHTS.map(([s, h, at]): Step => ({ at, line: 8, ...(s === 'A' ? { out: '3' } : {}), watch: w(['node', s], ['height', String(h)]) })),
    ],
  },
  {
    from: 104, to: 122, file: 'full.py',
    code: ['from node import Node, root', '', 'def is_full(node):', '    if node is None:', '        return True', '    kids = [node.left, node.right]', '    if kids.count(None) == 1:', '        return False', '    return all(map(is_full, kids))'],
    typing: [{ from: 104.2, to: 107.8, a: 1, b: 9 }],
    steps: [
      { at: 108.4, line: 0, in: 'is_full(root)', out: 'True', watch: w(['nodes', '5'], ['full', 'yes']) },
      { at: 111.6, line: 0, in: 'root.right.right = Node("F")', watch: w(['nodes', '6']) },
      { at: 113.4, line: 0, in: 'is_full(root)', out: 'False', watch: w(['nodes', '6'], ['full', 'no']) },
      { at: 117.2, line: 0, in: 'root.right.left = Node("G")', watch: w(['nodes', '7']) },
      { at: 118.8, line: 0, in: 'is_full(root)', out: 'True', watch: w(['nodes', '7'], ['full', 'yes']) },
    ],
  },
  {
    from: 122, to: 142, file: 'levels.py',
    code: ['total = 0', 'for depth in range(4):', '    nodes = 2 ** depth', '    total += nodes', '', 'print(total, "nodes")'],
    typing: [{ from: 122.1, to: 122.7, a: 1, b: 6 }],
    steps: [
      ...LEVEL.map((at, d): Step => ({ at, line: 4, watch: w(['depth', String(d)], ['nodes', String(2 ** d)], ['total', String(2 ** (d + 1) - 1)]) })),
      { at: 132, line: 6, out: '15 nodes', watch: w(['levels', '4'], ['total', '15']) },
      { at: 134.2, line: 0, in: '2 ** 20 - 1', out: '1048575', watch: w(['levels', '20'], ['total', '1048575']) },
    ],
  },
  {
    from: 142, to: 180, file: 'page.py',
    code: ['from node import Node', '', 'page = Node("page")', 'page.left = Node("menu")', 'page.right = Node("story")', 'page.right.left = Node("photo")', 'page.right.right = Node("text")', '', 'def visit(node):', '    if node is None:', '        return', '    print(node.value)', '    visit(node.left)', '    visit(node.right)'],
    typing: [{ from: 145.4, to: 149.8, a: 1, b: 14 }],
    steps: [
      ...BUILD.map((at, i): Step => ({ at, line: 3 + i, watch: w(['nodes', String(i + 1)]) })),
      { at: 156.8, line: 0, in: 'visit(page)', watch: w(['drawn', '0']) },
      ...VISIT.map((at, i): Step => ({ at, line: 12, out: PAGE[i]!.s, watch: w(['node', PAGE[i]!.s], ['drawn', String(i + 1)]) })),
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 25.6, 'Folders inside folders'],
    [26.4, 61.6, 'One node, two arms'],
    [62.4, 103.6, 'Root, leaf, depth, height'],
    [104.4, 121.6, 'Full and complete'],
    [122.4, 141.6, 'Every level doubles'],
    [142.4, 179.4, 'This web page is a tree'],
  ],
  captions: [
    [4.8, 8.2, 'You climb a [t:tree] every day: your folders.'],
    [8.4, 13, 'Open [r:home], and two folders are inside.'],
    [13.2, 16, 'Open [t:photos]: two more.'],
    [16.2, 20.2, 'One path leads to each folder. No circles.'],
    [20.4, 25.6, 'Turn it over: a real tree! We draw the [r:root on top].'],
    [26.4, 32, 'Each item is a [o:node]: a value and two arms.'],
    [32.2, 34.8, 'Here is one node, holding A.'],
    [35, 40, 'Left arm, right arm. Both hold [r:None]: nothing.'],
    [40.2, 45, 'Now hang a new node on each arm...'],
    [45.2, 50.8, '...and more nodes on theirs. At most [p:two] each.'],
    [51, 54.6, 'To reach B, take the left arm once.'],
    [54.8, 61.6, 'To reach D, go [o:left, then left] again.'],
    [62.4, 67, 'The top node is the [r:root]. Everything starts there.'],
    [67.2, 71.4, 'B is the [t:parent] of its [p:children] D and E.'],
    [71.6, 76.4, 'A node without children is a [s:leaf].'],
    [76.6, 82.4, '[o:Depth]: how many steps down from the root?'],
    [82.6, 86.4, '[o:Height]: how many levels in all? Ask the nodes.'],
    [86.6, 90.2, 'Each asks its children first, down to a leaf.'],
    [90.4, 94.4, 'A leaf answers [s:1]: just itself.'],
    [94.6, 98.6, 'A parent takes the taller child, [o:plus 1].'],
    [98.8, 103.6, 'So the root answers 3. The tree is [s:3 levels] high.'],
    [104.4, 108.2, 'Trees come in shapes with names.'],
    [108.4, 111.2, '[s:Full]: everyone has two children, or none.'],
    [111.4, 114.4, 'Add F, and C has [r:only one]. Not full.'],
    [114.6, 117, 'And [r:a gap]: complete trees fill from the left.'],
    [117.2, 121.6, 'G fills it. Now full, and [s:complete] too.'],
    [122.4, 127.2, 'One root, two children, four grandchildren...'],
    [127.4, 131.8, 'Each level holds [o:twice as many].'],
    [132, 134, '4 levels: 15 nodes.'],
    [134.2, 141.6, '20 levels: over [t:a million], yet only 19 steps deep!'],
    [142.4, 149.8, 'Web pages are boxes inside boxes...'],
    [150, 156.4, '...so your browser keeps them as a [t:tree].'],
    [156.6, 161.8, 'To draw it, it [r:visits] every node.'],
    [162, 168.4, 'First the node, then its left, then its right.'],
    [168.6, 172.8, 'Visiting all nodes in some order: a [p:traversal].'],
    [173, 175.8, 'Trees are everywhere once you look.'],
    [176, 179.4, 'Next: put them [s:in order], and search fast.'],
  ],
  shots: [
    [0, 0, 0, 4.6, 0, 20, 10, 36, 1.17],
    [4.4, 0, 0, 4.6, 0, 12, 13, 37, 1.17],
    [14, 0, -0.6, 4.6, 0, -8, 15, 36, 1.17],
    [20, 0, 0, 4.6, 0, -14, 12, 37, 1.17],
    [25.4, 0, 0, 4.6, 0, 8, 12, 38, 1.17],
    [28.6, 1, 0, 5.4, 0, 18, 12, 30, 1.2],
    [38, 1, 0, 4.9, 0, 4, 14, 33, 1.2],
    [46, 1, 0, 4.5, 0, -10, 14, 36, 1.17],
    [61, 1, 0, 4.5, 0, 8, 12, 37, 1.17],
    [64, 2, 0, 4.4, 0, 16, 12, 37, 1.17],
    [76, 2, 0, 4.4, 0, -6, 13, 37, 1.17],
    [86, 2, 0, 4.4, 0, -14, 14, 37, 1.17],
    [103, 2, 0, 4.4, 0, 8, 12, 37, 1.17],
    [105.8, 3, 0, 4.4, 0, 16, 13, 37, 1.17],
    [118, 3, 0, 4.4, 0, -6, 13, 37, 1.17],
    [124, 3, 0, 4.4, 0, -10, 12, 37, 1.17],
    [141, 3, 0, 4.4, 0, 10, 14, 37, 1.17],
    [144, 4, 0, 4.5, 0, 14, 11, 37, 1.17],
    [158, 4, 0, 4.5, 0, 0, 13, 37, 1.17],
    [170, 4, 0, 4.5, 0, -10, 13, 37, 1.17],
    [174, 4, 0, 5, 0, -6, 14, 39, 1.17],
    [180, 4, 0, 5, 0, 6, 15, 39, 1.17],
  ],
  build: (ctx) => playBeats(ctx, [folders, build, words, shapes, webpage]),
};
