import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { bounce, C, clamp, hold, lerp, outBack, outCubic, seg, smooth, stepAt } from '../../ease';
import { col, hop, link, pop, type Kit, type V3 } from '../../kit';
import { edge } from '../../pieces';
import type { Program, SegmentScene, Step, Watch } from '../../segment';
import { clayTree, type Spot } from '../binary-tree/tree';
import { crowd, pawn } from './people';

const K = new THREE.Color();
const FLAT = 0.6;
/** A ring lying on the table, squeezed so that it fits the picture. */
const ringGeo = (k: Kit, r: number, w: number) => k.geo(`ring${r}|${w}`, () => new THREE.TorusGeometry(r, w, 10, 72));

/* ---------- 1 · news travels in rings ---------- */
const DAYS = [10.4, 13.6, 16.8], R = [3.3, 6, 8.7];
function news(k: Kit): Beat {
  const g = new THREE.Group(), people = crowd(k, 15);
  g.add(people.g);
  const spot = (i: number): V3 => { if (!i) return [0, 0, 0]; const d = Math.floor(Math.log2(i + 1)), n = 2 ** d, j = i + 1 - n, a = Math.PI * (1.0 + (2 * (j + 0.5)) / n + (d === 1 ? 0.5 : 0.0)); return [Math.cos(a) * R[d - 1]!, 0, Math.sin(a) * R[d - 1]! * FLAT]; };
  const rings = R.map((r, i) => { const m = k.mesh(ringGeo(k, r, 0.13), [C.teal, C.plum, C.rust][i]!); m.rotation.x = Math.PI / 2; g.add(m); return m; });
  const wave = [0, 1, 2].map(() => { const m = k.mesh(ringGeo(k, 1, 0.045), C.cream, false); m.rotation.x = Math.PI / 2; m.castShadow = false; g.add(m); return m; });
  const rods = Array.from({ length: 14 }, () => { const r = edge(k, C.ochre, 0.09); g.add(r); return r; });
  const you = k.tag('you', 1.5, C.ochre), days = ['day 1', 'day 2', 'day 3'].map((s, i) => { const o = k.tag(s, 1.35, [C.teal, C.plum, C.rust][i]!); o.position.set([0, 6, 0][i]!, 0.5, [2.3, 0.5, 5.7][i]!); g.add(o); return o; });
  you.position.set(0, 3.7, 0);
  g.add(you);
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  return {
    from: 0, to: 26, g,
    focus: (t) => track(t, [[8.4, [0, 1, 0.6]], [9.8, null], ...DAYS.map((d, i): [number, V3] => [d, spot(2 ** (i + 1) - 1)]), [18.6, null]]),
    update(t) {
      for (let i = 0; i < 15; i++) {
        const d = Math.floor(Math.log2(i + 1)), at = d ? DAYS[d - 1]! + 0.2 + (i + 1 - 2 ** d) * 0.08 : 0, p = spot(i), s = outBack(seg(t, 0.4 + i * 0.16, 1 + i * 0.16)), told = d ? smooth(seg(t, at, at + 0.4)) : 1;
        const jump = Math.abs(Math.sin(t * 3 + i)) * 0.22 * told * seg(t, 19.4, 20) + Math.sin(Math.PI * seg(t, at, at + 0.6)) * 0.9 * (d ? 1 : 0);
        people.put(i, p[0], 0.05 + jump, p[2], s, K.copy(col(C.stone)).lerp(col([C.ochre, C.teal, C.plum, C.rust][d]!), told));
        if (i) { const u = spot(Math.floor((i - 1) / 2)); link(rods[i - 1]!, a.set(u[0], 0.2, u[2]), b.set(p[0], 0.2, p[2]), outCubic(seg(t, at - 0.5, at + 0.1))); }
      }
      people.flush();
      rings.forEach((m, i) => { const p = outCubic(seg(t, DAYS[i]! - 0.2, DAYS[i]! + 0.7)); m.visible = p > 0.01; m.scale.set(Math.max(0.001, p), Math.max(0.001, p) * FLAT, 1); m.position.y = 0.1; });
      wave.forEach((m, i) => { const u = ((t * 0.32 + i / 3) % 1), r = 0.6 + u * 9; m.visible = t > 0.6 && t < 9.8 || t > 19; m.scale.set(r, r * FLAT, 1 - u * 0.8); m.position.y = 0.06; });
      pop(you, t, 3, 25.6);
      days.forEach((o, i) => pop(o, t, DAYS[i]! + 0.6, 25.6));
    },
  };
}

/* ---------- 2 · a queue decides who is next ---------- */
const TREE: Record<string, { at: V3; up?: string; lv: number }> = {
  A: { at: [0, 3.5, -5.4], lv: 0 }, B: { at: [-4.2, 1.95, -2.2], up: 'A', lv: 1 }, C: { at: [4.2, 1.95, -2.2], up: 'A', lv: 1 },
  D: { at: [-6.6, 0.5, 1.1], up: 'B', lv: 2 }, E: { at: [-2.2, 0.5, 1.1], up: 'B', lv: 2 }, F: { at: [2.2, 0.5, 1.1], up: 'C', lv: 2 }, G: { at: [6.6, 0.5, 1.1], up: 'C', lv: 2 },
};
const IDS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
/** joins the queue, leaves it (= is visited). */
const TIMES: Record<string, [on: number, off: number]> = { A: [31.8, 34], B: [36.6, 41.2], C: [38.4, 47.2], D: [43.6, 53], E: [45, 55.4], F: [49.4, 57.8], G: [50.8, 60.2] };
function queue(k: Kit): Beat {
  const g = new THREE.Group();
  const steps = ([[6, 3.5, 3, -5.6], [12.6, 1.95, 3, -2.5], [17.4, 0.5, 3, 0.9]] as const).map(([w, h, d, z], i) => { const b = k.box(w, h, d, ['#f3ddb4', '#efcf9f', '#e9c08b'][i]!, 0.2); b.position.set(0, h / 2, z); g.add(b); return { b, h }; });
  const folk = IDS.map((s) => { const p = pawn(k, s, C.blush); g.add(p.g); const rod = TREE[s]!.up ? edge(k, C.cream, 0.1) : null; if (rod) g.add(rod); return { s, ...p, rod }; });
  const belt = k.box(13.4, 0.45, 2.3, C.deep, 0.16), QX = (i: number) => -4.6 + i * 2.5;
  belt.position.set(-0.6, 0.23, 5.4);
  g.add(belt);
  const cards = IDS.map((s) => { const b = k.block(2, 1.5, 1.4, C.teal, s, 1.5, C.cream); g.add(b.g); return { s, ...b }; });
  const front = k.tag('front', 1.25, C.rust), back = k.tag('back', 1.25, C.teal);
  front.position.set(-8, 1.1, 5.6);
  back.position.set(7.2, 1.1, 5.6);
  g.add(front, back);
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  const place = (s: string, t: number) => IDS.slice(0, IDS.indexOf(s)).reduce((n, q) => n + 1 - smooth(seg(t, TIMES[q]![1], TIMES[q]![1] + 0.6)), 0);
  return {
    from: 26, to: 72, g,
    focus: (t) => {
      const ev = IDS.flatMap((s): [number, V3][] => { const [on, off] = TIMES[s]!, p = TREE[s]!.at; return [[on, [QX(place(s, on + 0.5)), 1.2, 6.2]], [off, [QX(0), 1.2, 6.2]], [off + 0.8, [p[0], p[1] + 1.6, p[2] + 0.6]]]; }).sort((x, y) => x[0] - y[0]);
      return track(t, [...ev, [62.4, null]]);
    },
    update(t) {
      steps.forEach((s, i) => { const p = outCubic(seg(t, 25.4 + i * 0.35, 26.2 + i * 0.35)); s.b.position.y = lerp(-s.h / 2 - 0.3, s.h / 2, p); });
      belt.position.y = lerp(-0.4, 0.23, smooth(seg(t, 28, 28.8)));
      folk.forEach((o, i) => {
        const at = 27 + i * 0.3, off = TIMES[o.s]![1], p = TREE[o.s]!.at, seen = smooth(seg(t, off + 0.8, off + 1.1)), now = hold(t, off + 0.5, off + (o.s < 'D' ? 5 : 2), 0.3), again = 62.8 + TREE[o.s]!.lv * 1.8 + (i % 4) * 0.12;
        pop(o.g, t, at);
        o.g.position.set(p[0], p[1] + 1.1 * Math.sin(Math.PI * seg(t, off + 0.6, off + 1.2)) + 0.8 * Math.sin(Math.PI * seg(t, again, again + 0.6)) + 0.03 * Math.sin(t * 2 + i), p[2]);
        o.paint(K.copy(col(C.blush)).lerp(col(C.teal), 0.75 * smooth(seg(t, TIMES[o.s]![0], TIMES[o.s]![0] + 0.4))).lerp(col(C.sage), seen).lerp(col(C.ochre), now * 0.8));
        if (o.rod) { const u = TREE[TREE[o.s]!.up!]!.at; link(o.rod, a.set(u[0], u[1] + 0.5, u[2] + 0.5), b.set(p[0], p[1] + 1.6, p[2]), outCubic(seg(t, at + 0.1, at + 0.7))); o.rod.material.color.copy(col(C.cream)).lerp(col(C.ochre), seg(t, TIMES[o.s]![0] - 0.2, TIMES[o.s]![0] + 0.2)); }
      });
      cards.forEach((c) => {
        const [on, off] = TIMES[c.s]!, p = TREE[c.s]!.at, x = QX(place(c.s, t)), come = smooth(seg(t, on, on + 0.9)), go = smooth(seg(t, off, off + 0.8));
        c.g.visible = t > on && t < off + 0.8;
        if (!c.g.visible) return;
        if (go > 0) hop(c.g, [QX(0), 1.22, 5.5], [p[0], p[1] + 1.8, p[2] + 0.8], go, 1.6);
        else hop(c.g, [p[0], p[1] + 1.8, p[2] + 0.8], [x, 1.22 + Math.sin(t * 2) * 0.03, 5.5], come, 1.4);
        c.g.scale.setScalar(Math.max(0.001, lerp(0.4, 1, come) * lerp(1, 0.3, go)));
        c.mat.color.copy(col(C.teal)).lerp(col(C.rust), smooth(clamp(1 - place(c.s, t))) * come);
      });
      pop(front, t, 29.4, 62.4);
      pop(back, t, 29.8, 62.4);
    },
  };
}

/* ---------- 3 · level by level: a cake with three floors ---------- */
const FLOOR = [78.6, 85, 91.8];
const CAKE: [r: number, top: number][] = [[2.3, 3], [5.6, 1.8], [8.9, 0.6]];
const CAKE_AT = (s: string): V3 => {
  const lv = TREE[s]!.lv; if (!lv) return [0, 3, 0];
  const a = { B: 200, C: 340, D: 164, E: 112, F: 68, G: 16 }[s]! * (Math.PI / 180), r = lv === 1 ? 4.05 : 7.2;
  return [Math.cos(a) * r, CAKE[lv]![1], (lv === 1 ? -Math.sin(a) : Math.sin(a)) * r * FLAT];
};
function levels(k: Kit): Beat {
  const g = new THREE.Group();
  const plates = CAKE.map(([r, top], i) => {
    const m = k.mesh(k.geo(`plate${i}`, () => new THREE.CylinderGeometry(r, r + 0.15, top, 64)), ['#f7e6c4', '#f0d3a4', '#e6bd88'][i]!);
    g.add(m);
    return { m, top };
  });
  const glow = CAKE.map(([r], i) => { const m = k.mesh(ringGeo(k, r, 0.16), [C.rust, C.teal, C.plum][i]!); m.rotation.x = Math.PI / 2; g.add(m); return m; });
  const folk = IDS.map((s) => { const p = pawn(k, s, C.blush, { nameH: 1.35 }); g.add(p.g); return { s, ...p }; });
  const signs = ['0 steps', '1 step', '2 steps'].map((s, i) => { const o = k.tag(s, 1.35, [C.rust, C.teal, C.plum][i]!); g.add(o); return o; });
  const near = k.tag('C: found on floor 1', 1.4, C.sage);
  g.add(near);
  return {
    from: 72, to: 112, g,
    focus: (t) => track(t, [[78.6, [0, 4.8, 0.6]], [81, null], [82.4, CAKE_AT('B')], [84, null], [85, CAKE_AT('B')], [87, null], [89, CAKE_AT('D')], [90.6, null], [91.8, CAKE_AT('E')], [94, null]]),
    update(t) {
      plates.forEach(({ m, top }, i) => { const p = outCubic(seg(t, 71.2 + (2 - i) * 0.4, 72 + (2 - i) * 0.4)); m.position.y = lerp(-top, top / 2, p); m.scale.z = FLAT; m.scale.x = 1; });
      glow.forEach((m, i) => {
        const p = smooth(seg(t, FLOOR[i]!, FLOOR[i]! + 0.8)), again = hold(t, 104 + i * 1.6, 106.2 + i * 1.6, 0.5);
        m.visible = p > 0.01; m.position.y = CAKE[i]![1] - 0.02 + again * 0.3;
        m.scale.set(lerp(0.3, 1, p), lerp(0.3, 1, p) * FLAT, 1);
      });
      folk.forEach((o, i) => {
        const lv = TREE[o.s]!.lv, p = CAKE_AT(o.s), at = FLOOR[lv]! + (i % 4) * 0.12, on = smooth(seg(t, at, at + 0.4)), next = lv ? hold(t, lv === 1 ? 82.4 + (i - 1) * 0.5 : 89 + (i - 3) * 0.4, FLOOR[lv]! + 0.3, 0.3) : 0, re = 104 + lv * 1.6 + (i % 4) * 0.1;
        pop(o.g, t, 73 + i * 0.22);
        o.g.position.set(p[0], p[1] + 0.9 * Math.sin(Math.PI * seg(t, at, at + 0.6)) + 0.7 * Math.sin(Math.PI * seg(t, re, re + 0.6)) + 0.25 * next * Math.abs(Math.sin(t * 5)), p[2]);
        o.paint(K.copy(col(C.blush)).lerp(col(C.ochre), next * 0.7).lerp(col([C.rust, C.teal, C.plum][lv]!), on).lerp(col(C.sage), o.s === 'C' ? hold(t, 97.4, 103.4) : 0));
      });
      signs.forEach((o, i) => { pop(o, t, FLOOR[i]! + 0.5, i === 0 ? 84 : i === 1 ? 91 : 97); o.position.set(i === 0 ? 3.4 : i === 1 ? 7.6 : 8.6, i === 0 ? 5.4 : 4.6, 0); });
      near.position.set(4.6, 6.4, 0);
      pop(near, t, 98, 103.4);
    },
  };
}

/* ---------- 4 · how many friends away? ---------- */
const PALS: Record<string, { at: [number, number]; n: number; found: number; from?: string; c: string }> = {
  you: { at: [-7.6, 0.4], n: 0, found: 117.6, c: C.ochre },
  cat: { at: [-3, -3.4], n: 1, found: 122.6, from: 'you', c: C.teal }, dog: { at: [-3.2, 3.6], n: 1, found: 124.8, from: 'you', c: C.teal },
  owl: { at: [2.4, -3.4], n: 2, found: 129, from: 'cat', c: C.plum }, bee: { at: [2.4, 3.6], n: 2, found: 135.4, from: 'dog', c: C.plum },
  fox: { at: [7.2, 0.2], n: 3, found: 139.6, from: 'owl', c: C.rust },
};
const LINKS: [string, string][] = [['you', 'cat'], ['you', 'dog'], ['cat', 'owl'], ['dog', 'owl'], ['dog', 'bee'], ['owl', 'fox'], ['bee', 'fox']];
const POP: Record<string, number> = { you: 120.4, cat: 127, dog: 131.4, owl: 137.6, bee: 142, fox: 143.4 };
const AGAIN = 133.2, DONE = 145.4;
function friends(k: Kit): Beat {
  const g = new THREE.Group(), at = (s: string): V3 => [PALS[s]!.at[0], 0.3, PALS[s]!.at[1]];
  const bases = Object.keys(PALS).map((s) => {
    const m = k.mesh(k.geo('stone', () => new THREE.CylinderGeometry(1.5, 1.7, 0.4, 28)), C.cream), p = pawn(k, s, C.stone, { nameH: 1.1, paper: PALS[s]!.c }), badge = k.block(1.15, 1.15, 0.6, PALS[s]!.c, String(PALS[s]!.n), 1.1, s === 'you' ? C.ink : C.cream), [x, z] = PALS[s]!.at;
    m.position.set(x, 0.2, z);
    g.add(m, p.g, badge.g);
    return { s, m, ...p, badge: badge.g };
  });
  const roads = LINKS.map(([a, b]) => { const r = edge(k, C.cream, 0.16); g.add(r); return { a, b, r }; });
  const seen = k.tag('already found', 1.35, C.rust), here = k.ball(0.35, '#ffd77a', 0.8);
  seen.position.set(0.8, 5.5, -2);
  g.add(seen, here);
  const u = new THREE.Vector3(), v = new THREE.Vector3();
  const PATH: [string, string][] = [['you', 'cat'], ['cat', 'owl'], ['owl', 'fox']];
  return {
    from: 112, to: 152, g,
    focus: (t) => {
      const top = (s: string): V3 => [PALS[s]!.at[0], 1.4, PALS[s]!.at[1] + 0.8];
      const ev: [number, V3 | null][] = [...Object.keys(PALS).flatMap((s): [number, V3][] => [[POP[s]!, top(s)], ...(s === 'you' ? [] : [[PALS[s]!.found, top(s)] as [number, V3]])]), [AGAIN, top('owl')], [DONE, top('fox')], [147.4, null]];
      return track(t, ev.sort((a, b) => a[0] - b[0]));
    },
    update(t) {
      const order = Object.keys(POP), n = stepAt(t, order.map((s) => POP[s]!)), cur = n >= 0 && t < DONE ? order[n] : undefined;
      bases.forEach((o, i) => {
        const p = at(o.s), e = PALS[o.s]!, f = smooth(seg(t, e.found, e.found + 0.4)), a = 112 + i * 0.35, happy = PATH.flat().includes(o.s) ? hold(t, DONE + 0.4, 151) : 0;
        pop(o.m, t, a);
        pop(o.g, t, a + 0.2);
        o.g.position.set(p[0], 0.4 + Math.sin(Math.PI * seg(t, e.found, e.found + 0.6)) * 0.9 + happy * 0.35 * Math.abs(Math.sin(t * 3 + i)) + 0.03 * Math.sin(t * 2 + i), p[2]);
        o.paint(K.copy(col(C.stone)).lerp(col(e.c), f));
        o.m.material.color.copy(col(C.cream)).lerp(col('#ffd77a'), cur === o.s ? 1 : 0);
        pop(o.badge, t, e.found + 0.2);
        o.badge.position.set(p[0] + (p[2] > 2 ? 1.6 : 1.25), (p[2] > 2 ? 2 : 2.9) + Math.sin(t * 2 + i) * 0.05, p[2]);
      });
      roads.forEach((r, i) => {
        const used = PALS[r.b]!.from === r.a, on = used ? smooth(seg(t, PALS[r.b]!.found - 0.5, PALS[r.b]!.found)) : 0, path = PATH.some(([a, b]) => a === r.a && b === r.b);
        const fin = path ? smooth(seg(t, DONE + 0.2, DONE + 0.8)) : 0, miss = r.a === 'dog' && r.b === 'owl' ? hold(t, AGAIN - 0.2, AGAIN + 1.6) : 0;
        const A = at(r.a), B = at(r.b);
        link(r.r, u.set(A[0], 0.25, A[2]), v.set(B[0], 0.25, B[2]), outCubic(seg(t, 113.6 + i * 0.25, 114.2 + i * 0.25)));
        r.r.material.color.copy(col(C.cream)).lerp(col(C.ochre), on).lerp(col(C.rust), miss).lerp(col(C.sage), fin);
      });
      // a spark runs over every road that is being tried
      const runs: [string, string, number][] = [...Object.entries(PALS).filter(([, e]) => e.from).map(([s, e]): [string, string, number] => [e.from!, s, e.found]), ['dog', 'owl', AGAIN]];
      const run = runs.find((e) => t > e[2] - 0.8 && t < e[2] + 0.1), lap = t > DONE + 0.6 ? ((t - DONE - 0.6) * 0.42) % 1 : -1;
      here.visible = !!run || lap >= 0;
      if (run) { const A = at(run[0]), B = at(run[1]), p = smooth(seg(t, run[2] - 0.8, run[2])); here.position.set(lerp(A[0], B[0], p), 0.9, lerp(A[2], B[2], p)); }
      else if (lap >= 0) { const m = Math.min(2, Math.floor(lap * 3)), e = PATH[m]!, A = at(e[0]), B = at(e[1]), p = lap * 3 - m; here.position.set(lerp(A[0], B[0], p), 0.9, lerp(A[2], B[2], p)); }
      pop(seen, t, AGAIN, 135.2);
    },
  };
}

/* ---------- 5 · deep or wide ---------- */
function choose(k: Kit): Beat {
  const g = new THREE.Group();
  const DFS = [1, 2, 5, 3, 4, 6, 7], BFS = [1, 2, 3, 4, 5, 6, 7];
  const shape = (x: number, nums: number[], c: string): Spot[] => nums.map((n, i) => { const d = Math.floor(Math.log2(i + 1)), m = 2 ** d, j = i + 1 - m; return { id: `n${i}`, text: String(n), at: [x + ((j + 0.5) / m - 0.5) * 8, 7.6 - d * 2, 0], up: i ? `n${Math.floor((i - 1) / 2)}` : undefined, color: c, r: 0.8 }; });
  const sides = [{ x: -4.9, nums: DFS, c: C.plum, name: 'stack: deep' }, { x: 4.9, nums: BFS, c: C.teal, name: 'queue: wide' }].map((s) => {
    const tree = clayTree(k, shape(s.x, s.nums, C.stone), { rod: 0.12 }), sign = k.block(7.6, 1.6, 1.3, s.c, s.name, 1.4, C.cream);
    sign.g.position.set(s.x, 0.85, 1.6);
    g.add(tree.g, sign.g);
    return { ...s, tree, sign: sign.g };
  });
  const uses = ['fewest stops', 'friend tips', 'nearest first'].map((s, i) => { const b = k.block(5.8, 1.6, 1.4, [C.ochre, C.teal, C.rust][i]!, s, 1.3, i ? C.cream : C.ink); g.add(b.g); return b.g; });
  const verdict = k.plaque('O(n)', 'each one once', C.sage);
  verdict.scale.setScalar(1.15);
  g.add(verdict);
  return {
    from: 152, to: 188, g,
    focus: (t) => track(t, [[159.4, [-4.9, 1, 2.4]], [160.8, null], [162.4, [4.9, 1, 2.4]], [164, null]]),
    update(t) {
      const away = smooth(seg(t, 172.6, 173.6));
      sides.forEach((s, side) => {
        const phase = (t - 154.6) % 6;
        s.tree.g.visible = away < 1;
        s.tree.g.position.y = -away * 12;
        s.tree.render(t, {
          show: (id) => outBack(seg(t, 151.6 + Number(id[1]) * 0.14 + side * 0.3, 152.2 + Number(id[1]) * 0.14 + side * 0.3)),
          tint: (id) => { const n = s.nums[Number(id[1])]!; return t < 154.6 ? null : [s.c, smooth(seg(phase, n * 0.6 - 0.5, n * 0.6 - 0.2)) * (1 - seg(phase, 5.4, 5.8))]; },
          shift: (id) => { const n = s.nums[Number(id[1])]!; return t < 154.6 ? null : [0, 0.35 * Math.sin(Math.PI * seg(phase, n * 0.6 - 0.5, n * 0.6 + 0.1)), 0]; },
        });
        pop(s.sign, t, 153.4 + side * 0.4);
        s.sign.position.y = 0.85 - away * 6 + 0.25 * Math.sin(Math.PI * seg(t, side ? 162.4 : 159.4, side ? 163.2 : 160.2));
      });
      verdict.visible = t > 173.4;
      verdict.position.set(0, lerp(12, 0, bounce(seg(t, 173.4, 174.2))), -1.4);
      uses.forEach((u, i) => { pop(u, t, 175.6 + i * 0.9); u.position.set((i - 1) * 6.3, 0.95 + Math.sin(t * 1.8 + i) * 0.08, 4); });
    },
  };
}

/* ---------- the monitor ---------- */
const w = (...x: [string, string][]): Watch => x;
const lineAt = (t: number) => IDS.filter((s) => TIMES[s]![0] <= t && TIMES[s]![1] > t).join(' ') || 'empty';
const queueSteps: Step[] = IDS.flatMap((s, i): Step[] => {
  const [, off] = TIMES[s]!, kids = IDS.filter((q) => TREE[q]!.up === s);
  return [
    { at: off, line: 6, watch: w(['node', s], ['line', lineAt(off)]) },
    { at: off + 0.8, line: 7, out: IDS.slice(0, i + 1).join(' '), watch: w(['node', s], ['line', lineAt(off)]) },
    ...kids.map((q, n): Step => ({ at: TIMES[q]![0], line: n ? 11 : 9, watch: w(['node', s], ['line', lineAt(TIMES[q]![0])]) })),
  ];
});
const fw = (name: string, line: string[], more?: [string, string]): Watch => w(['name', name], ['line', line.join(' ') || 'empty'], ...(more ? [more] : []));
const program: Program[] = [
  {
    from: 0, to: 26, file: 'news.py',
    code: ['# each person tells two others', 'new = 1', 'for day in range(1, 4):', '    new = new * 2', '    print("day", day, "new:", new)'],
    typing: [{ from: 4.9, to: 8, a: 1, b: 5 }],
    steps: [
      { at: 8.4, line: 2, watch: w(['new', '1']) },
      ...DAYS.map((at, i): Step => ({ at, line: 5, out: `day ${i + 1} new: ${2 ** (i + 1)}`, watch: w(['day', String(i + 1)], ['new', String(2 ** (i + 1))]) })),
    ],
  },
  {
    from: 26, to: 72, file: 'queue.py',
    code: ['from collections import deque', 'from tree import root', '', 'line = deque([root])', 'while line:', '    node = line.popleft()', '    print(node.value, end=" ")', '    if node.left:', '        line.append(node.left)', '    if node.right:', '        line.append(node.right)'],
    typing: [{ from: 26.2, to: 31, a: 1, b: 11 }],
    steps: [{ at: 31.8, line: 4, watch: w(['line', 'A']) }, ...queueSteps],
  },
  {
    from: 72, to: 112, file: 'levels.py',
    code: ['from tree import root', '', 'line, steps = [root], 0', 'while line:', '    names = [n.value for n in line]', '    print(steps, names)', '    below = []', '    for n in line:', '        if n.left:', '            below.append(n.left)', '        if n.right:', '            below.append(n.right)', '    line = below', '    steps += 1'],
    typing: [{ from: 72.2, to: 77.4, a: 1, b: 14 }],
    steps: [
      { at: 77.8, line: 3, watch: w(['steps', '0'], ['line', 'A']) },
      { at: FLOOR[0]!, line: 6, out: "0 ['A']", watch: w(['steps', '0'], ['line', 'A']) },
      { at: 82.4, line: 10, watch: w(['steps', '0'], ['below', 'B']) },
      { at: 83.2, line: 12, watch: w(['steps', '0'], ['below', 'B C']) },
      { at: 84.2, line: 13, watch: w(['steps', '0'], ['line', 'B C']) },
      { at: FLOOR[1]!, line: 6, out: "1 ['B', 'C']", watch: w(['steps', '1'], ['line', 'B C']) },
      { at: 89, line: 10, watch: w(['steps', '1'], ['below', 'D']) },
      { at: 90, line: 12, watch: w(['steps', '1'], ['below', 'D E F G']) },
      { at: 91, line: 13, watch: w(['steps', '1'], ['line', 'D E F G']) },
      { at: FLOOR[2]!, line: 6, out: "2 ['D', 'E', 'F', 'G']", watch: w(['steps', '2'], ['line', 'D E F G']) },
    ],
  },
  {
    from: 112, to: 152, file: 'friends_away.py',
    code: ['from collections import deque', 'from friends import friends', '', 'far = {"you": 0}', 'line = deque(["you"])', 'while line:', '    name = line.popleft()', '    for pal in friends[name]:', '        if pal not in far:', '            far[pal] = far[name] + 1', '            line.append(pal)', '', 'print("fox:", far["fox"], "steps")'],
    typing: [{ from: 112.2, to: 117, a: 1, b: 13 }],
    steps: [
      { at: PALS.you!.found, line: 4, watch: fw('-', ['you'], ['you', '0']) },
      { at: POP.you!, line: 7, watch: fw('you', []) },
      { at: PALS.cat!.found, line: 10, watch: fw('you', [], ['cat', '1']) },
      { at: PALS.dog!.found, line: 10, watch: fw('you', ['cat'], ['dog', '1']) },
      { at: POP.cat!, line: 7, watch: fw('cat', ['dog']) },
      { at: PALS.owl!.found, line: 10, watch: fw('cat', ['dog'], ['owl', '2']) },
      { at: POP.dog!, line: 7, watch: fw('dog', ['owl']) },
      { at: AGAIN, line: 9, watch: fw('dog', ['owl'], ['owl', '2']) },
      { at: PALS.bee!.found, line: 10, watch: fw('dog', ['owl'], ['bee', '2']) },
      { at: POP.owl!, line: 7, watch: fw('owl', ['bee']) },
      { at: PALS.fox!.found, line: 10, watch: fw('owl', ['bee'], ['fox', '3']) },
      { at: POP.bee!, line: 7, watch: fw('bee', ['fox']) },
      { at: POP.fox!, line: 7, watch: fw('fox', []) },
      { at: DONE, line: 13, out: 'fox: 3 steps', watch: w(['you', '0'], ['fox', '3']) },
    ],
  },
  {
    from: 152, to: 188, file: 'who_is_next.py',
    code: ['from collections import deque', 'waiting = ["first", "next", "last"]', '', '# a stack takes the newest', 'stack = list(waiting)', 'print("stack:", stack.pop())', '', '# a queue takes the oldest', 'line = deque(waiting)', 'print("queue:", line.popleft())'],
    typing: [{ from: 152.2, to: 156.6, a: 1, b: 10 }],
    steps: [
      { at: 157.6, line: 2, watch: w(['waiting', '3']) },
      { at: 159.4, line: 6, out: 'stack: last', watch: w(['newest', 'last']) },
      { at: 162.4, line: 10, out: 'queue: first', watch: w(['oldest', 'first']) },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 25.6, 'News travels in rings'],
    [26.4, 71.6, 'First come, first served'],
    [72.4, 111.6, 'One floor at a time'],
    [112.4, 151.6, 'How far is the fox?'],
    [152.4, 187.4, 'Deep or wide?'],
  ],
  captions: [
    [4.8, 10, 'You hear great news. Whom do you [o:tell first]?'],
    [10.4, 13.4, 'Day 1: your two closest friends.'],
    [13.6, 16.6, 'Day 2: each of them tells two more.'],
    [16.8, 20, 'Day 3: eight new people. It spreads [t:in rings].'],
    [20.2, 25.6, 'A search can spread the same way: [s:near before far].'],
    [26.4, 31.6, 'Breadth-first search, or BFS, needs [t:a line].'],
    [31.8, 35.8, 'A is alone in line, so A is [o:visited first].'],
    [36, 40.8, 'Its children B and C join [t:at the back].'],
    [41, 46.8, 'Now B is in front. Its children line up [t:behind C].'],
    [47, 52.4, 'Then C. Its children go to the back too.'],
    [52.6, 57.2, 'Only now, the floor below: D, E...'],
    [57.4, 62.4, '...F and G. The line is empty: [s:done].'],
    [62.6, 71.6, 'A queue is [o:fair]: who came first, goes first.'],
    [72.4, 77.4, 'Take a whole floor at once, and [o:count].'],
    [77.6, 81.8, 'Floor 0: only A. We need [r:0 steps].'],
    [82, 84.8, 'Collect everyone just below...'],
    [85, 88.6, '...that is floor 1: B and C, [t:1 step] away.'],
    [88.8, 91.6, 'Collect again...'],
    [91.8, 97, '...floor 2: D, E, F and G, [p:2 steps] away.'],
    [97.2, 103.4, 'Looking for C? A dive would visit B, D, E first.'],
    [103.6, 111.6, 'BFS never looks far before all [s:near ones] are seen.'],
    [112.4, 117.2, 'You and the [r:fox] are not friends. How far apart?'],
    [117.4, 121.8, 'Start with [o:you], 0 steps away.'],
    [122, 126.6, 'Your friends cat and dog: [t:1 step].'],
    [126.8, 131, "Then the cat's friend, the owl: [p:2 steps]."],
    [131.2, 135, 'The dog knows the owl too. [r:Already found], skip!'],
    [135.2, 139.2, 'But the bee is new: also 2 steps.'],
    [139.4, 145, 'The owl knows the fox: [r:3 steps].'],
    [145.2, 151.6, 'First time found means [s:shortest way]. Always!'],
    [152.4, 159, 'So you now know two ways to walk a tree.'],
    [159.2, 162.2, 'A [p:stack] takes the newest: it goes [p:deep].'],
    [162.4, 167.8, 'A [t:queue] takes the oldest: it goes [t:wide].'],
    [168, 173.2, 'Any way will do? Deep. The shortest? [s:Wide].'],
    [173.4, 177.6, 'Both visit each node once: [s:O(n)].'],
    [177.8, 182.6, 'Maps, games and friend tips look [t:nearby first].'],
    [182.8, 187.4, 'Next: search trees as [p:sets and maps].'],
  ],
  shots: [
    [0, 0, 0, 1.2, 0, 12, 26, 37, 1],
    [4.4, 0, 0, 1.2, 0.4, 6, 30, 39, 1],
    [15, 0, 0, 1.2, 0.4, -8, 32, 39, 1],
    [25.4, 0, 0, 1.2, 0.4, 6, 29, 40, 1],
    [28.4, 1, 0, 3, 0.4, 12, 19, 39, 1.06],
    [42, 1, 0, 3, 0.4, -4, 21, 38, 1.06],
    [56, 1, 0, 3, 0.4, -12, 19, 39, 1.06],
    [71, 1, 0, 3, 0.4, 6, 18, 39, 1.06],
    [74.4, 2, 0, 2, 0, 12, 24, 39, 1.04],
    [90, 2, 0, 2, 0, -4, 27, 38, 1.04],
    [111, 2, 0, 2, 0, 10, 23, 39, 1.04],
    [114.4, 3, 0, 1.4, 0.2, 10, 27, 39, 1],
    [131, 3, 0, 1.4, 0.2, -4, 29, 38, 1],
    [151, 3, 0, 1.4, 0.2, 8, 25, 38, 1],
    [154.4, 4, 0, 4, 0, 10, 13, 38, 1.08],
    [170, 4, 0, 4, 0, -8, 14, 38, 1.08],
    [175, 4, 0, 3.2, 0.6, -4, 16, 37, 1.02],
    [188, 4, 0, 3.2, 0.6, 10, 17, 38, 1.02],
  ],
  build: (ctx) => playBeats(ctx, [news, queue, levels, friends, choose]),
};
