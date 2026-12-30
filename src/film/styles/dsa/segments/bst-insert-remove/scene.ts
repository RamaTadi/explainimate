import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { bounce, C, clamp, hold, lerp, outBack, outCubic, seg, smooth, stepAt } from '../../ease';
import { col, pop, type Kit, type V3 } from '../../kit';
import { flip, node } from '../../pieces';
import type { Program, SegmentScene, Step, Watch } from '../../segment';
import { clayTree, type Spot } from '../binary-tree/tree';

/* ---------- 1 · a leaderboard as a row: everyone shifts ---------- */
const SCORES = [20, 30, 40, 50, 70, 80];
const JOIN = 14.6;
function leaderboard(k: Kit): Beat {
  const g = new THREE.Group(), PX = 2.5, H = (v: number) => 1.1 + v * 0.062, X = (i: number) => (i - 3) * PX;
  const floor = k.box(7 * PX + 0.6, 0.6, 3, C.deep, 0.2);
  floor.position.y = 0.3;
  g.add(floor);
  const make = (v: number, c: string) => {
    const o = new THREE.Group(), h = H(v), b = k.box(2.2, h, 2, c, 0.24), tx = k.text(String(v), 1.6, v === 60 ? C.cream : C.ink);
    b.position.y = h / 2; tx.position.set(0, h - 0.85, 1.07);
    o.add(b, tx); g.add(o);
    return { o, b, v };
  };
  const cols = SCORES.map((v) => make(v, C.ochre)), fresh = make(60, C.teal);
  const tag = k.tag('new score!', 1.5, C.teal), shift = k.tag('move over', 1.5, C.rust), million = k.tag('up to 1000000 moves', 1.5, C.rust);
  shift.position.set(X(5.5), 7.8, 1);
  million.position.set(-2.4, 7, 1);
  g.add(tag, shift, million);
  return {
    from: 0, to: 26, g,
    focus: (t) => track(t, [[8, [X(0), 1.6, 1.4]], [10, null], [JOIN, [X(4), 1, 1.6]], [16.6, null]]),
    update(t) {
      const open = (n: number) => smooth(seg(t, JOIN + (5 - n) * 0.5, JOIN + 0.8 + (5 - n) * 0.5));
      cols.forEach((c, i) => {
        const a = 0.4 + i * 0.3, p = outBack(seg(t, a, a + 0.7)), m = i >= 4 ? open(i) : 0;
        c.o.visible = p > 0.01;
        c.o.scale.set(1, Math.max(0.001, p), 1);
        c.o.position.set(X(i + m), 0.6 + Math.sin(Math.PI * m) * 0.8 + 0.12 * Math.max(0, Math.sin(t * 2 - i * 0.7)), 0);
        c.b.material.color.copy(col(C.ochre)).lerp(col(C.rust), Math.sin(Math.PI * clamp(m)) * 0.9 + (i >= 4 ? hold(t, JOIN + 0.6, 19, 0.4) * 0.5 : 0));
      });
      const come = outCubic(seg(t, 10.4, 11.4)), land = smooth(seg(t, JOIN + 1.3, JOIN + 2.1));
      fresh.o.visible = t > 10.4;
      fresh.o.position.set(lerp(X(3.5), X(4), land), lerp(0.1, 0.6, land) + (1 - land) * Math.abs(Math.sin(t * 2.4)) * 0.3, lerp(lerp(14, 4.6, come), 0, land));
      fresh.o.scale.setScalar(lerp(0.75, 1, land));
      tag.position.set(X(3.5) + 3.4, 2.2, 5.4);
      pop(tag, t, 11, JOIN);
      pop(shift, t, JOIN + 0.3, JOIN + 3.4);
      pop(million, t, 19.4, 25.6);
    },
  };
}

/* ---------- the tree of this part ---------- */
const X = (v: number) => (v - 50) * 0.27, TOP = 7.8, GAP_Y = 1.95;
const DEPTH: Record<number, number> = { 50: 0, 30: 1, 70: 1, 20: 2, 40: 2, 60: 2, 80: 2, 35: 3 };
const PARENT: Record<number, number> = { 30: 50, 70: 50, 20: 30, 40: 30, 60: 70, 80: 70, 35: 40 };
const P = (v: number): V3 => [X(v), TOP - DEPTH[v]! * GAP_Y, 0];
const spots = (list: number[]): Spot[] => list.map((v) => ({ id: String(v), at: P(v), up: PARENT[v] ? String(PARENT[v]) : undefined, color: C.teal }));

/* ---------- 2 · adding: a marble bounces down ---------- */
interface Hop { v: number; at: number; go: number }
interface Drop { n: number; from: number; hops: Hop[]; none: number; made: number; back: [number, number][] }
const DROPS: Drop[] = [
  { n: 60, from: 31, hops: [{ v: 50, at: 32.4, go: 34.4 }, { v: 70, at: 35.8, go: 37.6 }], none: 39, made: 40.6, back: [[70, 42.4], [50, 43.6]] },
  { n: 35, from: 47.6, hops: [{ v: 50, at: 48.8, go: 50 }, { v: 30, at: 51, go: 52.2 }, { v: 40, at: 53.2, go: 54.4 }], none: 55.4, made: 56.6, back: [[40, 58.2], [30, 59], [50, 59.8]] },
];
function adding(k: Kit): Beat {
  const g = new THREE.Group(), start = [50, 30, 70, 20, 40, 80], all = [...start, 60, 35];
  const tree = clayTree(k, spots(all), { r: 0.95, rod: 0.15 });
  g.add(tree.g);
  const balls = DROPS.map((d) => { const b = node(k, String(d.n), C.ochre, 0.95); g.add(b.g); return b; });
  const holes = DROPS.map((d) => { const h = k.mesh(k.geo('ring', () => new THREE.TorusGeometry(1, 0.13, 10, 36)), C.rust); h.position.set(...P(d.n)); g.add(h); return h; });
  const leaf = k.tag('always a new leaf', 1.5, C.sage);
  leaf.position.set(X(66), 0.7, 1);
  const ask = flip(k, ['60 > 50', '60 < 70', '35 < 50', '35 > 30', '35 < 40'], 1.4, C.cream), board = k.block(4.8, 1.8, 0.9, C.plum);
  ask.g.position.z = 0.52;
  board.g.add(ask.g);
  g.add(leaf, board.g);
  /** On top of a node, where the marble bounces. */
  const over = (v: number): V3 => { const q = P(v); return [q[0], q[1] + 1.85, 0.2]; };
  return {
    from: 26, to: 68, g,
    focus: (t) => {
      for (const d of [...DROPS].reverse()) {
        if (t < d.hops[0]!.at) continue;
        const b = [...d.back].reverse().find((e) => t >= e[1]);
        if (b) return t < d.back[d.back.length - 1]![1] + 1 ? [P(b[0])[0], P(b[0])[1], 0.9] : null;
        if (t >= d.none) return [P(d.n)[0], P(d.n)[1], 0.9];
        const h = [...d.hops].reverse().find((e) => t >= e.at)!;
        return [P(h.v)[0], P(h.v)[1], 0.9];
      }
      return null;
    },
    update(t) {
      const born = (v: number) => DROPS.find((d) => d.n === v)?.made ?? null;
      tree.render(t, {
        show: (id) => { const v = Number(id), b = born(v), i = start.indexOf(v); return b === null ? outBack(seg(t, 26.4 + i * 0.4, 27 + i * 0.4)) : t >= b ? 1 : 0; },
        rod: (id) => { const v = Number(id), b = born(v), i = start.indexOf(v); return b === null ? outCubic(seg(t, 26.6 + i * 0.4, 27.2 + i * 0.4)) : outCubic(seg(t, b + 0.2, b + 0.9)); },
        tint: (id) => {
          const v = Number(id);
          let m = 0;
          for (const d of DROPS) { const h = d.hops.find((e) => e.v === v), b = d.back.find((e) => e[0] === v); if (h) m = Math.max(m, hold(t, h.at, h.go + 0.4, 0.25)); if (b) m = Math.max(m, hold(t, b[1], b[1] + 1.1, 0.25)); }
          const b = born(v);
          if (b !== null) return [C.ochre, 1 - 0.9 * seg(t, b + 2, b + 5)];
          const leafy = v === 20 || v === 80;
          return leafy && t > 62 ? [C.sage, hold(t, 62.4, 67)] : [C.ochre, m];
        },
        shift: (id) => { const v = Number(id); const h = DROPS.flatMap((d) => d.hops).find((e) => e.v === v && t >= e.at && t < e.at + 0.6); return h ? [0, -0.28 * Math.sin(Math.PI * seg(t, h.at, h.at + 0.6)), 0] : null; },
      });
      DROPS.forEach((d, i) => {
        const b = balls[i]!, stops = [...d.hops.map((h) => ({ p: over(h.v), at: h.at, go: h.go })), { p: P(d.n), at: d.made - 0.1, go: Infinity }];
        b.g.visible = t > d.from - 0.4 && t < d.made;
        const n = stepAt(t, stops.map((s) => s.at)), s = stops[Math.max(0, n)]!, nx = stops[n + 1];
        if (n < 0) b.g.position.set(s.p[0], lerp(s.p[1] + 3.6, s.p[1], seg(t, d.hops[0]!.at - 0.5, d.hops[0]!.at) ** 2), s.p[2]);
        else if (nx && t >= s.go) {
          const last = n === stops.length - 2, end = last ? d.none : nx.at, p = seg(t, s.go, end);
          const to: V3 = last ? [nx.p[0], nx.p[1] + 1.5 * (1 - seg(t, d.none + 0.6, d.made)), 0.2] : nx.p;
          b.g.position.set(lerp(s.p[0], to[0], p), lerp(s.p[1], to[1], p * p) + 1.7 * Math.sin(Math.PI * p) * (1 - p * 0.5), 0.2);
        } else b.g.position.set(s.p[0], s.p[1] + 0.7 * Math.abs(Math.sin(Math.PI * clamp((t - s.at) / 0.55))) * (t - s.at < 0.55 ? 1 : 0), 0.2);
        b.g.scale.setScalar(Math.max(0.001, smooth(seg(t, d.from - 0.4, d.from))));
        const on = hold(t, d.none - 0.2, d.made + 0.6, 0.3);
        holes[i]!.visible = on > 0.01;
        holes[i]!.scale.setScalar(Math.max(0.001, on * (1 + 0.06 * Math.sin(t * 7))));
      });
      const flat = DROPS.flatMap((d) => d.hops.map((h) => ({ ...h, n: d.n }))), i = stepAt(t, flat.map((h) => h.at)), h = flat[Math.max(0, i)]!;
      ask.show(`${h.n} ${h.n < h.v ? '<' : '>'} ${h.v}`);
      const on = i < 0 ? 0 : hold(t, h.at + 0.15, h.go + 0.7, 0.25);
      board.g.visible = on > 0.01;
      board.g.scale.setScalar(Math.max(0.001, on));
      board.g.position.set(h.n === 60 ? -6 : 6, 8, -0.6);
      pop(leaf, t, 62, 67.4);
    },
  };
}

/* ---------- 3 · removing a leaf, removing a node with one child ---------- */
interface Cut { n: number; path: [v: number, look: number, go: number][]; cut: number; back: number }
const CUT20: Cut = { n: 20, path: [[50, 74.8, 75.6], [30, 76.8, 77.6], [20, 78.8, 80.6]], cut: 80.6, back: 82.8 };
const CUT40: Cut = { n: 40, path: [[50, 87.2, 88], [30, 89.2, 90], [40, 91.2, 93.6]], cut: 93.6, back: 96 };
const cutFocus = (t: number, c: Cut, at: (v: number) => V3): V3 | null => {
  const p = [...c.path].reverse().find((e) => t >= e[1]);
  return p && t < c.back ? [at(p[0])[0], at(p[0])[1], 0.9] : null;
};
function easyCuts(k: Kit): Beat {
  const g = new THREE.Group();
  const list = [50, 30, 70, 20, 40, 60, 80, 35], tree = clayTree(k, spots(list), { r: 0.95, rod: 0.15 });
  g.add(tree.g);
  const a = k.tag('no child', 1.5, C.rust), b = k.tag('one child', 1.5, C.rust), c = k.tag('moves up', 1.5, C.sage);
  a.position.set(X(20) + 0.4, P(20)[1] - 1.8, 1);
  b.position.set(X(40) + 2.4, P(35)[1] - 0.1, 1);
  c.position.set(X(40), P(40)[1] - 1.8, 1);
  // clay scissors: two blades crossing at a pin
  const snip = new THREE.Group(), blades = [-1, 1].map((d) => { const o = new THREE.Group(), blade = k.box(0.34, 2.1, 0.22, C.paper, 0.1), ring = k.mesh(k.geo('grip', () => new THREE.TorusGeometry(0.42, 0.15, 10, 24)), C.rust); blade.position.y = 1; ring.position.set(0, -0.75, 0); blade.position.z = ring.position.z = d * 0.12; o.add(blade, ring); snip.add(o); return o; });
  snip.scale.setScalar(1.15);
  g.add(a, b, c, snip);
  return {
    from: 68, to: 104, g,
    focus: (t) => cutFocus(t, t < 86 ? CUT20 : CUT40, P),
    update(t) {
      const f20 = seg(t, CUT20.cut + 0.5, CUT20.cut + 1.7), f40 = seg(t, CUT40.cut + 0.5, CUT40.cut + 1.7), rise = smooth(seg(t, CUT40.cut + 0.9, CUT40.cut + 2.1));
      tree.render(t, {
        show: (id) => { const i = list.indexOf(Number(id)); return outBack(seg(t, 67 + i * 0.12, 67.5 + i * 0.12)) * (id === '20' ? (f20 < 1 ? 1 : 0) : id === '40' ? (f40 < 1 ? 1 : 0) : 1); },
        rod: (id) => { const i = list.indexOf(Number(id)); return outCubic(seg(t, 67.2 + i * 0.12, 67.8 + i * 0.12)) * (id === '20' ? 1 - seg(t, CUT20.cut + 0.35, CUT20.cut + 0.6) : id === '40' ? 1 - seg(t, CUT40.cut + 0.35, CUT40.cut + 0.6) : id === '35' && t > CUT40.cut + 0.4 ? smooth(seg(t, CUT40.cut + 1, CUT40.cut + 1.9)) : 1); },
        up: (id) => (id === '35' && t > CUT40.cut + 0.9 ? '30' : undefined),
        tint: (id) => {
          const v = Number(id);
          let m = 0;
          for (const c2 of [CUT20, CUT40]) { const e = c2.path.find((q) => q[0] === v); if (e) m = Math.max(m, hold(t, e[1], e[2] + 0.4, 0.25)); }
          if (v === 20 || v === 40) { const at = v === 20 ? CUT20.path[2]![1] : CUT40.path[2]![1]; return [C.rust, smooth(seg(t, at, at + 0.4))]; }
          if (v === 35) return [C.sage, hold(t, CUT40.cut + 0.6, 101)];
          return [C.ochre, m];
        },
        shift: (id) => {
          const fall = (p: number, y: number): V3 => [p * 1.4, -Math.max(0, bounce(clamp(p * 1.3))) * (y - 0.95), p * p * 13];
          if (id === '20') return f20 > 0 ? fall(f20, P(20)[1]) : null;
          if (id === '40') return f40 > 0 ? fall(f40, P(40)[1]) : null;
          return id === '35' ? [(X(40) - X(35)) * rise, GAP_Y * rise + 0.5 * Math.sin(Math.PI * rise), 0] : null;
        },
      });
      const cuts: [number, V3][] = [[CUT20.cut, [(X(20) + X(30)) / 2 - 0.5, (P(20)[1] + P(30)[1]) / 2 + 0.7, 1.1]], [CUT40.cut, [(X(40) + X(30)) / 2 + 0.6, (P(40)[1] + P(30)[1]) / 2 + 0.7, 1.1]]];
      const n = t < 86 ? 0 : 1, [at, p] = cuts[n]!, on = hold(t, at - 1.3, at + 1.3, 0.35);
      snip.visible = on > 0.01;
      snip.scale.setScalar(Math.max(0.001, on * 1.15));
      snip.position.set(p[0] + (1 - smooth(seg(t, at - 1.3, at - 0.5))) * (n ? 3 : -3), p[1] + 1.1, p[2]);
      snip.rotation.z = n ? 2.5 : -2.5;
      const openA = 0.5 - 0.42 * Math.max(Math.sin(Math.PI * seg(t, at, at + 0.7)), Math.sin(Math.PI * seg(t, at - 0.7, at - 0.2)));
      blades.forEach((o, i) => { o.rotation.z = (i ? 1 : -1) * openA; });
      pop(a, t, CUT20.path[2]![1] + 0.2, CUT20.cut + 0.6);
      pop(b, t, CUT40.path[2]![1] + 0.2, CUT40.cut + 0.6);
      pop(c, t, CUT40.cut + 1.5, 101.4);
    },
  };
}

/* ---------- 4 · removing a node with two children ---------- */
const TWO = { n: 50, seek: 110, step: 111.4, got: 113, look: 122.4, up: 124.6, seat: 127.2, sub: 130.4, p70: [131.8, 132.8], p60: 134, drop: 135.4, back: [137.6, 138.6] };
const Q: Record<string, V3> = { 50: [0, 7.7, 0], 30: [-4.6, 5.45, 0], 35: [-2.4, 3.2, 0], 70: [4.6, 5.45, 0], 60: [2.4, 3.2, 0], 80: [6.8, 3.2, 0] };
function heir(k: Kit): Beat {
  const g = new THREE.Group();
  const ids = ['50', '30', '70', '35', '60', '80'], up: Record<string, string> = { 30: 'seat', 70: 'seat', 35: '30', 60: '70', 80: '70' };
  const list: Spot[] = [...ids.map((id) => ({ id, at: Q[id]!, up: up[id], color: C.teal })), { id: 'new', text: '60', at: Q['50']!, color: C.sage }, { id: 'seat', text: ' ', at: Q['50']! }];
  const tree = clayTree(k, list, { r: 1.02, rod: 0.16 });
  g.add(tree.g);
  const LINE = [30, 35, 50, 60, 70, 80], LX = (i: number) => (i - 2.5) * 2.05;
  const shelf = k.box(LINE.length * 2.05 + 0.5, 0.55, 1.9, C.deep, 0.18);
  g.add(shelf);
  const row = LINE.map((v) => { const b = k.block(1.8, 1.4, 1.3, C.ochre, String(v), 1.35); g.add(b.g); return { ...b, v }; });
  const who = k.tag('who sits here?', 1.45, C.rust), next = k.tag('next in line', 1.4, C.sage), two = k.tag('two children', 1.45, C.rust);
  who.position.set(-4.7, 8, 1);
  two.position.set(4.6, 8, 1);
  g.add(who, next, two);
  const walker = k.ball(0.5, '#ffd77a', 0.6);
  g.add(walker);
  return {
    from: 104, to: 150, g,
    focus: (t) => {
      const at = (id: string): V3 => [Q[id]![0], Q[id]![1], 1];
      return track(t, [[TWO.seek - 0.2, at('70')], [TWO.step, at('60')], [TWO.got + 1.6, null], [TWO.look, at('50')], [TWO.up, at('60')], [TWO.seat, at('50')], [129, null], [TWO.sub, at('70')], [TWO.p60, at('60')], [137, null], [TWO.back[0]!, at('70')], [TWO.back[1]!, at('50')], [140, null]]);
    },
    update(t) {
      const fly = smooth(seg(t, TWO.seat, TWO.seat + 1.3)), off = seg(t, TWO.seat, TWO.seat + 1.1), fall = seg(t, TWO.drop + 0.2, TWO.drop + 1.4);
      const wave = (t - 141) / 0.14;
      tree.render(t, {
        show: (id) => {
          if (id === 'seat') return 0.02; // the rods hang on the seat, whoever sits in it
          if (id === 'new') return t >= TWO.seat ? 1 : 0;
          const p = outBack(seg(t, 103 + ids.indexOf(id) * 0.15, 103.6 + ids.indexOf(id) * 0.15));
          return p * (id === '50' ? 1 - smooth(off) : id === '60' ? (fall < 1 ? 1 : 0) : 1);
        },
        rod: (id) => (id === '60' ? 1 - seg(t, TWO.drop, TWO.drop + 0.25) : 1) * outCubic(seg(t, 103.2 + ids.indexOf(id) * 0.15, 103.9 + ids.indexOf(id) * 0.15)),
        tint: (id) => {
          const i = ['30', '35', 'new', '70', '80'].indexOf(id), w = Math.max(0, 1 - Math.abs(wave - i * 2) / 2) * seg(t, 141, 141.1);
          if (id === '50') return [C.rust, hold(t, 104.8, 130, 0.4)];
          if (id === '60') return [t > TWO.p60 ? C.rust : C.sage, t > TWO.p60 ? smooth(seg(t, TWO.p60, TWO.p60 + 0.4)) : hold(t, TWO.step, TWO.p60, 0.4)];
          if (id === '70') return [C.ochre, Math.max(w, hold(t, TWO.seek, TWO.step + 0.2, 0.3), hold(t, TWO.p70[0]!, TWO.p70[1]! + 0.8, 0.3), hold(t, TWO.back[0]!, TWO.back[1]!, 0.3))];
          return [C.ochre, w];
        },
        shift: (id) => {
          if (id === 'new') return [(1 - fly) * Q['60']![0], (1 - fly) * (Q['60']![1] - Q['50']![1]) + Math.sin(Math.PI * fly) * 0.8, Math.sin(Math.PI * fly) * 2.6];
          if (id === '50') return [-off * 7, Math.sin(Math.PI * off) * 1.2 + off * 0.6, off * 3];
          if (id === '60' && fall > 0) return [fall * 8.5, -bounce(clamp(fall * 1.3)) * 2.2 + Math.sin(Math.PI * fall) * 0.8, fall * fall * 12];
          return null;
        },
      });
      const wp: V3 = t < TWO.step - 0.4 ? Q['70']! : Q['60']!, from: V3 = t < TWO.step - 0.4 ? Q['50']! : Q['70']!, m = smooth(seg(t, t < TWO.step - 0.4 ? TWO.seek - 0.8 : TWO.step - 0.4, t < TWO.step - 0.4 ? TWO.seek : TWO.step + 0.3));
      pop(walker, t, TWO.seek - 1, 115.4);
      walker.position.set(lerp(from[0], wp[0], m), lerp(from[1], wp[1], m) + 1.45 + 0.6 * Math.sin(Math.PI * m), 0.4);
      pop(two, t, 104.8, 108);
      pop(who, t, 107, 113);
      shelf.position.set(0, lerp(-0.6, 0.28, smooth(seg(t, 113.6, 114.4))), 2.6);
      row.forEach((b, i) => {
        const a = 114 + i * 0.16, out = b.v === 50 ? smooth(seg(t, TWO.seat + 0.2, TWO.seat + 1)) : 0, close = i > 2 ? smooth(seg(t, TWO.seat + 0.9, TWO.seat + 1.6)) : 0;
        b.g.visible = t > a && out < 1;
        b.g.scale.setScalar(Math.max(0.001, outBack(seg(t, a, a + 0.5)) * (1 - out)));
        const w = Math.max(0, 1 - Math.abs(wave - ([30, 35, 60, 70, 80].indexOf(b.v)) * 2) / 2) * seg(t, 141, 141.1);
        b.g.position.set(LX(i - close * 0.5) + (i < 2 ? smooth(seg(t, TWO.seat + 0.9, TWO.seat + 1.6)) * 1.02 : 0), 1.28 + (b.v === 60 ? hold(t, 116, 126, 0.4) * 0.45 : 0) + w * 0.5, 2.6);
        b.mat.color.copy(col(C.ochre)).lerp(col(b.v === 50 ? C.rust : C.sage), b.v === 50 ? hold(t, 115.2, 130, 0.4) : b.v === 60 ? smooth(seg(t, 116, 116.5)) : w);
      });
      next.position.set(LX(3) + 4.9, 0.6, 4.2);
      pop(next, t, 116.3, 117.8);
    },
  };
}

/* ---------- 5 · three cases on cards, and the price ---------- */
function recap(k: Kit): Beat {
  const g = new THREE.Group();
  const X3 = [-6.2, 0, 6.2];
  const cards = [['no child', 'just cut', C.teal], ['one child', 'moves up', C.ochre], ['two children', 'next in line', C.plum]].map(([a, b, c], i) => {
    const o = new THREE.Group(), slab = k.box(5.5, 6.4, 0.6, C.paper, 0.35), band = k.block(5, 1.35, 0.4, c!, a, 1.2, i === 1 ? C.ink : C.cream), foot = k.text(b!, 1.3, C.ink);
    slab.position.y = 3.4;
    band.g.position.set(0, 5.7, 0.35);
    foot.position.set(0, 1.1, 0.38);
    o.add(slab, band.g, foot);
    o.position.x = X3[i]!;
    g.add(o);
    // a tiny tree on each card
    const minis: Spot[] = [{ id: 'a', text: ' ', at: [0, 4.1, 0.7], color: c }, ...(i > 0 ? [{ id: 'b', text: ' ', at: [i === 1 ? 0.9 : -1.1, 2.4, 0.7] as V3, up: 'a', color: C.stone }] : []), ...(i > 1 ? [{ id: 'c', text: ' ', at: [1.1, 2.4, 0.7] as V3, up: 'a', color: C.sage }] : [])];
    const tree = clayTree(k, minis, { r: 0.58, rod: 0.1, rodColor: C.deep });
    o.add(tree.g);
    return { o, tree, at: 151 + i * 2.2, loop: 154 + i * 2.2 };
  });
  const verdict = k.plaque('O(log n)', 'add or remove', C.sage), pair = [['1000 players', '10 steps', C.teal], ['1000000 players', '20 steps', C.rust]].map(([a, b, c], i) => { const o = k.block(7.6, 2.6, 1.6, c!), t1 = k.text(a!, 1.3, C.cream, 6.9), t2 = k.text(b!, 1.5, C.cream, 6.9); t1.position.set(0, 0.55, 0.88); t2.position.set(0, -0.6, 0.88); o.g.add(t1, t2); g.add(o.g); return { o, at: 164.4 + i * 1.6 }; });
  g.add(verdict);
  return {
    from: 150, to: 182, g,
    focus: (t) => track(t, [[164.4, [-4.4, 1.6, 4.4]], [165.4, null], [166, [4.4, 1.6, 4.4]], [167.4, null]]),
    update(t) {
      const away = smooth(seg(t, 161, 162));
      cards.forEach((c, i) => {
        const p = outCubic(seg(t, c.at, c.at + 0.8)), q = smooth(seg((t - c.loop + 400) % 4, 0, 1.2)) * (t > c.loop ? 1 : 0), fade = 1 - seg((t - c.loop + 400) % 4, 3.4, 3.9), life = t > c.loop ? fade : 1;
        c.o.visible = p > 0 && away < 1;
        c.o.position.set(X3[i]!, lerp(-8, 0, p) - away * 9 + Math.sin(t * 1.3 + i) * 0.05, 0);
        c.o.rotation.y = -X3[i]! * 0.02;
        c.tree.render(t, {
          show: (id) => (id === 'a' ? 1 - q : 1) * Math.max(0.02, life),
          rod: (id) => (1 - (i === 1 || id === 'c' ? q : 0)) * (life > 0.98 ? 1 : 0),
          up: (id) => (i === 2 && id === 'b' && q > 0.5 ? 'c' : undefined),
          tint: (id) => (id === 'a' ? [C.rust, seg(q, 0, 0.3)] : null),
          shift: (id) => (id === 'a' ? [-q * 1.6, 0, q * 1.5] : (i === 1 && id === 'b') ? [-0.9 * q, 1.7 * q, 0] : i === 2 && id === 'c' ? [-1.1 * q, 1.7 * q, 0] : null),
        });
      });
      verdict.visible = t > 162.4;
      verdict.position.set(0, lerp(12, 0, bounce(seg(t, 162.4, 163.2))), -1.6);
      verdict.scale.setScalar(1.15);
      pair.forEach((p, i) => { pop(p.o.g, t, p.at); p.o.g.position.set(i ? 4.4 : -4.4, 1.45 + Math.sin(t * 1.7 + i) * 0.07, 3.8); });
    },
  };
}

/* ---------- the monitor ---------- */
const w = (...x: [string, string][]): Watch => x;
const addSteps = (d: Drop): Step[] => {
  const s = (v: string): Watch => w(['n', String(d.n)], ['me', v]);
  return [
    { at: d.from, line: 0, in: `root = add(root, ${d.n})`, watch: w(['n', String(d.n)]) },
    ...d.hops.flatMap((h): Step[] => [{ at: h.at, line: 6, watch: s(String(h.v)) }, { at: h.go, line: d.n < h.v ? 7 : 9, watch: s(String(h.v)) }]),
    { at: d.none, line: 4, watch: s('None') },
    { at: d.made, line: 5, watch: s('None') },
    ...d.back.map(([v, at]): Step => ({ at, line: 10, watch: s(String(v)) })),
  ];
};
const cutSteps = (c: Cut, prompt: number): Step[] => [
  { at: prompt, line: 0, in: `root = cut(root, ${c.n})`, watch: w(['n', String(c.n)]) },
  ...c.path.flatMap(([v, look, go]): Step[] => {
    const s = w(['n', String(c.n)], ['me', String(v)]);
    return v === c.n ? [{ at: look, line: 8, watch: s }, { at: go, line: 9, watch: w(['n', String(c.n)], ['me', String(v)], ['returns', c.n === 20 ? 'None' : '35']) }] : [{ at: look, line: c.n < v ? 4 : 6, watch: s }, { at: go, line: c.n < v ? 5 : 7, watch: s }];
  }),
  { at: c.back, line: 14, watch: w(['n', String(c.n)], ['me', '30']) },
];
const CUT_CODE = ['from smallest import smallest', '', 'def cut(me, n):', '    if n < me.value:', '        me.left = cut(me.left, n)', '    elif n > me.value:', '        me.right = cut(me.right, n)', '    elif not (me.left and me.right):', '        return me.left or me.right', '    else:', '        up = smallest(me.right)', '        me.value = up', '        me.right = cut(me.right, up)', '    return me'];
const program: Program[] = [
  {
    from: 0, to: 26, file: 'scores.py',
    code: ['# a leaderboard, kept in order', 'scores = [20, 30, 40, 50, 70, 80]', '', '# a new score joins at index 4', 'scores.insert(4, 60)', 'print(scores)'],
    typing: [{ from: 4.9, to: 7.6, a: 1, b: 2 }, { from: 10.6, to: 13.4, a: 4, b: 6 }],
    steps: [
      { at: 8, line: 2, watch: w(['scores', '6']) },
      { at: JOIN, line: 5, watch: w(['scores', '7'], ['moved', '2']) },
      { at: 18, line: 6, out: '[20, 30, 40, 50, 60, 70, 80]', watch: w(['scores', '7'], ['moved', '2']) },
    ],
  },
  {
    from: 26, to: 68, file: 'add.py',
    code: ['from node import Node', '', 'def add(me, n):', '    if me is None:', '        return Node(n)', '    if n < me.value:', '        me.left = add(me.left, n)', '    else:', '        me.right = add(me.right, n)', '    return me'],
    typing: [{ from: 26.2, to: 30.6, a: 1, b: 10 }],
    steps: DROPS.flatMap(addSteps),
  },
  {
    from: 68, to: 104, file: 'cut.py', code: CUT_CODE,
    typing: [{ from: 68.2, to: 72.4, a: 3, b: 9 }, { from: 72.5, to: 73, a: 14, b: 14 }],
    steps: [...cutSteps(CUT20, 73.6), ...cutSteps(CUT40, 86)],
  },
  {
    from: 104, to: 118, file: 'smallest.py',
    code: ['def smallest(me):', '    while me.left:', '        me = me.left', '    return me.value'],
    typing: [{ from: 106, to: 108.2, a: 1, b: 4 }],
    steps: [
      { at: 108.8, line: 0, in: 'smallest(root.right)', watch: w(['me', '70']) },
      { at: TWO.seek, line: 2, watch: w(['me', '70']) },
      { at: TWO.step, line: 3, watch: w(['me', '60']) },
      { at: TWO.got, line: 4, out: '60', watch: w(['me', '60'], ['value', '60']) },
    ],
  },
  {
    from: 118, to: 150, file: 'cut.py', code: CUT_CODE,
    typing: [{ from: 118.2, to: 120.8, a: 1, b: 14 }],
    steps: [
      { at: 121.4, line: 0, in: 'root = cut(root, 50)', watch: w(['n', '50']) },
      { at: TWO.look, line: 8, watch: w(['n', '50'], ['me', '50']) },
      { at: TWO.up, line: 11, watch: w(['n', '50'], ['me', '50'], ['up', '60']) },
      { at: TWO.seat, line: 12, watch: w(['n', '50'], ['me', '60'], ['up', '60']) },
      { at: TWO.sub, line: 13, watch: w(['n', '50'], ['me', '60'], ['up', '60']) },
      { at: TWO.p70[0]!, line: 4, watch: w(['n', '60'], ['me', '70']) },
      { at: TWO.p70[1]!, line: 5, watch: w(['n', '60'], ['me', '70']) },
      { at: TWO.p60, line: 8, watch: w(['n', '60'], ['me', '60']) },
      { at: TWO.drop, line: 9, watch: w(['n', '60'], ['returns', 'None']) },
      { at: TWO.back[0]!, line: 14, watch: w(['me', '70']) },
      { at: TWO.back[1]!, line: 14, watch: w(['me', '60'], ['root', '60']) },
    ],
  },
  {
    from: 150, to: 182, file: 'steps.py',
    code: ['# levels of a bushy tree', 'def steps(players):', '    levels = 0', '    while players > 0:', '        players = players // 2', '        levels += 1', '    return levels', '', 'print(steps(1000))', 'print(steps(1000000))'],
    typing: [{ from: 150.4, to: 154.4, a: 1, b: 10 }],
    steps: [
      { at: 164.4, line: 9, out: '10', watch: w(['players', '1000'], ['steps', '10']) },
      { at: 166, line: 10, out: '20', watch: w(['players', '1000000'], ['steps', '20']) },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 25.6, 'A new score arrives'],
    [26.4, 67.6, 'Adding: walk, then hang'],
    [68.4, 103.6, 'Removing: the easy cuts'],
    [104.4, 149.6, 'Removing the boss'],
    [150.4, 181.4, 'Three cases, one path'],
  ],
  captions: [
    [4.8, 10, 'A game keeps its high scores [o:in order].'],
    [10.2, 14.4, 'Someone just scored [t:60]!'],
    [14.6, 18.8, 'In a row, bigger scores must [r:move over].'],
    [19, 25.6, 'With a million players, that is a lot of moving.'],
    [26.4, 30.8, 'In a [t:search tree], nobody has to move.'],
    [31, 35.4, 'Let 60 fall in. It is bigger than 50: go right.'],
    [35.6, 38.8, 'Smaller than 70: go left.'],
    [39, 42, 'An [r:empty spot]! That is where 60 belongs.'],
    [42.2, 47.4, 'Hang it on 70. All others [s:stayed put].'],
    [47.6, 52, 'Now 35: left of 50, right of 30...'],
    [52.2, 57.8, '...and left of 40. Empty again: hang it there.'],
    [58, 61.8, 'The way down is the [o:search] you already know.'],
    [62, 67.6, 'New nodes always join at the edge, as a [s:leaf].'],
    [68.4, 73.4, 'Removing starts the same way: find it first.'],
    [73.6, 78.6, 'Remove [r:20]: left, then left again.'],
    [78.8, 82.6, 'It has [r:no children]. Snip, and it is gone.'],
    [82.8, 85.8, 'That was case one: a leaf.'],
    [86, 91, 'Remove [r:40]: left, then right.'],
    [91.2, 95.4, 'It has [r:one child], 35. Do not lose it!'],
    [95.6, 103.6, 'So 35 [s:moves up] and takes the place of 40.'],
    [104.4, 108.4, 'Now remove [r:50]. Two children hang on it!'],
    [108.6, 112.8, 'Who fits its seat? Go right, then [o:left, left...]'],
    [113, 117.6, '[s:60]: the next bigger number after 50.'],
    [117.8, 122.2, 'Bigger than all on the left, smaller than the rest.'],
    [122.4, 127, 'So we do not pull the node out.'],
    [127.2, 130.2, 'We give it a [s:new value]: 60 takes the seat.'],
    [130.4, 135.2, 'Now 60 is there twice. Remove the [r:old one].'],
    [135.4, 140.2, 'It is a leaf, so that is an [s:easy cut].'],
    [140.4, 149.6, 'Read it left to right: [o:still in order].'],
    [150.4, 153, 'Three cases. No child: [t:just cut].'],
    [153.2, 155.2, 'One child: it [o:moves up].'],
    [155.4, 161, 'Two children: the [p:next in line] takes the seat.'],
    [161.2, 165.8, 'All of it happens on [s:one path] down the tree.'],
    [166, 171.4, 'A million players: about [r:20 steps], not a million.'],
    [171.6, 176, 'Contacts, calendars, high scores: always in order.'],
    [176.2, 181.4, 'Next: how to [p:walk through] a whole tree.'],
  ],
  shots: [
    [0, 0, 0, 3.6, 0.6, 20, 13, 36, 1.08],
    [4.4, 0, 0, 3.7, 0.6, 14, 15, 37, 1.08],
    [15, 0, 0, 3.7, 0.4, -8, 16, 37, 1.08],
    [25.4, 0, 0, 3.7, 0.4, 8, 14, 37, 1.08],
    [28.4, 1, 0, 4.9, 0, 14, 10, 38, 1.04],
    [42, 1, 0, 4.9, 0, -6, 12, 38, 1.04],
    [55, 1, 0, 4.7, 0, -14, 13, 38, 1.04],
    [67, 1, 0, 4.6, 0, 8, 12, 38, 1.04],
    [70.4, 2, 0, 4.4, 0, 14, 13, 37, 1.04],
    [81, 2, -0.8, 4.3, 0, -2, 14, 35, 1.04],
    [93, 2, -0.8, 4.3, 0, -12, 13, 35, 1.04],
    [103, 2, 0, 4.4, 0, 4, 12, 37, 1.04],
    [105.8, 3, 0, 4.4, 0.4, 14, 12, 37, 1.04],
    [118, 3, 0, 4.2, 0.4, -4, 13, 37, 1.04],
    [130, 3, 0, 4.2, 0.4, -14, 13, 37, 1.04],
    [142, 3, 0, 4.2, 0.4, 6, 14, 37, 1.04],
    [149, 3, 0, 4.2, 0.4, 12, 13, 38, 1.04],
    [151.6, 4, 0, 3.9, 0, 10, 10, 37, 1.1],
    [161, 4, 0, 3.9, 0, -8, 12, 37, 1.1],
    [165, 4, 0, 3.4, 0.6, -6, 15, 36, 1.05],
    [182, 4, 0, 3.4, 0.6, 12, 16, 37, 1.05],
  ],
  build: (ctx) => playBeats(ctx, [leaderboard, adding, easyCuts, heir, recap]),
};
