import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { bounce, C, clamp, CLAYS, hold, keys, lerp, outBack, seg, smooth, stepAt } from '../../ease';
import { arc, col, hop, link, pop, type Kit, type V3 } from '../../kit';
import { edge, flip, node, pointer } from '../../pieces';
import type { Program, SegmentScene, Step, Watch } from '../../segment';

const K = new THREE.Color();
const v3 = (p: V3) => new THREE.Vector3(...p);

/* ---------- 1 · a sunflower ---------- */
function flower(k: Kit): Beat {
  const g = new THREE.Group(), head = new THREE.Group(), SEEDS = 210, R = 3.3, GOLD = Math.PI * (3 - Math.sqrt(5));
  const stem = k.tube(new THREE.CatmullRomCurve3([v3([0.8, 0, -0.6]), v3([0.3, 2, -0.7]), v3([0, 5.6, -0.7])]), C.sage, 0.32, false);
  const leafGeo = k.geo('fibleaf', () => new THREE.SphereGeometry(1, 20, 14).scale(1.7, 0.7, 0.25).translate(1.6, 0, 0));
  const leaves = [[0.4, 1.4, 0.5], [0.4, 0.9, 2.7]].map(([x, y, r]) => { const m = k.mesh(leafGeo, C.sage); m.position.set(x!, y!, -0.6); m.rotation.z = r!; g.add(m); return m; });
  const petalGeo = k.geo('fibpetal', () => new THREE.SphereGeometry(1, 20, 14).scale(0.52, 1.15, 0.2).translate(0, 3.9, 0));
  const petals = Array.from({ length: 21 }, (_, i) => { const m = k.mesh(petalGeo, i % 2 ? C.ochre : '#f4c052'); m.rotation.z = (i / 21) * Math.PI * 2; m.position.z = i % 2 ? -0.35 : -0.15; head.add(m); return m; });
  const dish = k.mesh(k.geo('fibdish', () => new THREE.SphereGeometry(1, 36, 24).scale(R + 0.2, R + 0.2, 0.5)), C.deep);
  const seeds = k.mob(k.geo('fibseed', () => new THREE.SphereGeometry(0.2, 12, 9)), SEEDS, false);
  head.add(dish, seeds.m);
  head.position.set(0, 5.9, 0);
  const one = k.tag('21 this way', 1.4, C.teal), two = k.tag('34 that way', 1.4, C.rust);
  one.position.set(-5.4, 1.4, 2); two.position.set(5.4, 1.4, 2);
  g.add(stem.mesh, head, one, two);
  return {
    from: 0, to: 22, g,
    focus: (t) => track(t, [[7.6, [-2, 6.8, 0.8]], [9.6, null], [14.6, [0, 5.9, 0.8]], [16.8, null], [17.6, [2, 6.8, 0.8]], [19.4, null]]),
    update(t) {
      stem.draw(smooth(seg(t, 0.2, 1.2)));
      leaves.forEach((l, i) => pop(l, t, 0.8 + i * 0.2));
      petals.forEach((p, i) => { pop(p, t, 1 + i * 0.07); p.rotation.x = Math.sin(t * 1.3 + i) * 0.035; });
      pop(dish, t, 0.5);
      head.rotation.set(-0.08, Math.sin(t * 0.6) * 0.1, Math.sin(t * 0.45) * 0.06);
      const a = seg(t, 7.6, 11.4) * 21, b = seg(t, 12.2, 16.4) * 34, fadeA = 1 - seg(t, 11.6, 12.2);
      for (let i = 0; i < SEEDS; i++) {
        const d = Math.sqrt((i + 0.5) / SEEDS), r = R * d, an = i * GOLD, at = 1 + (i / SEEDS) * 2.6;
        const m1 = i % 21, m2 = i % 34, on1 = clamp(a - m1) * fadeA, on2 = clamp(b - m2);
        K.copy(col('#5b3a2c')).lerp(col(C.ochre), 0.18 * d);
        if (on1 > 0) K.lerp(col(m1 % 3 === 0 ? C.teal : m1 % 3 === 1 ? C.cream : C.sage), on1);
        if (on2 > 0) K.lerp(col(m2 % 2 ? C.cream : C.rust), on2);
        const wave = Math.max(on1 * (a - m1 < 3 ? 1 : 0), on2 * (b - m2 < 3 ? 1 : 0));
        seeds.put(i, Math.cos(an) * r, Math.sin(an) * r, 0.52 * Math.sqrt(1.05 - d * d) + wave * 0.25, outBack(seg(t, at, at + 0.5)) * (0.7 + 0.42 * d), undefined, K);
      }
      seeds.flush();
      pop(one, t, 9.4, 21.4);
      pop(two, t, 14.4, 21.4);
    },
  };
}

/* ---------- 2 · squares that always fit ---------- */
const GROW = [26.6, 26.9, 30, 33.4, 36.4, 39];
const SQ: [x: number, y: number, s: number][] = [[0, 0, 1], [1, 0, 1], [0, 1, 2], [-3, 0, 3], [-3, -5, 5], [2, -5, 8]];
function squares(k: Kit): Beat {
  const g = new THREE.Group(), U = 0.98, mx = (x: number) => (x - 3.5) * U, my = (y: number) => 0.75 + (y + 5) * U;
  const frame = k.box(13 * U + 0.9, 8 * U + 0.9, 0.7, C.deep, 0.3);
  g.add(frame);
  const hues = [C.cream, C.blush, C.sage, C.ochre, C.teal, C.plum];
  const tiles = SQ.map(([x, y, s], i) => {
    const b = k.block(s * U - 0.07, s * U - 0.07, 0.9, hues[i]!, String(s), Math.min(3.6, s * U * 0.95), i > 3 ? C.cream : C.ink);
    g.add(b.g);
    return { b, p: [mx(x + s / 2), my(y + s / 2), 0.7] as V3 };
  });
  const turns: [number, number, number, number][] = [[1, 1, 1, 180], [1, 1, 1, 270], [0, 1, 2, 0], [0, 0, 3, 90], [2, 0, 5, 180], [2, 3, 8, 270]];
  const pts = turns.flatMap(([cx, cy, r, a0], n) => Array.from({ length: 13 }, (_, i) => {
    const a = ((a0 + i * 7.5) * Math.PI) / 180;
    return new THREE.Vector3(mx(cx + r * Math.cos(a)), my(cy + r * Math.sin(a)), 1.32);
  }).slice(n ? 1 : 0));
  const spiral = k.tube(new THREE.CatmullRomCurve3(pts), C.rust, 0.13, false, 120);
  const sums = ['1 + 1 = 2', '1 + 2 = 3', '2 + 3 = 5', '3 + 5 = 8'].map((s) => { const e = k.tag(s, 1.5, C.rust); e.position.set(0, 9.6, 1.4); g.add(e); return e; });
  g.add(spiral.mesh);
  return {
    from: 22, to: 46, g,
    focus: (t) => track(t, [[26.6, tiles[0]!.p], [28.4, null], ...GROW.slice(2).map((a, i): [number, V3] => [a, tiles[i + 2]!.p]), [41, null]]),
    update(t) {
      frame.position.set(0, lerp(-9, my(-1), smooth(seg(t, 22.2, 23.8))), 0);
      tiles.forEach(({ b, p }, i) => {
        const a = GROW[i]!, q = smooth(seg(t, a, a + 0.9));
        const used = i < 5 ? Math.max(hold(t, GROW[Math.max(2, i + 1)]! - 0.9, GROW[Math.max(2, i + 1)]! + 1, 0.4), i < 4 ? hold(t, GROW[i + 2]! - 0.9, GROW[i + 2]! + 1, 0.4) : 0) : 0;
        b.g.visible = q > 0;
        b.g.position.set(p[0], p[1], p[2] + (1 - q) * 13 + used * 0.35 + Math.sin(t * 1.6 - i) * 0.05);
        b.g.scale.setScalar(Math.max(0.001, 0.4 + 0.6 * q));
        b.mat.color.copy(col(hues[i]!)).lerp(col(C.rust), used * 0.3);
      });
      sums.forEach((s, i) => pop(s, t, GROW[i + 2]! - 0.5, GROW[i + 3] ? GROW[i + 3]! - 0.6 : 42.4));
      spiral.draw(smooth(seg(t, 41.2, 44)));
    },
  };
}

/* ---------- 3 · the recursion tree of fib(5) ---------- */
const ASK = [5, 4, 3, 2, 1, 2, 3, 2, 1], UPPER = [-1, 0, 1, 2, 2, 1, 0, 6, 6];
const SPOT: V3[] = [[1, 9.3, 0], [-3, 7, 0], [-5.6, 4.7, 0], [-7.2, 2.2, 0], [-4, 2.2, 0], [-0.4, 4.7, 0], [5, 7, 0], [3.4, 4.7, 0], [6.8, 4.7, 0]];
const ORDER: [n: number, kind: 'ask' | 'back'][] = [[0, 'ask'], [1, 'ask'], [2, 'ask'], [3, 'ask'], [4, 'ask'], [2, 'back'], [5, 'ask'], [1, 'back'], [6, 'ask'], [7, 'ask'], [8, 'ask'], [6, 'back'], [0, 'back']];
const EV = ORDER.map((_, i) => 54 + i * 1.5);
const FIB = [0, 1, 1, 2, 3, 5];
function tree(k: Kit): Beat {
  const g = new THREE.Group();
  const born = ASK.map((_, i) => EV[ORDER.findIndex((o) => o[0] === i && o[1] === 'ask')]!);
  const done = ASK.map((n, i) => (n <= 2 ? born[i]! + 0.7 : EV[ORDER.findIndex((o) => o[0] === i && o[1] === 'back')]!));
  const nodes = ASK.map((n, i) => { const o = node(k, String(n), C.teal, 1.12); g.add(o.g); const p = SPOT[i]!; o.g.position.set(...p); return o; });
  const rods = ASK.map((_, i) => { const e = edge(k, C.cream, 0.13); g.add(e); return e; });
  const back = ASK.map((n) => { const b = k.block(1.25, 1.25, 1.25, C.ochre, String(FIB[n]), 1.15); g.add(b.g); return b.g; });
  const names = [k.tag('fib(5)', 1.4, C.teal), k.tag('answers 1', 1.4, C.sage), k.tag('fib(3): 2 times', 1.4, C.plum), k.tag('fib(2): 3 times', 1.4, C.rust), k.tag('9 calls', 1.6, C.rust)] as const;
  names[0].position.set(4.6, 9.7, 0); names[1].position.set(-7.4, 0.3, 1.4);
  for (const i of [2, 3, 4] as const) names[i].position.set(-5.4, 9.6, 0);
  g.add(...names);
  return {
    from: 46, to: 88, g,
    focus: (t) => {
      const i = stepAt(t, EV);
      if (i >= 0 && t < 74) return SPOT[ORDER[i]![0]]!;
      return track(t, [[74, SPOT[0]!], [75.8, null], [76.6, SPOT[2]!], [78.4, null], [80, SPOT[5]!], [82, null], [83.6, SPOT[0]!], [85, null]]);
    },
    update(t) {
      nodes.forEach((o, i) => {
        const three = ASK[i] === 3 ? hold(t, 76.6, 79.8, 0.4) : 0, two = ASK[i] === 2 ? hold(t, 80, 83.4, 0.4) : 0, all = Math.sin(Math.PI * seg(t, 83.6 + i * 0.16, 84.2 + i * 0.16));
        pop(o.g, t, born[i]!);
        o.g.position.y = SPOT[i]![1] + Math.sin(t * 1.5 + i * 0.8) * 0.06;
        o.g.scale.multiplyScalar(1 + 0.18 * Math.max(three, two) * (1 + 0.3 * Math.sin(t * 7)) + 0.2 * all);
        o.mat.color.copy(col(C.teal)).lerp(col(C.sage), smooth(seg(t, done[i]!, done[i]! + 0.4))).lerp(col(C.plum), three).lerp(col(C.rust), Math.max(two, all));
      });
      rods.forEach((e, i) => {
        const u = UPPER[i]!;
        if (u < 0) { e.visible = false; return; }
        link(e, nodes[u]!.g.position, nodes[i]!.g.position, smooth(seg(t, born[i]! - 0.35, born[i]! + 0.15)));
      });
      back.forEach((b, i) => {
        const p = SPOT[i]!, u = UPPER[i]!, a = done[i]!, q = SPOT[Math.max(0, u)]!, go = smooth(seg(t, a + 0.35, a + 1.15));
        b.visible = t > a && (u < 0 ? t < 76.2 : go < 1);
        b.scale.setScalar(Math.max(0.001, outBack(seg(t, a, a + 0.35)) * (u < 0 ? 1.25 : 1)));
        b.position.set(lerp(p[0], q[0], u < 0 ? 0 : go), lerp(p[1] + (u < 0 ? 0 : 0.9), q[1], u < 0 ? 0 : go), 2);
      });
      pop(names[0], t, 54.4, 73.6);
      pop(names[1], t, 58.9, 64);
      pop(names[2], t, 76.8, 80);
      pop(names[3], t, 80.2, 83.5);
      pop(names[4], t, 83.8, 87.4);
    },
  };
}

/* ---------- 4 · the tree of fib(11), grown in clay ---------- */
interface Twig { a: THREE.Vector3; b: THREE.Vector3; n: number; d: number }
function twigs(n: number) {
  const out: Twig[] = [];
  const go = (m: number, d: number, a: THREE.Vector3, dir: THREE.Vector3, side: THREE.Vector3) => {
    const b = a.clone().addScaledVector(dir, 0.32 + 0.15 * m);
    out.push({ a, b, n: m, d });
    if (m <= 2) return;
    const turned = side.clone().applyAxisAngle(dir, 1.25);
    for (const [next, an] of [[m - 1, -0.3], [m - 2, 0.66]] as const) {
      const nd = dir.clone().multiplyScalar(Math.cos(an)).addScaledVector(side, Math.sin(an)).normalize();
      go(next, d + 1, b, nd, turned.clone().addScaledVector(nd, -turned.dot(nd)).normalize());
    }
  };
  go(n, 0, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.05, 1, 0).normalize(), new THREE.Vector3(1, 0, 0));
  return out;
}
const COUNTS: [n: number, calls: string, at: number][] = [[5, '9', 95.8], [11, '177', 98.6], [30, '1664079', 101.6]];
function explode(k: Kit): Beat {
  const g = new THREE.Group(), crown = new THREE.Group(), T = twigs(11), leaves = T.filter((w) => w.n <= 2);
  const wood = k.mob(k.geo('fibtwig', () => new THREE.CylinderGeometry(0.8, 1, 1, 8)), T.length, false);
  const fruit = k.mob(k.geo('fibfruit', () => new THREE.SphereGeometry(0.42, 16, 12)), leaves.length);
  crown.add(wood.m, fruit.m);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), mid = new THREE.Vector3(), s = new THREE.Vector3(), dir = new THREE.Vector3();
  const board = k.block(7.8, 2, 1, C.rust), say = flip(k, COUNTS.map(([n, c]) => `fib(${n}): ${c}`), 1.55, C.cream, 7);
  say.g.position.z = 0.6;
  board.g.add(say.g);
  const verdict = k.plaque('O(2^n)', 'up to double', C.rust);
  verdict.rotation.y = -0.15;
  g.add(crown, board.g, verdict);
  return {
    from: 88, to: 112, g,
    focus: (t) => track(t, [[92.6, [0, 0.8, 0.4]], [94.4, null], [95.8, [-5.4, 1.8, 2.2]], [97.6, null], [98.6, [-5.4, 1.8, 2.2]], [100.4, null], [101.6, [-5.4, 1.8, 2.2]], [103.4, null]]),
    update(t) {
      crown.scale.setScalar(0.88);
      crown.rotation.y = 0.35 * Math.sin(t * 0.22) + t * 0.05;
      const p = (d: number) => smooth(seg(t, 87 + d * 0.55, 88 + d * 0.55));
      T.forEach((w, i) => {
        const e = p(w.d), r = Math.max(0.001, (0.035 + 0.026 * w.n) * clamp(e * 3));
        dir.subVectors(w.b, w.a);
        const len = dir.length() * e;
        mid.copy(w.a).addScaledVector(dir, e / 2);
        q.setFromUnitVectors(up, dir.normalize());
        wood.m.setMatrixAt(i, m4.compose(mid, q, s.set(r, Math.max(0.001, len), r)));
        wood.m.setColorAt(i, K.copy(col(C.deep)).lerp(col(C.ochre), w.d / 14));
      });
      wood.flush();
      const same = hold(t, 103.8, 112, 0.6);
      leaves.forEach((w, i) => {
        const a = 87.7 + w.d * 0.55, on = outBack(seg(t, a, a + 0.5)), two = w.n === 2;
        K.copy(col(two ? C.teal : CLAYS[5]!)).lerp(col(two ? C.rust : C.cream), same);
        fruit.put(i, w.b.x, w.b.y, w.b.z, on * (1 + (two ? 0.16 * same * (1 + Math.sin(t * 5)) : 0)), undefined, K);
      });
      fruit.flush();
      board.g.visible = t > 95.4;
      board.g.position.set(-5.4, lerp(13, 1.05, bounce(seg(t, 95.4, 96.1))), 1.6);
      say.show(t < 98.6 ? 'fib(5): 9' : t < 101.6 ? 'fib(11): 177' : 'fib(30): 1664079');
      verdict.visible = t > 106;
      verdict.position.set(6, lerp(13, 0, bounce(seg(t, 106, 106.8))), 4.6);
    },
  };
}

/* ---------- 5 · the notebook ---------- */
// fib(6) with a memo: 9 calls, 4 sums, the rest is read from the notebook
const MASK = [6, 5, 4, 3, 2, 1, 2, 3, 4], MUP = [-1, 0, 1, 2, 3, 3, 2, 1, 0];
const MSPOT: V3[] = [[3.4, 10.4, -1], [0.6, 8.8, -1], [-2.2, 7.2, -1], [-5, 5.6, -1], [-7.6, 3.9, -1], [-3, 4.3, -1], [0.3, 5.5, -1], [3.4, 7, -1], [6.4, 8.6, -1]];
const MORD: [n: number, kind: 'ask' | 'read' | 'write'][] = [[0, 'ask'], [1, 'ask'], [2, 'ask'], [3, 'ask'], [4, 'read'], [5, 'read'], [3, 'write'], [6, 'read'], [2, 'write'], [7, 'read'], [1, 'write'], [8, 'read'], [0, 'write']];
const MEV = MORD.map((_, i) => 119 + i * 1.4);
function notebook(k: Kit): Beat {
  const g = new THREE.Group(), px = (n: number) => (n - 3.5) * 2.45, Z = 4;
  const book = k.box(15.6, 0.6, 3.6, C.plum, 0.25);
  g.add(book);
  const born = MASK.map((_, i) => MEV[MORD.findIndex((o) => o[0] === i && o[1] !== 'write')]!);
  const solved = MASK.map((_, i) => { const w = MORD.findIndex((o) => o[0] === i && o[1] === 'write'); return w < 0 ? born[i]! + 0.3 : MEV[w]!; });
  const written = (n: number) => (n <= 2 ? 116.4 + n * 0.25 : solved[MASK.indexOf(n)]!);
  const pages = [1, 2, 3, 4, 5, 6].map((n) => {
    const p = k.box(2.2, 1.9, 0.5, C.paper, 0.15), no = k.text(`fib(${n})`, 0.8, '#7f3f72', 2), val = k.text(String([0, 1, 1, 2, 3, 5, 8][n]), 1.45, C.ink);
    no.position.set(0, 0.52, 0.3); val.position.set(0, -0.32, 0.3);
    p.add(no, val);
    g.add(p);
    return { n, p, val };
  });
  const nodes = MASK.map((n, i) => { const o = node(k, String(n), C.teal, 1); o.g.position.set(...MSPOT[i]!); g.add(o.g); return o; });
  const rods = MASK.map(() => { const e = edge(k, C.cream, 0.12); g.add(e); return e; });
  const spark = k.ball(0.42, C.ochre, 0.5);
  const known = k.tag('already known!', 1.4, C.sage);
  known.position.set(6.2, 5.6, 0);
  g.add(spark, known);
  return {
    from: 112, to: 146, g,
    focus: (t) => {
      const i = stepAt(t, MEV);
      if (i >= 0 && t < 137.4) { const [n, kind] = MORD[i]!; return kind === 'ask' ? MSPOT[n]! : [px(MASK[n]!), 1.6, Z + 0.4]; }
      return track(t, [[116.4, [px(1), 1.6, Z + 0.4]], [118, null], [137.6, [px(6), 1.6, Z + 0.4]], [139.4, null]]);
    },
    update(t) {
      book.position.set(0, lerp(-0.8, 0.3, smooth(seg(t, 112.6, 113.6))), Z);
      pages.forEach((e, i) => {
        const w = written(e.n);
        const read = MORD.reduce((m, [n, kind], j) => (kind === 'read' && MASK[n] === e.n ? Math.max(m, hold(t, MEV[j]!, MEV[j]! + 1.2, 0.3)) : m), 0);
        pop(e.p, t, 113.4 + i * 0.15);
        e.p.position.set(px(e.n), 1.55 + read * 0.7 + Math.sin(Math.PI * seg(t, w, w + 0.6)) * 0.5, Z);
        e.p.rotation.x = -0.12 + Math.sin(t * 1.4 + i) * 0.02;
        e.val.visible = t > w + 0.3;
        e.p.material.color.copy(col(C.paper)).lerp(col(C.sage), Math.max(read * 0.8, 0.35 * hold(t, w, w + 1.6, 0.4)));
      });
      nodes.forEach((o, i) => {
        const read = MORD.some((e) => e[0] === i && e[1] === 'read');
        pop(o.g, t, born[i]!);
        o.g.position.y = MSPOT[i]![1] + Math.sin(t * 1.5 + i) * 0.05;
        o.mat.color.copy(col(C.teal)).lerp(col(read ? C.sage : C.ochre), smooth(seg(t, solved[i]!, solved[i]! + 0.4)));
      });
      rods.forEach((e, i) => {
        const u = MUP[i]!;
        if (u < 0) { e.visible = false; return; }
        link(e, nodes[u]!.g.position, nodes[i]!.g.position, smooth(seg(t, born[i]! - 0.3, born[i]! + 0.15)));
      });
      // a ball of light runs from the notebook to the question, or back
      const j = stepAt(t, MEV);
      spark.visible = false;
      if (j >= 0) {
        const [n, kind] = MORD[j]!, page: V3 = [px(MASK[n]!), 2.2, Z + 0.6], at = MSPOT[n]!, p = smooth(seg(t, MEV[j]! + 0.1, MEV[j]! + 0.8));
        spark.visible = kind !== 'ask' && p > 0 && p < 1;
        hop(spark, kind === 'read' ? page : at, kind === 'read' ? at : page, p, 0.6);
      }
      pop(known, t, 128.8, 133.4);
    },
  };
}

/* ---------- 6 · two numbers walking up ---------- */
const VALS = [1, 1, 2, 3, 5, 8, 13, 21];
const WALK = [2, 3, 4, 5, 6, 7].map((_, j) => 153 + j * 1.6);
function stairs(k: Kit): Beat {
  const g = new THREE.Group(), sx = (i: number) => (i - 3.5) * 2.25, H = VALS.map((v) => 0.7 + Math.sqrt(v) * 1.08);
  const steps = VALS.map((v, i) => {
    const b = k.box(2.1, H[i]!, 2.4, C.deep, 0.2), top = k.block(1.7, 1.5, 1.5, C.ochre, String(v), 1.35);
    g.add(b, top.g);
    return { b, top };
  });
  const a = pointer(k, 'a', C.teal), b = pointer(k, 'b', C.rust);
  const halves = [C.teal, C.rust].map((c) => { const m = k.ball(0.5, c, 0.2); g.add(m); return m; });
  const verdict = k.plaque('O(n)', 'one short walk', C.sage);
  verdict.rotation.y = 0.2;
  g.add(a.g, b.g, verdict);
  const topY = (i: number) => H[i]! + 0.75;
  return {
    from: 146, to: 174, g,
    focus: (t) => {
      const i = stepAt(t, WALK);
      if (i >= 0 && t < 162.8) return [sx(i + 2), topY(i + 2), 1];
      return track(t, [[151.2, [sx(0), topY(0), 1]], [152.6, null], [163, [sx(7), topY(7), 1]], [165, null]]);
    },
    update(t) {
      const n = stepAt(t, WALK);
      const slot = (o: number) => keys(t, [[0, o], ...WALK.map((w, j) => [w + 0.75, o + j + 1] as const)], 0.6);
      const sa = slot(0), sb = slot(1);
      steps.forEach((e, i) => {
        const s = 146.8 + i * 0.22, mk = i < 2 ? 151.2 + i * 0.3 : WALK[i - 2]! + 0.55;
        e.b.position.set(sx(i), lerp(-H[i]!, H[i]! / 2, smooth(seg(t, s, s + 0.8))), 0);
        pop(e.top.g, t, mk);
        e.top.g.position.set(sx(i), topY(i) + Math.sin(t * 1.6 - i * 0.5) * 0.04, 0);
        const old = smooth(clamp(sa - i)) * (1 - seg(t, 166, 167));
        e.top.mat.color.copy(col(C.ochre)).lerp(col(C.stone), old * 0.85).lerp(col(C.sage), i === 7 ? seg(t, 163, 163.6) : 0);
      });
      const yAt = (s: number) => { const i = Math.floor(s), f = s - i; return lerp(topY(Math.min(7, i)), topY(Math.min(7, i + 1)), f) + 1.15; };
      const show = (o: THREE.Group, at: number) => pop(o, t, at, 173.4);
      show(a.g, 151.3); show(b.g, 151.7);
      const bob = 0.1 * Math.sin(t * 3);
      a.to(sx(0) + sa * 2.25, yAt(sa) + bob);
      b.to(sx(0) + sb * 2.25, yAt(sb) - bob);
      halves.forEach((m, h) => {
        const w = WALK[Math.max(0, n)]!, p = smooth(seg(t, w + 0.05, w + 0.65));
        m.visible = n >= 0 && p > 0 && p < 1;
        const from = Math.max(0, n) + h, to = Math.max(0, n) + 2;
        hop(m, [sx(from), topY(from) + 0.9, 0.9], [sx(to), topY(to), 0.9], p, 1.6 - h * 0.7);
      });
      verdict.visible = t > 168;
      verdict.position.set(-4.8, lerp(13, 2.6, bounce(seg(t, 168, 168.8))), -2.4);
    },
  };
}

/* ---------- 7 · the phone remembers ---------- */
function remember(k: Kit): Beat {
  const g = new THREE.Group();
  const web = k.block(4, 5, 2.4, C.plum, 'far web', 1.3, C.cream);
  web.g.position.set(-7, 2.5, -4);
  const bars = [0, 1, 2].map((i) => { const b = k.box(3, 0.4, 0.4, C.cream, 0.12); b.position.set(-7, 3.9 + i * 0, -2.7); b.position.y = 3.6 + i * 0.6 - 0.1; g.add(b); return b; });
  const phone = k.box(4.4, 7.4, 0.8, C.ink, 0.4), screen = k.box(3.8, 6.4, 0.3, C.cream, 0.2);
  phone.position.set(6.2, 3.9, 0.6); phone.rotation.y = -0.18;
  screen.position.z = 0.36; phone.add(screen);
  const shelf = k.block(4, 0.8, 2.6, C.deep), label = k.tag('cache', 1.4, C.sage);
  shelf.g.position.set(1.2, 1.4, 2.6); label.position.set(1.2, 0.6, 4.6);
  const legs = [-1.5, 1.5].map((x) => { const b = k.box(0.4, 1.2, 0.4, C.deep, 0.12); b.position.set(1.2 + x, 0.6, 2.6); g.add(b); return b; });
  const page = () => { const b = k.block(3, 2.1, 0.5, C.ochre, 'news', 1.4); g.add(b.g); return b.g; };
  const first = page(), copy = page(), second = page();
  const road = k.tube(new THREE.CatmullRomCurve3([v3([-6, 0.25, -1.6]), v3([-6.6, 0.25, 2.4]), v3([-4, 0.25, 5]), v3([-1.8, 0.25, 1]), v3([1, 0.25, -2.4]), v3([4.4, 0.25, -1])]), C.rust, 0.16);
  const slow = k.tag('slow trip', 1.4, C.rust), fast = k.tag('right here!', 1.4, C.sage);
  slow.position.set(-4, 7, 1); fast.position.set(1.2, 6.6, 2);
  g.add(web.g, phone, shelf.g, label, road.mesh, road.tip, slow, fast);
  const end: V3 = [6.05, 4.6, 1.75], onShelf: V3 = [1.2, 2.95, 2.8], P = new THREE.Vector3();
  return {
    from: 174, to: 200, g,
    focus: (t) => track(t, [[180.4, [-7, 4, -2]], [182.6, null], [185, onShelf], [186.6, null], [188.6, onShelf], [190.4, null]]),
    update(t) {
      pop(web.g, t, 174.2); bars.forEach((b, i) => { pop(b, t, 174.6 + i * 0.15); b.scale.x *= 0.6 + 0.4 * Math.sin(t * 2 + i * 1.7) ** 2; });
      phone.position.y = lerp(-6, 3.9, smooth(seg(t, 174.6, 175.8))) + Math.sin(t * 1.5) * 0.05;
      shelf.g.position.y = lerp(-1, 1.4, smooth(seg(t, 175, 176))); legs.forEach((l) => { l.position.y = shelf.g.position.y - 0.8; });
      pop(label, t, 176, 199);
      road.draw(smooth(seg(t, 176, 178.4)));
      const p = seg(t, 180.4, 184.4);
      first.visible = t > 180.4 && t < 187.6;
      if (p < 0.88) { road.curve.getPointAt(p / 0.88, P); first.position.set(P.x, 1.4 + Math.abs(Math.sin(p * 22)) * 0.5, P.z); }
      else { const q = smooth((p - 0.88) / 0.12); road.curve.getPointAt(1, P); first.position.set(lerp(P.x, end[0], q), lerp(1.4, end[1], q), lerp(P.z, end[2], q)); }
      first.rotation.y = -0.18 * smooth(seg(t, 183.8, 184.4));
      first.scale.setScalar(clamp(seg(t, 180.4, 180.8), 0.001) * (1 - 0.999 * smooth(seg(t, 187, 187.6))));
      copy.visible = t > 185;
      hop(copy, end, onShelf, smooth(seg(t, 185, 185.8)), 0.8);
      copy.position.y += Math.sin(t * 2) * 0.05;
      second.visible = t > 188.6;
      hop(second, onShelf, end, smooth(seg(t, 188.6, 189.2)), 0.8);
      second.position.y += Math.sin(t * 2.2) * 0.05;
      second.rotation.y = -0.18 * smooth(seg(t, 188.6, 189.2));
      pop(slow, t, 181, 185); pop(fast, t, 189, 194);
      const glow = hold(t, 189.1, 198, 0.4);
      screen.material.color.copy(col(C.cream)).lerp(col(C.sage), glow * 0.7);
    },
  };
}

/* ---------- the code ---------- */
const askWatch = (i: number): Watch => {
  const calls = ORDER.slice(0, i + 1).filter((o) => o[1] === 'ask').length, [n, kind] = ORDER[i]!;
  return [['n', String(ASK[n])], ['returns', kind === 'back' || ASK[n]! <= 2 ? String(FIB[ASK[n]!]) : '?'], ['calls', String(calls)]];
};
const memoWatch = (i: number): Watch => {
  const [n] = MORD[i]!, known = 2 + MORD.slice(0, i + 1).filter((o) => o[1] === 'write').length;
  return [['n', String(MASK[n])], ['in memo', `${known} answers`]];
};
const program: Program[] = [
  {
    from: 0, to: 22, file: 'flower.py',
    code: ['# spirals in one sunflower', 'left, right = 21, 34', '', 'series = [1, 1, 2, 3, 5, 8,', '          13, 21, 34, 55]', 'print(left in series)', 'print(right in series)'],
    typing: [{ from: 4.9, to: 6.8, a: 1, b: 2 }, { from: 12, to: 14.2, a: 4, b: 7 }],
    steps: [
      { at: 7.6, line: 2, watch: [['left', '21'], ['right', '34']] },
      { at: 14.6, line: 4, watch: [['left', '21'], ['right', '34']] },
      { at: 16.6, line: 6, out: 'True' }, { at: 17.6, line: 7, out: 'True' },
    ],
  },
  {
    from: 22, to: 46, file: 'rule.py',
    code: ['fib = [1, 1]', '', '# add the last two numbers', 'for _ in range(4):', '    fib.append(fib[-2] + fib[-1])', '', 'print(fib)'],
    typing: [{ from: 22.3, to: 25.6, a: 1, b: 7 }],
    steps: [
      { at: 26.6, line: 1, watch: [['fib[-2]', '1'], ['fib[-1]', '1']] },
      ...GROW.slice(2).map((a, i): Step => ({ at: a, line: 5, watch: [['fib[-2]', String(SQ[i + 1]![2])], ['fib[-1]', String(SQ[i + 2]![2])]] })),
      { at: 41.2, line: 7, out: '[1, 1, 2, 3, 5, 8]' },
    ],
  },
  {
    from: 46, to: 88, file: 'tree.py',
    code: ['from collections import Counter', 'asked = Counter()', '', 'def fib(n):', '    asked[n] += 1', '    if n <= 2:', '        return 1', '    return fib(n - 1) + fib(n - 2)', '', 'print(fib(5))', 'print(asked[3], "times fib(3)")', 'print(asked[2], "times fib(2)")', 'print(sum(asked.values()), "calls")'],
    typing: [{ from: 46.3, to: 49.6, a: 1, b: 8 }, { from: 52.2, to: 53, a: 10, b: 10 }, { from: 75, to: 76.4, a: 11, b: 13 }],
    steps: [
      { at: 50, line: 6, watch: [['base case', '1 and 2']] },
      ...EV.map((a, i): Step => ({ at: a, line: ASK[ORDER[i]![0]]! <= 2 ? 7 : 8, watch: askWatch(i) })),
      { at: 74, line: 10, out: '5', watch: [['fib(5)', '5'], ['calls', '9']] },
      { at: 76.6, line: 11, out: '2 times fib(3)' },
      { at: 80, line: 12, out: '3 times fib(2)' },
      { at: 83.6, line: 13, out: '9 calls' },
    ],
  },
  {
    from: 88, to: 112, file: 'explode.py',
    code: ['# how many calls does fib(n) make?', 'def work(n):', '    if n <= 2:', '        return 1', '    return 1 + work(n-1) + work(n-2)', '', 'for n in (5, 11, 30):', '    print(n, "needs", work(n))'],
    typing: [{ from: 88.3, to: 91.8, a: 1, b: 8 }],
    steps: [
      { at: 92.6, line: 5, watch: [['each call', 'asks two more']] },
      ...COUNTS.map(([n, c, at]): Step => ({ at, line: 8, out: `${n} needs ${c}`, watch: [['n', String(n)], ['calls', c]] })),
    ],
  },
  {
    from: 112, to: 146, file: 'notebook.py',
    code: ['memo = {1: 1, 2: 1}', '', 'def fib(n):', '    if n in memo:', '        return memo[n]', '    memo[n] = fib(n-1) + fib(n-2)', '    return memo[n]', '', 'print(fib(6))', 'print(len(memo), "answers kept")'],
    typing: [{ from: 112.3, to: 115.8, a: 1, b: 9 }, { from: 139.2, to: 140.2, a: 10, b: 10 }],
    steps: [
      { at: 116.4, line: 1, watch: [['in memo', '2 answers']] },
      ...MEV.map((a, i): Step => ({ at: a, line: MORD[i]![1] === 'read' ? 5 : 6, watch: memoWatch(i) })),
      { at: 137.6, line: 9, out: '8', watch: [['fib(6)', '8'], ['sums made', '4']] },
      { at: 140.4, line: 10, out: '6 answers kept' },
    ],
  },
  {
    from: 146, to: 174, file: 'walk.py',
    code: ['def fib(n):', '    a, b = 1, 1', '    for _ in range(n - 2):', '        a, b = b, a + b', '    return b', '', 'print(fib(8))', 'print(fib(50))'],
    typing: [{ from: 146.3, to: 149.6, a: 1, b: 8 }],
    steps: [
      { at: 151.2, line: 2, watch: [['a', '1'], ['b', '1'], ['steps', '0']] },
      ...WALK.map((a, i): Step => ({ at: a, line: 4, watch: [['a', String(VALS[i + 1])], ['b', String(VALS[i + 2])], ['steps', String(i + 1)]] })),
      { at: 163, line: 7, out: '21' },
      { at: 165.6, line: 8, out: '12586269025', watch: [['n', '50'], ['steps', '48']] },
    ],
  },
  {
    from: 174, to: 200, file: 'remember.py',
    code: ['from functools import cache', '', '@cache', 'def load(page):', '    print("fetching", page)', '    return page + " is ready"', '', 'print(load("news"))', 'print(load("news"))'],
    typing: [{ from: 174.3, to: 177.6, a: 1, b: 9 }],
    steps: [
      { at: 178.4, line: 3, watch: [['cache', 'empty']] },
      { at: 180.4, line: 5, out: 'fetching news', watch: [['cache', 'empty'], ['page', 'news']] },
      { at: 185, line: 8, out: 'news is ready', watch: [['cache', '1 page'], ['page', 'news']] },
      { at: 188.6, line: 9, out: 'news is ready', watch: [['cache', '1 page'], ['fetching', 'no']] },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 21.6, 'A flower that can count'],
    [22.4, 45.6, 'Add the last two'],
    [46.4, 87.6, 'A function that asks itself'],
    [88.4, 111.6, 'The tree explodes'],
    [112.4, 145.6, 'Write the answers down'],
    [146.4, 173.6, 'Or simply walk upwards'],
    [174.4, 199.2, 'Your apps remember too'],
  ],
  captions: [
    [4.8, 7.4, 'Look at the seeds of a sunflower.'],
    [7.6, 11.8, 'They sit in spirals: [t:21] turning one way...'],
    [12, 16.4, '...and [r:34] turning the other way.'],
    [16.6, 21.6, 'Both are in one famous series. What is its secret?'],
    [22.4, 26.4, 'The [o:Fibonacci series] starts with 1 and 1.'],
    [26.6, 32.8, 'Next: add the last two. [r:1 + 1 = 2].'],
    [33, 37.6, 'Again: 1 + 2 = 3. Then 2 + 3 = 5.'],
    [37.8, 41, 'And 3 + 5 = 8.'],
    [41.2, 45.6, 'The squares always fit. Follow the [r:spiral]!'],
    [46.4, 49.8, 'In code, fib(n) can ask [t:itself] for help.'],
    [50, 53.8, 'For 1 and 2 it knows the answer: [s:1].'],
    [54, 57.8, 'fib(5) needs fib(4) and fib(3).'],
    [58, 61.4, 'It keeps asking until the answer is [s:easy].'],
    [61.6, 65.8, 'Then the [o:answers] climb back up and are added.'],
    [66, 73.8, 'Now the right side. Wait, was 3 not [p:done already]?'],
    [74, 76.4, 'fib(5) is 5. Correct, but...'],
    [76.6, 79.8, 'fib(3) was worked out [p:twice].'],
    [80, 83.4, 'fib(2) was asked [r:three times].'],
    [83.6, 87.6, '9 calls in all, because [r:nobody took notes].'],
    [88.4, 92.4, 'Watch what happens for fib(11)...'],
    [92.6, 98.4, 'Every branch splits into two new branches.'],
    [98.6, 101.4, '[r:177 calls] to get one number!'],
    [101.6, 105.8, 'fib(30)? More than [r:1.6 million] calls.'],
    [106, 111.6, 'One step up can almost double the work: [r:O(2^n)].'],
    [112.4, 116.2, 'The cure is a [p:notebook]: we call it a memo.'],
    [116.4, 118.8, 'The two easy answers go in first.'],
    [119, 124.4, 'Now ask fib(6). Go down on [t:one side]...'],
    [124.6, 128.6, '...and write each new answer [o:into the book].'],
    [128.8, 133.2, 'Need fib(2) again? [s:Just look it up].'],
    [133.4, 137.4, 'No branch is ever grown twice.'],
    [137.6, 140.2, 'Only [s:4 sums], and we have fib(6).'],
    [140.4, 145.6, 'fib(30) drops from 1.6 million calls to [s:57].'],
    [146.4, 149.8, 'We can even skip the tree and [t:start low].'],
    [150, 152.8, 'Hold two numbers: [t:a] and [r:b].'],
    [153, 157.6, 'Add them to make the next, then both step up.'],
    [157.8, 162.8, 'The old ones can be [o:forgotten].'],
    [163, 165.4, '6 small steps, and fib(8) is [s:21].'],
    [165.6, 167.8, 'fib(50)? Just 48 steps.'],
    [168, 173.6, 'Twice as far, twice the steps: [s:O(n)].'],
    [174.4, 178.2, 'Remembering answers is called [s:caching].'],
    [178.4, 184.8, 'The first visit to a page: a [r:long trip].'],
    [185, 188.4, 'Your phone quietly [s:keeps a copy].'],
    [188.6, 193.4, 'Second visit: [s:it is already here].'],
    [193.6, 199.2, 'Next: how do you sort a hand of cards?'],
  ],
  shots: [
    [0, 0, 0, 5.4, 0, -24, 6, 37, 1.12],
    [5, 0, 0, 5.3, 0, -8, 8, 36, 1.12],
    [12, 0, 0, 5.3, 0, 12, 10, 34, 1.15],
    [21, 0, 0, 5.3, 0, 22, 8, 37, 1.12],
    [25, 1, 0, 5, 0.6, 24, 10, 38, 1.1],
    [34, 1, 0, 5, 0.6, 2, 9, 37, 1.1],
    [45, 1, 0, 4.9, 0.6, -18, 12, 38, 1.1],
    [50, 2, 0, 5.6, 0, 16, 8, 38, 1.17],
    [62, 2, 0, 5.4, 0, -6, 10, 38, 1.17],
    [76, 2, 0, 5.4, 0, 8, 11, 38, 1.17],
    [87, 2, 0, 5.4, 0, 18, 9, 38, 1.17],
    [91, 3, 0, 5.2, 0, 20, 12, 40, 1.12],
    [101, 3, 0, 5, 0, -4, 14, 38, 1.12],
    [111, 3, 0, 5, 0, -20, 12, 39, 1.12],
    [115, 4, 0, 5.2, 0.6, -14, 15, 41, 1.12],
    [127, 4, 0, 5.2, 0.6, 6, 13, 41, 1.12],
    [145, 4, 0, 5, 0.6, 18, 17, 41, 1.12],
    [149, 5, 0, 4.7, 0, -20, 13, 38, 1.1],
    [161, 5, 0, 4.7, 0, 0, 12, 38, 1.1],
    [173, 5, 0, 4.6, 0, 14, 15, 38, 1.1],
    [177, 6, 0, 3.8, 0.6, 14, 17, 37, 1.06],
    [188, 6, 0.4, 3.7, 0.6, 0, 19, 36, 1.06],
    [200, 6, 0.4, 3.8, 0.6, -14, 15, 37, 1.06],
  ],
  build: (ctx) => playBeats(ctx, [flower, squares, tree, explode, notebook, stairs, remember]),
};
