import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { bounce, C, clamp, hold, lerp, outBack, outCubic, seg, smooth, stepAt } from '../../ease';
import { col, link, pop, type Kit, type V3 } from '../../kit';
import { edge, flip } from '../../pieces';
import type { Program, SegmentScene, Step, Watch } from '../../segment';
import { clayTree, type Spot } from '../binary-tree/tree';

const K = new THREE.Color();

/* ---------- 1 · signposts through the alphabet ---------- */
const POSTS: { s: string; x: number; z: number; up?: number }[] = [
  { s: 'lamp', x: 0, z: -5 },
  { s: 'cake', x: -4.6, z: -0.6, up: 0 }, { s: 'sun', x: 4.6, z: -0.6, up: 0 },
  { s: 'book', x: -6.9, z: 4, up: 1 }, { s: 'hat', x: -2.3, z: 4, up: 1 }, { s: 'piano', x: 2.3, z: 4, up: 2 }, { s: 'tree', x: 6.9, z: 4, up: 2 },
];
const ASK = [9.4, 13.4, 17.4];
function signposts(k: Kit): Beat {
  const g = new THREE.Group();
  const posts = POSTS.map((p, i) => {
    const o = new THREE.Group(), pole = k.box(0.42, 3.6, 0.42, C.deep, 0.14), b = k.block(3.7, 1.6, 0.8, [C.rust, C.teal, C.teal, C.plum, C.plum, C.plum, C.plum][i]!, p.s, 1.55, C.cream);
    pole.position.y = 1.4;
    b.g.position.set(0, 3.1, 0.2);
    o.add(pole, b.g);
    o.position.set(p.x, 0, p.z);
    g.add(o);
    const path = p.up === undefined ? null : k.box(1, 0.16, 0.7, C.cream, 0.07);
    if (path) {
      const u = POSTS[p.up!]!, dx = p.x - u.x, dz = p.z - u.z;
      path.scale.x = Math.hypot(dx, dz);
      path.rotation.y = -Math.atan2(dz, dx);
      path.position.set((p.x + u.x) / 2, 0.1, (p.z + u.z) / 2);
      g.add(path);
    }
    return { ...p, o, b, path };
  });
  const ball = k.ball(0.75, '#ffd77a', 0.5), seek = k.tag('piano?', 1.5, C.ochre);
  const before = k.tag('← a to k', 1.35, C.teal), after = k.tag('m to z →', 1.35, C.teal), found = k.tag('found!', 1.6, C.sage);
  before.position.set(-4.4, 5, -5);
  after.position.set(4.4, 5, -5);
  found.position.set(2.3, 5.9, 4);
  g.add(ball, seek, before, after, found);
  const PATH = [0, 2, 5];
  return {
    from: 0, to: 26, g,
    focus: (t) => track(t, [[ASK[0]!, [0, 3.1, -4]], [ASK[0]! + 2, null], [ASK[1]!, [4.6, 3.1, 0.6]], [ASK[1]! + 2, null], [ASK[2]!, [2.3, 3.1, 5]], [ASK[2]! + 2, null]]),
    update(t) {
      const drop = [0, 1, 2, 3, 4, 5, 6].map((i) => (i === 1 || i === 3 || i === 4 ? smooth(seg(t, 11.4 + (i > 1 ? 0.2 : 0), 12.3)) : i === 6 ? smooth(seg(t, 15.4, 16.2)) : 0) * (1 - smooth(seg(t, 21.4, 22.2))));
      posts.forEach((p, i) => {
        const a = 0.3 + i * 0.3, on = outBack(seg(t, a, a + 0.6)), lit = ASK.reduce((m, x, n) => Math.max(m, PATH[n] === i ? hold(t, x, n === 2 ? 21.6 : x + 2) : 0), 0);
        p.o.position.y = lerp(-5, 0, on) - drop[i]! * 3.1 + Math.sin(t * 1.5 + i) * 0.03;
        p.b.mat.color.copy(col([C.rust, C.teal, C.teal, C.plum, C.plum, C.plum, C.plum][i]!)).lerp(col(C.stone), drop[i]! * 0.8).lerp(col(i === 5 ? C.sage : C.ochre), lit * 0.85);
        p.o.scale.setScalar(1 + (i === 5 ? 0.14 * hold(t, 17.6, 21) : 0));
        if (p.path) {
          p.path.visible = t > a;
          p.path.material.color.copy(col(C.cream)).lerp(col(C.stone), drop[i]!).lerp(col(C.ochre), (i === 2 ? seg(t, 11.6, 12.6) : i === 5 ? seg(t, 15.6, 16.6) : 0) * (1 - seg(t, 21.4, 22.2)));
        }
      });
      const n = t < 11.6 ? 0 : t < 15.6 ? 1 : 2, p = smooth(seg(t, n === 1 ? 11.6 : 15.6, n === 1 ? 12.9 : 16.9)), u = POSTS[PATH[Math.max(0, n - 1)]!]!, v = POSTS[PATH[n]!]!;
      pop(ball, t, 8, 21.4);
      ball.position.set(lerp(u.x, v.x, n ? p : 1) + 1.3, 0.8 + Math.abs(Math.sin(t * 3)) * 0.2, lerp(u.z, v.z, n ? p : 1) + 1.2);
      pop(seek, t, 8.3, 17);
      seek.position.set(ball.position.x + 1.6, ball.position.y + 0.9, ball.position.z);
      pop(before, t, 9.8, 11.6);
      pop(after, t, 10.1, 12.6);
      pop(found, t, 17.9, 21.4);
    },
  };
}

/* ---------- the seven numbers, spaced so that left to right is small to big ---------- */
const VALUES = [20, 30, 40, 50, 60, 70, 80], X = (v: number) => (v - 50) * 0.265;
const DEPTH: Record<number, number> = { 50: 0, 30: 1, 70: 1, 20: 2, 40: 2, 60: 2, 80: 2 };
const PARENT: Record<number, number> = { 30: 50, 70: 50, 20: 30, 40: 30, 60: 70, 80: 70 };
const ORDER = [50, 30, 70, 20, 40, 60, 80];
const tree7 = (top: number, gap: number): Spot[] => ORDER.map((v) => ({ id: String(v), at: [X(v), top - DEPTH[v]! * gap, 0], up: PARENT[v] ? String(PARENT[v]) : undefined, color: C.teal }));

/* ---------- 2 · the rule, and the hidden sorted line ---------- */
const PLANT = ORDER.map((_, i) => (i ? 31.4 + i * 1.05 : 28.2));
function rule(k: Kit): Beat {
  const g = new THREE.Group();
  const spots = tree7(7.9, 2.05), tree = clayTree(k, spots, { r: 0.98, rod: 0.15 });
  g.add(tree.g);
  const shelf = k.box(18.4, 0.7, 2.2, C.deep, 0.2);
  g.add(shelf);
  const line = VALUES.map((v) => { const b = k.block(1.95, 1.6, 1.5, C.ochre, String(v), 1.5), string = k.box(0.09, 1, 0.09, C.plum, 0.04); g.add(b.g, string); return { ...b, v, string }; });
  const small = k.tag('smaller', 1.6, C.plum), big = k.tag('bigger', 1.6, C.rust), sorted = k.tag('small to big!', 1.5, C.ochre);
  small.position.set(-6.4, 7.8, 0.6);
  big.position.set(6.4, 7.8, 0.6);
  sorted.position.set(0, 0.1, 3.4);
  const wrong = k.block(2, 1.5, 1.4, C.rust, '55', 1.45, C.cream), no = k.tag('55 is bigger than 50!', 1.4, C.rust);
  no.position.set(5.2, 1.5, 1);
  g.add(small, big, sorted, wrong.g, no);
  return {
    from: 26, to: 68, g,
    focus: (t) => {
      const i = stepAt(t, PLANT);
      if (i >= 0 && t < PLANT[6]! + 0.9) return [X(ORDER[i]!), 7.9 - DEPTH[ORDER[i]!]! * 2.05, 0.9];
      return track(t, [[41, [X(30), 5.85, 0.9]], [43, null], [45, [X(70), 5.85, 0.9]], [47, null], [49, [X(40), 3.8, 0.9]], [51, null]]);
    },
    update(t) {
      const left = hold(t, 41, 44.8) + hold(t, 49, 55.4), right = hold(t, 45, 48.8);
      tree.render(t, {
        show: (id) => outBack(seg(t, PLANT[ORDER.indexOf(Number(id))]!, PLANT[ORDER.indexOf(Number(id))]! + 0.6)),
        tint: (id) => { const v = Number(id); return v < 50 ? [C.plum, left] : v > 50 ? [C.rust, right] : [C.ochre, hold(t, 40, 55.4)]; },
        shift: (id) => { const i = ORDER.indexOf(Number(id)); return [0, 0, (1 - outCubic(seg(t, PLANT[i]!, PLANT[i]! + 0.6))) * 8]; },
      });
      pop(small, t, t < 38 ? 28.9 : 41.2, t < 38 ? 32.2 : 48.6);
      pop(big, t, t < 38 ? 29.3 : 45.2, t < 38 ? 32.2 : 48.6);
      // 55 tries to sit left of 50 and is thrown out
      const come = smooth(seg(t, 51.4, 52.2)), leave = smooth(seg(t, 54.4, 55.4));
      wrong.g.visible = t > 51.4 && leave < 1;
      wrong.g.position.set(lerp(-10, X(40) + 2.1, come) + leave * 3 + Math.sin(t * 40) * 0.08 * hold(t, 52.6, 53.6, 0.2), 1.9 + leave * 6, lerp(8, 0.9, come) + leave * 9);
      wrong.g.rotation.z = -leave * 2;
      pop(no, t, 52.6, 54.8);
      shelf.position.y = lerp(-0.6, 0.35, smooth(seg(t, 55.4, 56.2)));
      line.forEach((b, i) => {
        const a = 57 + i * 0.6, y0 = 7.9 - DEPTH[b.v]! * 2.05, p = smooth(seg(t, a, a + 0.8));
        b.g.visible = p > 0;
        b.g.position.set(X(b.v), lerp(y0, 1.5, p) + 0.25 * Math.sin(Math.PI * clamp((t - 62.4 - i * 0.16) / 0.6)), 1.1 * Math.sin(Math.PI * p) + 0.1);
        b.g.scale.setScalar(Math.max(0.001, outBack(seg(t, a, a + 0.3))));
        b.string.visible = p > 0.3;
        const top = y0 - 0.9, bot = b.g.position.y + 0.8;
        b.string.position.set(X(b.v), (top + bot) / 2, 0);
        b.string.scale.y = Math.max(0.01, top - bot);
      });
      pop(sorted, t, 62, 67.4);
    },
  };
}

/* ---------- 3 · searching ---------- */
interface Look { v: number; at: number; cmp: number; go: number; next: number | null }
/** node reached, comparison, move: the same times drive code lines and clay. */
const HUNT60: Look[] = [
  { v: 50, at: 73.6, cmp: 76.6, go: 78.8, next: 70 },
  { v: 70, at: 81, cmp: 83, go: 85, next: 60 },
  { v: 60, at: 87.2, cmp: 89, go: 89, next: null },
];
const HUNT45: Look[] = [
  { v: 50, at: 95.6, cmp: 96.6, go: 97.6, next: 30 },
  { v: 30, at: 98.8, cmp: 99.8, go: 100.8, next: 40 },
  { v: 40, at: 102, cmp: 103, go: 104, next: null },
];
/** When a value is ruled out: [value, time]. */
const OUT60: [number, number][] = [[30, 79], [20, 79.15], [40, 79.3], [80, 85.2]], OUT45: [number, number][] = [[70, 97.8], [60, 97.95], [80, 98.1], [20, 101]];
function search(k: Kit): Beat {
  const g = new THREE.Group();
  const tree = clayTree(k, tree7(7.1, 2.75), { r: 1.15, rod: 0.18 });
  g.add(tree.g);
  const seeker = k.block(1.9, 1.35, 1.1, C.ochre), num = flip(k, ['60', '45'], 1.35);
  num.g.position.z = 0.6;
  seeker.g.add(num.g);
  const hole = k.tag('nothing here', 1.45, C.rust), hit = k.tag('3 steps', 1.6, C.sage);
  hole.position.set(X(40) + 3, -0.9, 1.6);
  hit.position.set(X(60) + 0.2, -0.1, 1.6);
  const signs = flip(k, ['60 > 50', '60 < 70', '60 = 60', '45 < 50', '45 > 30', '45 > 40'], 1.5, C.cream), board = k.block(5.2, 1.9, 0.9, C.plum);
  signs.g.position.z = 0.52;
  board.g.add(signs.g);
  g.add(seeker.g, hole, hit, board.g);
  const P = (v: number): V3 => [X(v), 7.1 - DEPTH[v]! * 2.75, 0];
  const stubRod = edge(k, C.rust, 0.12);
  g.add(stubRod);
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  return {
    from: 68, to: 112, g,
    focus: (t) => {
      for (const h of [HUNT60, HUNT45]) for (let i = h.length - 1; i >= 0; i--) {
        const l = h[i]!;
        if (t >= l.at && t < h[2]!.go + 1.4) { const q = t >= l.go && l.next ? P(l.next) : P(l.v); return [q[0], q[1], 1.1]; }
      }
      return null;
    },
    update(t) {
      const second = t >= 93.4, hunt = second ? HUNT45 : HUNT60, outs = second ? OUT45 : OUT60, reset = second ? 0 : smooth(seg(t, 92.2, 93.2)), late = second ? 1 : 0;
      const gone = (v: number) => { const o = outs.find((e) => e[0] === v); return o ? smooth(seg(t, o[1], o[1] + 0.7)) * (1 - reset) * (late ? 1 - smooth(seg(t, 108.6, 109.6)) : 1) : 0; };
      const n = stepAt(t, hunt.map((h) => h.at)), cur = n >= 0 ? hunt[n]! : hunt[0]!;
      tree.render(t, {
        show: (id) => outBack(seg(t, 67 + ORDER.indexOf(Number(id)) * 0.14, 67.6 + ORDER.indexOf(Number(id)) * 0.14)) * (1 - 0.45 * gone(Number(id))),
        tint: (id) => { const v = Number(id); if (gone(v) > 0) return [C.stone, gone(v)]; if (v === 60 && !second) return [C.sage, smooth(seg(t, 89.2, 89.6)) * (1 - reset)]; const h = hunt.find((e) => e.v === v); return h ? [C.ochre, hold(t, h.at, h.go + 1.4, 0.3)] : null; },
        shift: (id) => { const q = gone(Number(id)); return [0, -q * 0.5, -q * 2.4]; },
        rodTint: (id) => { const v = Number(id), h = hunt.find((e) => e.next === v); return gone(v) > 0 ? [C.stone, gone(v)] : h ? [C.ochre, seg(t, h.go, h.go + 0.5) * (1 - reset) * (1 - late * seg(t, 108.6, 109.6))] : null; },
      });
      // the wanted number rides down the tree
      const prev = n > 0 ? hunt[n - 1]! : null, from: V3 = prev ? P(prev.v) : [-7.6, 7.1, 0], to = P(cur.v), p = n < 0 ? 0 : smooth(seg(t, prev ? prev.go : cur.at - 0.6, cur.at)), end = second ? smooth(seg(t, 104, 104.9)) : 0;
      const dx = (s: number) => (s >= 0 ? 1 : -1) * 2.05;
      const go = prev?.next && t < cur.at && n >= 0;
      const mover = hunt.find((h) => h.next && t >= h.go && t < (hunt[hunt.indexOf(h) + 1]?.at ?? 0));
      let q: V3;
      if (mover) { const s = P(mover.v), e = P(mover.next!), m = smooth(seg(t, mover.go, hunt[hunt.indexOf(mover) + 1]!.at)); q = [lerp(s[0] + dx(s[0]), e[0] + dx(e[0]), m), lerp(s[1], e[1], m) + 0.9 * Math.sin(Math.PI * m), 1]; }
      else q = n < 0 ? [lerp(-7.4, dx(0), smooth(seg(t, hunt[0]!.at - 0.8, hunt[0]!.at))), 7.1, 1] : [to[0] + dx(to[0]) + (go ? from[0] * 0 * p : 0), to[1], 1];
      if (second && n === 2) { q[0] = lerp(q[0], X(40) + 2.7, end); q[1] = lerp(q[1], 0.75, end); }
      pop(seeker.g, t, second ? 94 : 70.4, second ? 108.6 : 92.6);
      seeker.g.position.set(q[0], q[1] + 0.35 + Math.sin(t * 2.6) * 0.1, q[2]);
      num.show(second ? '45' : '60');
      seeker.mat.color.copy(col(C.ochre)).lerp(col(C.sage), second ? 0 : seg(t, 89.2, 89.6)).lerp(col(C.rust), second ? seg(t, 104.6, 105) : 0);
      link(stubRod, a.set(X(40), P(40)[1], 0), b.set(X(40) + 2.3, P(40)[1] - 0.5, 0.3), second ? outCubic(seg(t, 104, 104.6)) * (1 - seg(t, 108.2, 108.6)) : 0);
      pop(hole, t, 105, 108.6);
      pop(hit, t, 90, 92.6);
      const word = second ? ['45 < 50', '45 > 30', '45 > 40'][Math.max(0, n)]! : ['60 > 50', '60 < 70', '60 = 60'][Math.max(0, n)]!;
      signs.show(word);
      const on = hunt.reduce((m, h, i) => Math.max(m, hold(t, h.cmp - 0.2, (hunt[i + 1]?.at ?? h.cmp + 2.8) - 0.1, 0.25)), 0);
      board.g.visible = on > 0.01;
      board.g.scale.setScalar(Math.max(0.001, on));
      board.g.position.set(second ? 6.2 : -6.2, 7.5 + Math.sin(t * 1.6) * 0.06, -0.4);
      board.g.rotation.y = second ? -0.12 : 0.12;
    },
  };
}

/* ---------- 4 · the same numbers, planted in sorted order ---------- */
const GROW = [0, 1, 2, 3, 4, 5].map((i) => 119.4 + i * 0.95), WALK = [0, 1, 2, 3, 4, 5, 6].map((i) => 129.4 + i * 0.95);
function chain(k: Kit): Beat {
  const g = new THREE.Group();
  const S = (i: number): V3 => [-8 + i * 2.35, 7.9 - i * 1.12, 0];
  const list = VALUES.map((v, i) => ({ id: String(v), at: S(i), up: i ? String(VALUES[i - 1]) : undefined, color: C.rust }));
  const long = clayTree(k, list, { r: 0.98, rod: 0.17 });
  const good = clayTree(k, tree7(4.6, 1.35).map((s) => ({ ...s, at: [s.at[0] * 0.42 - 5.2, s.at[1] - 0.1, 3.2] as V3 })), { r: 0.52, rod: 0.09 });
  g.add(long.g, good.g);
  const ball = k.ball(0.5, '#ffd77a', 0.6), count = flip(k, VALUES.map((_, i) => `${i + 1} steps`), 1.6, C.cream), board = k.block(5.4, 2, 1, C.rust);
  count.g.position.z = 0.58;
  board.g.add(count.g);
  const same = k.tag('balanced: 3 steps', 1.4, C.sage);
  same.position.set(-5.2, 0.3, 3.6);
  g.add(ball, board.g, same);
  return {
    from: 112, to: 146, g,
    focus: (t) => {
      const i = stepAt(t, WALK), j = stepAt(t, GROW);
      const at = i >= 0 ? (t < WALK[6]! + 0.9 ? S(i) : null) : j >= 0 ? (t < GROW[5]! + 0.9 ? S(j + 1) : null) : t > 116.6 && t < 118.6 ? S(0) : null;
      return at ? [at[0], at[1], 0.9] : null;
    },
    update(t) {
      const w = stepAt(t, WALK);
      long.render(t, {
        show: (id) => { const i = VALUES.indexOf(Number(id)), a = i ? GROW[i - 1]! : 116.6; return outBack(seg(t, a, a + 0.55)); },
        tint: (id) => { const i = VALUES.indexOf(Number(id)); return i <= w ? [i === 6 ? C.sage : C.ochre, smooth(seg(t, WALK[i]!, WALK[i]! + 0.3))] : null; },
        shift: (id) => { const i = VALUES.indexOf(Number(id)); return [0, 0.3 * Math.sin(t * 1.3 - i * 0.6) * seg(t, 126, 128), 0]; },
      });
      const j = Math.max(0, w), p = smooth(seg(t, WALK[j]! - 0.3, WALK[j]! + 0.25)), u = S(Math.max(0, j - 1)), v = S(j);
      pop(ball, t, 128.6, 145);
      ball.position.set(lerp(u[0], v[0], p), lerp(u[1], v[1], p) + 1.5 + 0.7 * Math.sin(Math.PI * p) + Math.sin(t * 4) * 0.05, 0.5);
      pop(board.g, t, 128.8);
      board.g.position.set(5.4, 7.2 + Math.sin(t * 1.5) * 0.06, -0.6);
      board.g.rotation.y = -0.12;
      count.show(`${j + 1} steps`);
      good.render(t, { show: (id) => outBack(seg(t, 137.6 + ORDER.indexOf(Number(id)) * 0.12, 138.1 + ORDER.indexOf(Number(id)) * 0.12)), tint: (id) => (id === '50' || id === '70' || id === '80' ? [C.sage, smooth(seg(t, 139 + DEPTH[Number(id)]! * 0.5, 139.4 + DEPTH[Number(id)]! * 0.5))] : null) });
      pop(same, t, 140, 145.4);
    },
  };
}

/* ---------- 5 · thirty steps for a billion ---------- */
const TOWERS: [string, number, string, number][] = [['thousand', 10, C.teal, 149.6], ['million', 20, C.ochre, 152.2], ['billion', 30, C.plum, 154.8]];
function scale(k: Kit): Beat {
  const g = new THREE.Group();
  const discs = k.mob(k.geo('disc', () => new THREE.CylinderGeometry(1.45, 1.55, 0.19, 26)), 60);
  g.add(discs.m);
  const bases = TOWERS.map(([s, n, c], i) => {
    const b = k.block(4.6, 1.3, 2.4, C.deep, s, 1.35, C.cream), tag = k.tag(`${n} steps`, 1.5, c);
    b.g.position.set((i - 1) * 6, 0.66, 1);
    g.add(b.g, tag);
    return { b, tag };
  });
  const good = k.plaque('O(log n)', 'balanced', C.sage), bad = k.plaque('O(n)', 'one long chain', C.rust);
  g.add(good, bad);
  const uses = ['by price', 'by date', 'by name'].map((s, i) => { const b = k.block(4.9, 1.6, 1.4, [C.ochre, C.teal, C.plum][i]!, s, 1.35, i ? C.cream : C.ink); g.add(b.g); return b.g; });
  return {
    from: 146, to: 180, g,
    focus: (t) => { const i = stepAt(t, TOWERS.map((e) => e[3])); return i >= 0 && t < 157.4 ? [(i - 1) * 6, 1.6, 1.6] : null; },
    update(t) {
      const away = smooth(seg(t, 162, 163));
      let id = 0;
      TOWERS.forEach(([, n, c, at], i) => {
        const x = (i - 1) * 6;
        for (let j = 0; j < n; j++) {
          const a = at + j * 0.05, p = seg(t, a, a + 0.4), y = 1.42 + j * 0.215;
          discs.put(id++, x + Math.sin(j * 1.9) * 0.06, lerp(y + 5, y, bounce(p)) - away * 9, 0.2, p > 0 && away < 1 ? 1 : 0, undefined, K.copy(col(c)).lerp(col(C.cream), (j % 2) * 0.22 + 0.5 * Math.max(0, 1 - Math.abs((t - 157.5) * 9 - j) / 2) * seg(t, 157, 157.4)));
        }
        const o = bases[i]!;
        pop(o.b.g, t, 146.8 + i * 0.25);
        o.b.g.position.y = 0.66 - away * 6;
        pop(o.tag, t, at + n * 0.05 + 0.3, 162);
        o.tag.position.set(x, 2.5 + n * 0.215, 1);
      });
      discs.flush();
      good.visible = t > 163;
      bad.visible = t > 164.6;
      good.position.set(-3.6, lerp(12, 0, bounce(seg(t, 163, 163.8))), -0.6);
      bad.position.set(3.6, lerp(12, 0, bounce(seg(t, 164.6, 165.4))), -0.6);
      uses.forEach((u, i) => { pop(u, t, 168.6 + i * 0.8); u.position.set((i - 1) * 5.6, 0.95 + Math.sin(t * 1.8 + i) * 0.08, 4.6); });
    },
  };
}

/* ---------- the monitor ---------- */
const w = (...x: [string, string][]): Watch => x;
const names = ['root', 'root.left', 'root.right', 'root.left.left', 'root.left.right', 'root.right.left', 'root.right.right'];
const walkSteps = (h: Look[], target: number): Step[] => h.flatMap((l, i): Step[] => {
  const s = w(['target', String(target)], ['node', String(l.v)], ['steps', String(i + 1)]);
  if (l.v === target) return [{ at: l.at, line: 6, watch: s }, { at: l.cmp, line: 8, out: String(i + 1), watch: s }];
  return [{ at: l.at, line: 6, watch: s }, { at: l.cmp, line: 9, watch: s }, { at: l.go, line: target < l.v ? 10 : 12, watch: w(['target', String(target)], ['node', l.next ? String(l.next) : 'None'], ['steps', String(i + 1)]) }];
});
const program: Program[] = [
  {
    from: 0, to: 26, file: 'signposts.py',
    code: ['word = "piano"', '', '# at the sign "lamp"', 'print(word < "lamp")', '', '# at the sign "sun"', 'print(word < "sun")', '', '# at the sign "piano"', 'print(word == "piano")'],
    typing: [{ from: 4.9, to: 7.6, a: 1, b: 10 }],
    steps: [
      { at: 8, line: 1, watch: w(['word', 'piano']) },
      { at: ASK[0]!, line: 4, out: 'False', watch: w(['word', 'piano'], ['go', 'right']) },
      { at: ASK[1]!, line: 7, out: 'True', watch: w(['word', 'piano'], ['go', 'left']) },
      { at: ASK[2]!, line: 10, out: 'True', watch: w(['word', 'piano'], ['steps', '3']) },
    ],
  },
  {
    from: 26, to: 68, file: 'bst.py',
    code: ['from node import Node', '', ...ORDER.map((v, i) => `${names[i]} = Node(${v})`)],
    typing: [{ from: 26.2, to: 27.8, a: 1, b: 3 }, { from: 29.4, to: 32.1, a: 4, b: 9 }],
    steps: [
      ...PLANT.map((at, i): Step => ({ at, line: 3 + i, watch: w(['nodes', String(i + 1)], ['new', String(ORDER[i])]) })),
      { at: 41, line: 0, in: 'root.left.value < root.value', out: 'True', watch: w(['left', '30'], ['root', '50']) },
      { at: 45, line: 0, in: 'root.right.value > root.value', out: 'True', watch: w(['right', '70'], ['root', '50']) },
      { at: 49, line: 0, in: 'root.left.right.value < 50', out: 'True', watch: w(['grandchild', '40'], ['root', '50']) },
    ],
  },
  {
    from: 68, to: 112, file: 'find.py',
    code: ['from bst import root', '', 'def find(target):', '    node, steps = root, 0', '    while node:', '        steps += 1', '        if target == node.value:', '            return steps', '        if target < node.value:', '            node = node.left', '        else:', '            node = node.right', '    return "not here"'],
    typing: [{ from: 68.2, to: 71.6, a: 1, b: 13 }],
    steps: [
      { at: 72, line: 0, in: 'find(60)', watch: w(['target', '60']) },
      ...walkSteps(HUNT60, 60),
      { at: 94, line: 0, in: 'find(45)', watch: w(['target', '45']) },
      ...walkSteps(HUNT45, 45),
      { at: 105.2, line: 13, out: "'not here'", watch: w(['target', '45'], ['node', 'None'], ['steps', '3']) },
    ],
  },
  {
    from: 112, to: 146, file: 'chain.py',
    code: ['from node import Node', '', 'root = last = Node(20)', 'for n in [30, 40, 50, 60, 70, 80]:', '    last.right = Node(n)', '    last = last.right', '', 'node, steps = root, 1', 'while node.value != 80:', '    node = node.right', '    steps += 1', 'print(steps, "steps")'],
    typing: [{ from: 112.2, to: 116.2, a: 1, b: 12 }],
    steps: [
      { at: 116.6, line: 3, watch: w(['nodes', '1']) },
      ...GROW.map((at, i): Step => ({ at, line: 5, watch: w(['nodes', String(i + 2)], ['n', String(VALUES[i + 1])]) })),
      { at: WALK[0]!, line: 8, watch: w(['node', '20'], ['steps', '1']) },
      ...WALK.slice(1).map((at, i): Step => ({ at, line: 11, watch: w(['node', String(VALUES[i + 1])], ['steps', String(i + 2)]) })),
      { at: 136.4, line: 12, out: '7 steps', watch: w(['node', '80'], ['steps', '7']) },
    ],
  },
  {
    from: 146, to: 180, file: 'levels.py',
    code: ['# levels of a well filled tree', 'sizes = (1000, 1000000, 1000000000)', '', 'for n in sizes:', '    levels = 0', '    while n > 0:', '        n = n // 2', '        levels += 1', '    print(levels, "steps at most")'],
    typing: [{ from: 146.2, to: 149.2, a: 1, b: 9 }],
    steps: TOWERS.map(([s, n, , at]): Step => ({ at: at + n * 0.05, line: 9, out: `${n} steps at most`, watch: w(['size', `1 ${s}`], ['levels', String(n)]) })),
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 25.6, 'Signposts to a word'],
    [26.4, 67.6, 'Smaller left, bigger right'],
    [68.4, 111.6, 'Every step drops a half'],
    [112.4, 145.6, 'A tree gone wrong'],
    [146.4, 179.4, 'A billion items, 30 steps'],
  ],
  captions: [
    [4.8, 9.2, 'Find the word [o:piano]. Every sign gives a hint.'],
    [9.4, 13.2, 'Is it before "lamp"? No, so go [t:right].'],
    [13.4, 17.2, 'Before "sun"? Yes, so go [t:left].'],
    [17.4, 21.2, 'Found! 3 signs, and we [s:skipped 4 words].'],
    [21.4, 25.6, 'What rule makes these signs work?'],
    [26.4, 31.8, 'A [t:binary search tree], BST for short.'],
    [32, 38.8, 'Seven numbers, planted in the right places.'],
    [39, 44.8, 'Everything on the left of 50 is [p:smaller].'],
    [45, 48.8, 'Everything on the right is [r:bigger].'],
    [49, 51.2, 'Not only the children: [o:grandchildren] too.'],
    [51.4, 55.2, 'So 55 may never sit on the left side of 50.'],
    [55.4, 61.6, 'Now let every number fall straight down...'],
    [61.8, 67.6, 'A [o:sorted line] was hiding in the tree!'],
    [68.4, 73.2, 'Let us look for [o:60]. Start at the root.'],
    [73.6, 78.6, '60 is bigger than 50, so it must be [t:right].'],
    [78.8, 82.8, 'The whole left side is [r:out], without a look.'],
    [83, 86.8, '60 is smaller than 70: go [t:left].'],
    [87, 92, 'There it is: [s:3 steps] for 7 numbers.'],
    [93.6, 98.6, 'And [o:45]? Smaller than 50, so left.'],
    [98.8, 101.8, 'Bigger than 30, so right.'],
    [102, 104.8, 'Bigger than 40, so right again...'],
    [105, 111.6, 'Nothing there. So 45 is [r:nowhere] in the tree.'],
    [112.4, 118.8, 'Now plant the same numbers [r:from small to big].'],
    [119.2, 125.4, 'Each one is bigger, so each goes to the right.'],
    [125.6, 129, 'No branches. The tree became [r:a chain].'],
    [129.4, 135.8, 'Looking for 80 now means visiting [r:everyone].'],
    [136, 139.8, '7 steps instead of 3. Same numbers!'],
    [140, 145.6, 'Keep it [s:balanced]: bushy, not long.'],
    [146.4, 151.8, 'Does it matter? Look at bigger trees.'],
    [152, 157, 'A thousand times more data, just [o:10 more steps].'],
    [157.2, 161.8, 'A [p:billion] items: at most 30 looks.'],
    [162, 167.8, '[s:O(log n)] when bushy, [r:O(n)] as a chain.'],
    [168, 173.4, 'Shops, calendars, contacts: [t:kept in order], like this.'],
    [173.6, 179.4, 'But data changes. How do we [r:add and remove]?'],
  ],
  shots: [
    [0, 0, 0, 2.4, 0, 18, 22, 38, 1.08],
    [4.4, 0, 0, 2.6, 0, 10, 24, 38, 1.08],
    [12, 0, 0.8, 2.6, 0, -6, 24, 37, 1.08],
    [18, 0, 1, 2.6, 0.6, -12, 20, 34, 1.08],
    [25.4, 0, 0, 2.6, 0, 6, 24, 38, 1.08],
    [28.2, 1, 0, 4.4, 0, 16, 11, 37, 1.17],
    [41, 1, 0, 4.5, 0, -8, 11, 37, 1.17],
    [52, 1, 0, 4.4, 0, -14, 13, 37, 1.17],
    [58, 1, 0, 4.4, 0, 0, 10, 37, 1.17],
    [67, 1, 0, 4.4, 0, 12, 12, 37, 1.17],
    [69.8, 2, 0, 4.1, 0, 14, 13, 37, 1.06],
    [82, 2, 0, 4.1, 0, -4, 13, 36, 1.06],
    [92, 2, 0, 4.1, 0, -12, 13, 37, 1.06],
    [101, 2, 0, 4.1, 0, 6, 13, 36, 1.06],
    [111, 2, 0, 4.1, 0, 14, 13, 37, 1.06],
    [114, 3, 0, 4.4, 0, 12, 11, 38, 1.06],
    [128, 3, 0, 4.4, 0, -6, 13, 38, 1.06],
    [145, 3, 0, 4.4, 0, -14, 13, 38, 1.06],
    [148, 4, 0, 4.5, 0, 16, 11, 37, 1.17],
    [160, 4, 0, 4.5, 0, -6, 13, 37, 1.17],
    [166, 4, 0, 3.2, 0.6, -8, 16, 36, 1.05],
    [180, 4, 0, 3.2, 0.6, 10, 17, 37, 1.05],
  ],
  build: (ctx) => playBeats(ctx, [signposts, rule, search, chain, scale]),
};
