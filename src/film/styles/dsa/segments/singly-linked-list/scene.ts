import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { C, hold, keys, lerp, outBack, outCubic, seg, smooth, stepAt } from '../../ease';
import { arc, col, link, pop, type Kit, type V3 } from '../../kit';
import { flip } from '../../pieces';
import type { Program, SegmentScene, Step, Watch } from '../../segment';
import { fall, tint } from '../dynamic-array/props';
import { chain, walker } from './chain';

const K = new THREE.Color();

/* ---------- 1 · what plays next? ---------- */
const FILMS: { s: string; c: string; p: V3 }[] = [
  { s: 'cats', c: C.rust, p: [-6, 3, 1.5] }, { s: 'surf', c: C.teal, p: [-1.4, 7.4, -3] }, { s: 'cake', c: C.ochre, p: [5.8, 6, -1.5] }, { s: 'moon', c: C.plum, p: [2.2, 2.2, 3] },
];
const LINKS = [15.4, 19.8, 20.5], PLAY = [22, 23.5, 25, 26.5];
function videos(k: Kit): Beat {
  const g = new THREE.Group();
  const films = FILMS.map((f) => {
    const b = k.block(4.6, 3.3, 0.8, f.c), name = k.text(f.s, 1.7, f.c === C.ochre ? C.ink : C.cream);
    name.position.set(0, 0.45, 0.46);
    const rail = k.box(3.6, 0.34, 0.2, C.deep, 0.1), fill = k.box(3.6, 0.36, 0.3, C.paper, 0.1);
    rail.position.set(0, -0.95, 0.46);
    b.g.add(name, rail, fill);
    g.add(b.g);
    return { ...b, ...f, fill };
  });
  const ends: [V3, V3, number][] = [[[-5.2, 4.8, 1.4], [-3.2, 9.4, -3], 1.6], [[1.1, 8, -3], [5, 7.9, -1.6], 1.8], [[7.8, 4.2, -1.3], [4.2, 4.1, 3], 1]];
  const cords = ends.map(([a, b, h], i) => {
    const curve = i === 2 ? new THREE.CubicBezierCurve3(new THREE.Vector3(...a), new THREE.Vector3(9, 1.5, 0.5), new THREE.Vector3(7.6, 1.6, 3), new THREE.Vector3(4.7, 2.2, 3))
      : i === 0 ? new THREE.CubicBezierCurve3(new THREE.Vector3(...a), new THREE.Vector3(-6.4, 7.6, 0.6), new THREE.Vector3(-5.6, 8, -2.4), new THREE.Vector3(-3.9, 7.6, -2.8)) : arc(a, b, h);
    const tb = k.tube(curve, C.plum, 0.17); g.add(tb.mesh, tb.tip); return tb;
  });
  const spark = k.ball(0.42, '#ffd77a', 0.8);
  g.add(spark);
  return {
    from: 0, to: 29, g,
    focus: (t) => track(t, [[11, [-7, 4, 2]], [12.6, null], [13.2, [-2.4, 8, -2.6]], [14.8, null], [15.4, [-5.8, 6, 0.8]], [17, null], [17.6, [-1.4, 8, -2.6]], [19.4, null]]),
    update(t) {
      films.forEach((f, i) => {
        const a = 0.4 + i * 0.6, come = 1 - outCubic(seg(t, a, a + 1));
        const made = [11, 13.2, 18.6, 19.2][i]!, beat = hold(t, made, made + 1, 0.4), play = seg(t, PLAY[i]!, PLAY[i]! + 1.1);
        f.g.visible = t > a;
        f.g.position.set(f.p[0], f.p[1] + Math.sin(t * 1.3 + i * 1.7) * 0.12, f.p[2] + come * 15 + beat * 0.8);
        f.g.rotation.set(0, Math.sin(t * 0.7 + i * 2) * 0.08 + come, 0);
        f.g.scale.setScalar(1 + beat * 0.12 + (play > 0 && play < 1 ? 0.08 : 0));
        tint(f.mat, f.c, C.stone, t < made ? 0.45 * seg(t, 5, 6.5) : 0);
        const early = t < 5 ? 0.15 + 0.85 * ((t * 0.3 + i * 0.27) % 1) : 0, w = Math.max(0.03, play || early);
        f.fill.scale.x = w;
        f.fill.position.set(-1.8 + 1.8 * w, -0.95, 0.52);
      });
      cords.forEach((c, i) => c.draw(smooth(seg(t, LINKS[i]!, LINKS[i]! + 0.9))));
      const j = stepAt(t, PLAY), p = j >= 0 && j < 3 ? seg(t, PLAY[j]! + 0.95, PLAY[j + 1]!) : 0;
      spark.visible = p > 0 && p < 1;
      if (spark.visible) spark.position.copy(cords[j]!.curve.getPointAt(p));
    },
  };
}

/* ---------- 2 · in memory: a value and an address ---------- */
const FULL = ['x..xx..x.', '..x.xx.xx', 'xx.x.xx.x', '.xx..x.xx', 'x..xx.x.x'];
const SPOTS = [{ v: '5', r: 1, c: 0, at: 46.4 }, { v: '2', r: 3, c: 3, at: 49.6 }, { v: '9', r: 0, c: 5, at: 54 }];
const addr = (s: { r: number; c: number }) => `$${s.r * 9 + s.c}`;
function memory(k: Kit): Beat {
  const g = new THREE.Group(), P = 2.06;
  const cell = (r: number, c: number): V3 => [(c - 4) * P, 0, (r - 2) * P];
  const floor = k.mob(k.rounded(1.94, 0.5, 1.94, 0.14), 45), busy = k.mob(k.rounded(1.7, 0.85, 1.7, 0.24), 27);
  g.add(floor.m, busy.m);
  const ghost = k.box(6.1, 1.1, 1.9, C.rust, 0.24);
  g.add(ghost);
  const lay = (m: THREE.Object3D, x: number, y: number) => { m.rotation.x = -Math.PI / 2; m.position.set(x, y, 0); };
  const nodes = SPOTS.map((s, i) => {
    const o = new THREE.Group(), body = k.box(3.95, 1.3, 1.9, C.ochre, 0.26), pocket = k.box(1.75, 0.3, 1.5, C.plum, 0.12);
    pocket.position.set(0.95, 0.66, 0);
    const v = k.text(s.v, 2, C.ink), next = flip(k, i < 2 ? ['None', addr(SPOTS[i + 1]!)] : ['None'], 1.15, C.cream, 1.55);
    lay(v, -0.95, 0.72);
    lay(next.g, 0.95, 0.88);
    o.add(body, pocket, v, next.g);
    const a = cell(s.r, s.c), tag = k.tag(addr(s), 1.25, C.plum);
    g.add(o, tag);
    return { ...s, o, next, tag, p: [a[0] + P / 2, 1.35, a[2]] as V3 };
  });
  const arrows = [0, 1].map((i) => { const a = nodes[i]!.p, b = nodes[i + 1]!.p, tb = k.tube(arc([a[0] + 1.75, 1.7, a[2] - 0.5], [b[0] - (i ? 2.25 : 1.7), 2.4, b[2] + (i ? 0.7 : -0.6)], 3), C.plum, 0.16); g.add(tb.mesh, tb.tip); return tb; });
  const headT = k.tag('head', 1.5, C.teal);
  g.add(headT);
  const tries: [number, V3][] = [[29.6, [-2, 1.2, 8]], [30.6, cell(4, 1)], [32, cell(3, 4)], [33.4, cell(2, 5)], [34.8, cell(1, 2)], [36.4, [-2, 5, 9]]];
  return {
    from: 29, to: 74, g,
    focus: (t) => track(t, [[46.4, [nodes[0]!.p[0] - 0.9, 1.7, nodes[0]!.p[2]]], [49.6, [nodes[1]!.p[0] - 0.9, 1.7, nodes[1]!.p[2]]], [54, [nodes[2]!.p[0] - 0.9, 1.7, nodes[2]!.p[2]]], [55.6, null], [60, [nodes[0]!.p[0] - 0.9, 1.7, nodes[0]!.p[2]]], [63, [nodes[1]!.p[0] - 0.9, 1.7, nodes[1]!.p[2]]], [65, null]]),
    update(t) {
      let b = 0;
      for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) {
        const a = 27.8 + (r + c) * 0.1, p = cell(r, c), show = outBack(seg(t, a, a + 0.6));
        floor.put(r * 9 + c, p[0], 0.26, p[2], show, undefined, K.copy(col(C.cream)));
        if (FULL[r]![c] === 'x') { const d = 29 + b * 0.03, q = outBack(seg(t, d, d + 0.5)); busy.put(b, p[0], 0.88 + Math.sin(t * 1.4 + b) * 0.02, p[2], q, undefined, K.copy(col(b % 3 ? C.stone : C.blush)).lerp(col(C.stone), 0.4)); b++; }
      }
      for (; b < 27; b++) busy.put(b, 0, -9, 0, 0);
      floor.flush(); busy.flush();
      const mid = (n: 0 | 2) => keys(t, tries.map(([a, p]) => [a, p[n] + (n === 0 ? P : 0)] as const), 0.7);
      ghost.visible = t > 29.6 && t < 38;
      const bump = Math.max(0, ...[31.4, 32.8, 34.2, 35.6].map((a) => hold(t, a, a + 0.7, 0.25)));
      ghost.position.set(mid(0) + Math.sin(t * 40) * 0.08 * bump, 2.7 - bump * 0.6 + 6 * smooth(seg(t, 36.6, 37.6)), mid(2));
      ghost.scale.setScalar(Math.max(0.001, outBack(seg(t, 29.6, 30.2)) * (1 - smooth(seg(t, 37, 37.8)))));
      tint(ghost.material, C.ochre, C.rust, bump);
      nodes.forEach((n, i) => {
        n.o.visible = t > n.at;
        const read = i === 0 ? hold(t, 60, 62.6, 0.4) : i === 1 ? hold(t, 63, 65.6, 0.4) : 0;
        n.o.position.set(n.p[0], fall(t, n.at, 12, n.p[1]) + read * 0.8, n.p[2]);
        n.next.show(i < 2 && t > SPOTS[i + 1]!.at + 1.1 ? addr(SPOTS[i + 1]!) : 'None');
        pop(n.tag, t, n.at + 0.8, 73.4);
        n.tag.position.set(n.p[0] + (i === 2 ? 0.95 : -0.95), 1.1 + read * 0.8, n.p[2] + 1.5);
      });
      arrows.forEach((a, i) => a.draw(smooth(seg(t, SPOTS[i + 1]!.at + 1, SPOTS[i + 1]!.at + 2))));
      pop(headT, t, 47.6, 73.4);
      headT.position.set(nodes[0]!.p[0] - 0.8, 3.7 + Math.sin(t * 2.4) * 0.08, nodes[0]!.p[2] - 0.6);
    },
  };
}

/* ---------- 3 · walking the chain ---------- */
const HOPS = [83.2, 86, 88.8], RUN2 = [101.2, 102.8, 104.4];
function walk(k: Kit): Beat {
  const g = new THREE.Group();
  const list = chain(k, ['5', '2', '9', '4'], 4.5, [1.2, 2.8, 1, 2.4]);
  const guy = walker(k);
  g.add(list.g, guy);
  const hops = k.tag('3 hops', 1.5, C.rust), verdict = k.plaque('O(n)', 'walk there', C.rust);
  g.add(hops, verdict);
  return {
    from: 74, to: 116, g,
    focus: (t) => {
      const at = (i: number): V3 => { const p = list.top(i); return [p[0], p[1] - 0.6, p[2] + 0.9]; };
      return track(t, [[76.2, at(3)], [78, null], [80.4, at(0)], [HOPS[0]!, null], [84.6, at(1)], [HOPS[1]!, null], [87.4, at(2)], [HOPS[2]!, null], [90.2, at(3)], [91.6, [8.8, 2, 0]], [93, null], [99.6, at(0)], [RUN2[0]!, null], [106, at(3)], [107.6, null]]);
    },
    update(t) {
      list.render(t, 73.4, (i) => smooth(seg(t, i === 2 ? 76.4 : 75 + i * 0.4, (i === 2 ? 76.4 : 75 + i * 0.4) + 0.8)));
      const again = t > 98.4;
      list.walk(guy, t, again ? RUN2 : HOPS);
      pop(guy, t, 78.8);
      if (again) { const p = smooth(seg(t, 98.4, 99.4)), a = list.top(3), b = list.top(0); if (p < 1) guy.position.set(lerp(a[0], b[0], p), lerp(a[1], b[1], p) + 14 * p * (1 - p), lerp(a[2], b[2], p) + 3 * p * (1 - p)); }
      if (t > 91.6 && t < 97) guy.rotation.set(0, 0.7 * hold(t, 91.6, 96, 0.5), Math.sin(t * 12) * 0.08 * hold(t, 92, 94, 0.3)); else guy.rotation.set(0, 0, 0);
      const here = again ? Math.min(3, stepAt(t, RUN2) + 1) : Math.min(3, stepAt(t, HOPS) + 1);
      list.parts.forEach((p, i) => tint(p.mat, C.ochre, C.sage, t < 78.8 ? 0 : i === here ? 0.8 : i < here ? 0.35 : 0));
      pop(hops, t, 106.4, 109);
      hops.position.set(0, 7.6, 0);
      verdict.visible = t > 109;
      verdict.position.set(-0.8, fall(t, 109, 14, 3.5), -4);
    },
  };
}

/* ---------- 4 · couple, uncouple: a train ---------- */
const CARS = [{ v: '8', x: -5.1, z: 0 }, { v: '5', x: -1.6, z: 0 }, { v: '2', x: 1.9, z: 0 }, { v: '9', x: 5.4, z: 0 }, { v: '4', x: 8.9, z: 0 }, { v: '1', x: 8.9, z: 0 }];
function train(k: Kit): Beat {
  const g = new THREE.Group();
  const wheel = () => k.mesh(k.geo('wheelz', () => new THREE.CylinderGeometry(0.55, 0.55, 0.4, 22).rotateX(Math.PI / 2)), C.deep);
  const cars = CARS.map((c) => {
    const o = new THREE.Group(), b = k.block(2.5, 2.1, 2.4, c.v === '8' || c.v === '1' ? C.teal : C.ochre, c.v, 2, c.v === '8' || c.v === '1' ? C.cream : C.ink);
    b.g.position.y = 1.85;
    o.add(b.g);
    for (const x of [-0.75, 0.75]) { const w = wheel(); w.position.set(x, 0.55, 1.1); o.add(w); }
    g.add(o);
    return { ...c, o, mat: b.mat };
  });
  const loco = new THREE.Group(), body = k.box(2.7, 1.7, 2.3, C.plum), cab = k.box(1.2, 1.9, 2.3, C.plum), chim = k.lathe('chim', [[0.01, 0], [0.32, 0], [0.32, 0.9], [0.55, 1.2], [0.4, 1.25], [0.01, 1.2]], C.deep), nose = k.ball(0.35, '#ffd77a', 0.6);
  body.position.y = 1.6; cab.position.set(0.8, 2.8, 0); chim.position.set(-0.75, 2.3, 0); nose.position.set(-1.4, 1.6, 0.4);
  loco.add(body, cab, chim, nose);
  for (const x of [-0.8, 0.8]) { const w = wheel(); w.position.set(x, 0.55, 1.05); loco.add(w); }
  const headT = k.tag('head', 1.5, C.plum), lastT = k.tag('last', 1.5, C.sage);
  const puff = k.mob(k.geo('puff', () => new THREE.SphereGeometry(0.4, 14, 10)), 6, false);
  puff.m.castShadow = false;
  g.add(loco, headT, lastT, puff.m);
  const rail = k.box(20.4, 0.24, 0.3, C.deep, 0.1), rail2 = k.box(20.4, 0.24, 0.3, C.deep, 0.1);
  g.add(rail, rail2);
  const rod = (c: string = C.plum) => { const r = k.mesh(k.geo('rodt', () => new THREE.CylinderGeometry(0.17, 0.17, 1, 10)), c); g.add(r); return r; };
  const rods = Array.from({ length: 6 }, () => rod());
  const jump = k.tube(arc([-0.6, 3, 0], [4.6, 3, 0], 2.6), C.rust, 0.18);
  const still = k.tag('nobody else moved', 1.45, C.sage), two = k.tag('just skipped', 1.45, C.rust);
  g.add(jump.mesh, jump.tip, still, two);
  const A = new THREE.Vector3(), B = new THREE.Vector3();
  const join = (i: number, a: V3, b: V3, p: number) => link(rods[i]!, A.set(...a), B.set(...b), p);
  return {
    from: 116, to: 160, g,
    focus: (t) => track(t, [[122.4, [-5.1, 3, 1.2]], [124.4, [-3.4, 1.5, 0.4]], [126.4, [-8, 2.6, 1]], [128.2, null], [134.4, [-1.6, 3, 1.2]], [136.4, [1.9, 5, 0]], [138.4, null], [145.8, [5.4, 3, 1.2]], [147.4, [8.9, 3, 1.2]], [149.2, [8.9, 3, 1.2]], [151, null], [153.4, [1.9, 3, 1.2]], [155, null]]),
    update(t) {
      [rail, rail2].forEach((r, i) => { r.position.set(0.4, lerp(-1, 0.1, smooth(seg(t, 116, 117))), i ? 1.1 : -1.1); });
      const lx = keys(t, [[0, -5.1], [121, -8.6]], 1), roll = (1 - outCubic(seg(t, 115.6, 118.2))) * 26;
      loco.position.set(lx + roll, 0, 0);
      const gone = smooth(seg(t, 137.8, 139.2)), tidy = -3.5 * smooth(seg(t, 140.8, 142.2));
      cars.forEach((c, i) => {
        const a = i === 0 ? 122.4 : i === 5 ? 147.4 : 0;
        const come = 1 - outCubic(seg(t, a, a + 1));
        c.o.visible = t > a && !(i === 2 && gone >= 1);
        c.o.position.set(c.x + (a ? 0 : roll) + (i === 3 || i === 4 ? tidy : 0), (i === 2 ? gone * 8 : 0) + Math.abs(Math.sin(t * 5 + i)) * 0.05 * (roll > 0.1 ? 1 : 0.3), c.z + (a ? come * 13 : 0) + (i === 2 ? gone * 6 : 0));
        c.o.rotation.z = i === 2 ? gone * 0.5 : 0;
        tint(c.mat, i === 0 || i === 5 ? C.teal : C.ochre, C.rust, i === 2 ? hold(t, 132, 150, 0.6) * 0.7 : i === 1 ? hold(t, 134.4, 141, 0.5) * 0.25 : 0);
      });
      // couplings: head-5 (then head-8), 8-5, 5-2, 2-9, 9-4, 4-1
      const y = 1.2, near = lx + roll + 1.3;
      join(0, [near, y, 0], [t < 126.4 ? -2.8 + roll : -6.3, y, 0], t < 121 ? 1 : t < 126.4 ? 1 : smooth(seg(t, 126.4, 127.2)));
      rods[0]!.visible = !(t > 122.2 && t < 126.4);
      join(1, [-3.8, y, 0], [-2.9, y, 0], smooth(seg(t, 124.4, 125.2)));
      const cut = 1 - smooth(seg(t, 136.6, 137.4));
      join(2, [-0.4 + roll, y, 0], [0.7 + roll, y, 0], cut);
      join(3, [t > 140.4 ? -0.4 : 3.1 + roll, y, 0], [4.2 + roll + tidy, y, 0], t > 140.4 ? smooth(seg(t, 140.4, 140.8)) : cut);
      join(4, [6.6 + roll + tidy, y, 0], [7.7 + roll + tidy, y, 0], 1);
      join(5, [6.6, y, 0], [7.7, y, 0], smooth(seg(t, 148.2, 149)));
      jump.draw(t > 140.8 ? 0 : smooth(seg(t, 136.4, 137.6)));
      pop(headT, t, 118, 159.4);
      headT.position.set(lx + 0.2, 5 + Math.sin(t * 2) * 0.08, 0);
      pop(lastT, t, 145.8, 159.4);
      const lp = smooth(seg(t, 150.4, 151.2));
      lastT.position.set(lerp(5.4, 8.9, lp), 4.4 + Math.sin(t * 2) * 0.08 + Math.sin(Math.PI * lp) * 1, 0);
      pop(still, t, 128, 131.6);
      still.position.set(2, 5.2, 0);
      pop(two, t, 137.6, 140.8);
      two.position.set(2, 7, 0);
      for (let i = 0; i < 6; i++) { const u = (t * 0.45 + i / 6) % 1; puff.put(i, lx + roll - 0.75 - u * 1.4, 4 + u * 3.4, 0, (0.4 + u) * Math.sin(Math.PI * u), undefined, K.copy(col(C.paper))); }
      puff.flush();
    },
  };
}

/* ---------- 5 · one-way street, and the price list ---------- */
const LAST = [166.6, 167.8, 169, 170.2];
function compare(k: Kit): Beat {
  const g = new THREE.Group();
  const list = chain(k, ['8', '5', '9', '4', '1'], 4.2, [1, 2.2, 1.4, 2.6, 1.1], false);
  const guy = walker(k), q = k.tag('and back?', 1.6, C.rust);
  g.add(list.g, guy, q);
  const table = new THREE.Group();
  const cells = [['jump to item i', 'O(1)', 'O(n)'], ['add at the front', 'O(n)', 'O(1)'], ['extra room', 'none', 'arrows']].map((r, j) => r.map((s, i) => {
    const good = i > 0 && (s === 'O(1)' || s === 'none');
    const b = k.block(i ? 4.3 : 8.2, 2, 1.2, i ? (good ? C.sage : C.rust) : C.cream, s, i ? 1.8 : 1.55, i && !good ? C.cream : C.ink);
    table.add(b.g);
    return { ...b, i, j };
  })).flat();
  const names = ['array', 'linked list'].map((s, i) => { const o = k.tag(s, 1.5, i ? C.teal : C.ochre); table.add(o); return o; });
  g.add(table);
  return {
    from: 160, to: 190, g,
    focus: (t) => {
      const at = (i: number): V3 => { const p = list.top(i); return [p[0], p[1] - 0.6, p[2] + 0.9]; };
      return track(t, [[164.4, at(0)], [166, null], [171.6, at(4)], [173, null]]);
    },
    update(t) {
      const down = smooth(seg(t, 176, 177.2));
      list.g.visible = guy.visible = down < 1;
      list.g.position.y = -down * 12;
      list.render(t, 159.4, (i) => smooth(seg(t, 161.4 + i * 0.3, 162.2 + i * 0.3)));
      list.walk(guy, t, LAST);
      guy.position.y -= down * 12;
      pop(guy, t, 162.6, 176.6);
      guy.rotation.y = -0.9 * hold(t, 173.4, 176.6, 0.5);
      const here = stepAt(t, LAST) + 1;
      list.parts.forEach((p, i) => tint(p.mat, C.ochre, C.sage, i === here ? 0.8 : 0));
      pop(q, t, 173.4, 176);
      q.position.set(list.top(4)[0] - 4.4, 6.6, 0);
      cells.forEach((c) => {
        const a = 177.2 + c.j * 1.6 + c.i * 0.35, p = 1 - outCubic(seg(t, a, a + 0.7));
        c.g.visible = t > a;
        c.g.position.set([-5.4, 1.2, 5.8][c.i]!, 6.1 - c.j * 2.35 + Math.sin(t * 1.5 + c.i + c.j) * 0.04, p * 13);
        c.g.rotation.y = p * 0.6;
      });
      names.forEach((o, i) => { pop(o, t, 177 + i * 0.3); o.position.set([0.7, 6.4][i]!, 8.1, 0); });
    },
  };
}

const W = (v: string, h: string): Watch => [['node', v], ['hops', h]];
const program: Program[] = [
  {
    from: 0, to: 29, file: 'videos.py',
    code: ['class Video:', '    def __init__(self, name):', '        self.name = name', '        self.next = None', '', 'a = Video("cats")', 'b = Video("surf")', 'a.next = b', 'print(a.name, "then", a.next.name)'],
    typing: [{ from: 4.9, to: 10.6, a: 1, b: 9 }],
    steps: [
      { at: 11, line: 6, watch: [['a', 'cats'], ['a.next', 'None']] },
      { at: 13.2, line: 7, watch: [['a', 'cats'], ['a.next', 'None'], ['b', 'surf']] },
      { at: 15.4, line: 8, watch: [['a', 'cats'], ['a.next', 'surf'], ['b', 'surf']] },
      { at: 17.6, line: 9, out: 'cats then surf' },
    ],
  },
  {
    from: 29, to: 74, file: 'nodes.py',
    code: ['# 3 free boxes in a row? No luck...', 'class Node:', '    def __init__(self, value):', '        self.value = value', '        self.next = None', '', 'head = Node(5)', 'head.next = Node(2)', 'head.next.next = Node(9)', '', 'print(head.value)', 'print(head.next.value)'],
    typing: [{ from: 30.4, to: 32.6, a: 1, b: 1 }, { from: 38.4, to: 42.4, a: 2, b: 5 }, { from: 43.6, to: 46, a: 7, b: 9 }, { from: 57.6, to: 59.6, a: 11, b: 12 }],
    steps: [
      { at: 46.4, line: 7, watch: [['head', '$9'], ['nodes', '1']] },
      { at: 49.6, line: 8, watch: [['head', '$9'], ['nodes', '2']] },
      { at: 54, line: 9, watch: [['head', '$9'], ['nodes', '3']] },
      { at: 60, line: 11, out: '5' },
      { at: 63, line: 12, out: '2' },
    ],
  },
  {
    from: 74, to: 116, file: 'walk.py',
    code: ['# Node and head as before', 'head.next.next.next = Node(4)', '', 'node = head', 'while node:', '    print(node.value)', '    node = node.next', '', '# item number 3, please', 'node = head', 'for hop in range(3):', '    node = node.next', 'print(node.value)'],
    typing: [{ from: 74.2, to: 76, a: 1, b: 2 }, { from: 77.4, to: 79.4, a: 4, b: 7 }, { from: 96.4, to: 98.8, a: 9, b: 13 }],
    steps: [
      { at: 76.2, line: 2, watch: [['nodes', '4']] },
      { at: 80.4, line: 4, watch: [['node', '5']] }, { at: 81.6, line: 6, out: '5', watch: [['node', '5']] },
      { at: HOPS[0]!, line: 7, watch: [['node', '2']] }, { at: 84.6, line: 6, out: '2' },
      { at: HOPS[1]!, line: 7, watch: [['node', '9']] }, { at: 87.4, line: 6, out: '9' },
      { at: HOPS[2]!, line: 7, watch: [['node', '4']] }, { at: 90.2, line: 6, out: '4' },
      { at: 91.6, line: 7, watch: [['node', 'None']] }, { at: 93.2, line: 5, watch: [['node', 'None']] },
      { at: 99.6, line: 10, watch: W('5', '0') },
      ...RUN2.map((a, i): Step => ({ at: a, line: 12, watch: W(['2', '9', '4'][i]!, String(i + 1)) })),
      { at: 106, line: 13, out: '4', watch: W('4', '3') },
    ],
  },
  {
    from: 116, to: 160, file: 'train.py',
    code: ['# 5, 2, 9, 4 as before', 'new = Node(8)', 'new.next = head', 'head = new', '', '# take 2 out: point past it', 'prev = head.next', 'prev.next = prev.next.next', '', '# hang one on at the end', 'last = prev.next.next', 'last.next = Node(1)', 'last = last.next'],
    typing: [{ from: 118.4, to: 121.8, a: 1, b: 4 }, { from: 131.8, to: 134, a: 6, b: 8 }, { from: 143, to: 145.4, a: 10, b: 13 }],
    steps: [
      { at: 122.4, line: 2, watch: [['head', '5'], ['new', '8']] },
      { at: 124.4, line: 3, watch: [['head', '5'], ['new', '8'], ['new.next', '5']] },
      { at: 126.4, line: 4, watch: [['head', '8'], ['new', '8'], ['new.next', '5']] },
      { at: 134.4, line: 7, watch: [['prev', '5'], ['prev.next', '2']] },
      { at: 136.4, line: 8, watch: [['prev', '5'], ['prev.next', '9']] },
      { at: 145.8, line: 11, watch: [['last', '4'], ['last.next', 'None']] },
      { at: 147.4, line: 12, watch: [['last', '4'], ['last.next', '1']] },
      { at: 150.4, line: 13, watch: [['last', '1'], ['last.next', 'None']] },
      { at: 153.4, line: 0, in: 'head.next.next.value', out: '9' },
    ],
  },
  {
    from: 160, to: 190, file: 'last.py',
    code: ['# 8, 5, 9, 4, 1 as before', 'node = head', 'while node.next:', '    node = node.next', 'print(node.value)', 'print(node.next)'],
    typing: [{ from: 160.2, to: 164, a: 1, b: 6 }],
    steps: [
      { at: 164.4, line: 2, watch: W('8', '0') },
      ...LAST.map((a, i): Step => ({ at: a, line: 4, watch: W(['5', '9', '4', '1'][i]!, String(i + 1)) })),
      { at: 171.6, line: 5, out: '1' },
      { at: 173.2, line: 6, out: 'None' },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 28.6, 'What plays next?'],
    [29.4, 73.6, 'A value and an address'],
    [74.4, 115.6, 'Follow the arrows'],
    [116.4, 159.6, 'Couple and uncouple'],
    [160.4, 176.6, 'A one-way street'],
    [177, 189.4, 'Array or linked list?'],
  ],
  captions: [
    [4.8, 10.8, 'One video ends, the next begins. [o:Who decides?]'],
    [11, 15.2, 'Each video is one thing, stored [t:anywhere].'],
    [15.4, 19.6, 'It keeps a note: [p:who comes after me].'],
    [19.8, 24.8, 'Do that again and again, and you get a chain.'],
    [25, 28.6, 'This is a [t:linked list].'],
    [29.4, 35.4, 'Memory is crowded. An array needs [o:one long gap].'],
    [35.6, 38.4, 'Three in a row? [r:No room].'],
    [38.6, 43.2, 'A list is made of single pieces: [t:nodes].'],
    [43.4, 49.4, 'A node holds a value, and a pocket called [p:next].'],
    [49.6, 53.8, 'next says at which [p:address] the next node lives.'],
    [54, 59.8, 'The last one points to [r:None]: here it ends.'],
    [60, 65.4, 'We only keep the start. It is called the [t:head].'],
    [65.6, 73.6, 'Small gaps are fine now. The [p:arrows] keep order.'],
    [74.4, 79.6, 'How do we visit them all?'],
    [79.8, 84.4, 'Start at the head. Read. [p:Follow the arrow].'],
    [84.6, 91.4, 'Read again, follow again...'],
    [91.6, 96.2, '...until the arrow leads to [r:None]. Done!'],
    [96.4, 100.8, 'And item number 3? There is no shortcut.'],
    [101, 106, 'An array jumps. A list must [r:walk].'],
    [106.2, 111, 'Item 3 costs 3 hops. Item 3000 costs 3000.'],
    [111.2, 115.6, 'That is [r:O(n)]. So why use a list at all?'],
    [116.4, 122.2, 'Because it is a train. Watch the front.'],
    [122.4, 127.8, 'New wagon: hook it on, then move [p:head].'],
    [128, 131.6, 'In an array, everyone would have moved!'],
    [131.8, 136.2, 'Taking one out? Do not touch the wagons.'],
    [136.4, 140.2, 'Just let the arrow [r:skip] over it. Gone.'],
    [140.4, 142.8, 'We close the gap to look neat.'],
    [143, 147.2, 'If we remember the [s:last] wagon...'],
    [147.4, 152.8, '...adding at the end is quick as well.'],
    [153, 159.6, 'Each time, only [s:an arrow or two] changed: O(1).'],
    [160.4, 166.4, 'One catch: arrows only point [p:forward].'],
    [166.6, 172.8, 'At the end, the way back is [r:not known].'],
    [173, 176.6, 'You would have to start all over again.'],
    [177, 182.4, 'Often read by position? Take the [o:array].'],
    [182.6, 186, 'Often add at the front? Take the [t:list].'],
    [186.2, 189.4, 'And a [p:second arrow]? Next part!'],
  ],
  shots: [
    [0, 0, 0.4, 5, 0, -26, 10, 36, 1.17],
    [6, 0, 0.4, 5, 0, -14, 13, 36, 1.17],
    [17, 0, 0.4, 5, 0, 10, 15, 36, 1.17],
    [28.4, 0, 0.4, 5, 0, 22, 12, 35, 1.17],
    [30.8, 1, -0.7, 1.2, 0, 14, 36, 35.5, 0.96],
    [44, 1, -0.7, 1.4, 0, -6, 40, 35.5, 0.96],
    [56, 1, -0.7, 1.4, 0, -9, 37, 35.5, 0.96],
    [73.4, 1, -0.7, 1.4, 0, 10, 35, 35.5, 0.96],
    [75.8, 2, 0, 3.6, 0, 20, 15, 37.5, 1.05],
    [88, 2, 0, 3.6, 0, 0, 14, 37.5, 1.05],
    [98, 2, 0, 3.6, 0, -14, 17, 37.5, 1.05],
    [115.4, 2, 0, 3.4, 0.6, 14, 18, 37.5, 1.05],
    [117.8, 3, 0, 3.4, 0, 20, 14, 39.5, 1],
    [128, 3, 0, 3.4, 0, 0, 17, 39.5, 1],
    [138, 3, 0, 3.6, 0, -10, 15, 39.5, 1],
    [147, 3, 0, 3.2, 0, 4, 21, 39.5, 1],
    [159.4, 3, 0, 3.2, 0, 16, 19, 39.5, 1],
    [161.8, 4, 0, 3.8, 0, 18, 14, 36, 1.1],
    [175, 4, 0, 3.8, 0, -8, 15, 36, 1.1],
    [178.6, 4, -0.3, 4, 0, -10, 12, 36, 1.1],
    [190, 4, -0.3, 4, 0, 12, 13, 36, 1.1],
  ],
  build: (ctx) => playBeats(ctx, [videos, memory, walk, train, compare]),
};
