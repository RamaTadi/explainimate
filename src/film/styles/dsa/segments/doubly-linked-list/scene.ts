import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { C, clamp, hold, keys, lerp, outBack, outCubic, seg, smooth, stepAt } from '../../ease';
import { arc, link, pop, type Kit, type V3 } from '../../kit';
import type { Program, SegmentScene, Watch } from '../../segment';
import { fall, tint } from '../dynamic-array/props';

const A = new THREE.Vector3(), B = new THREE.Vector3();
const rod = (k: Kit, color: string, r = 0.2) => k.mesh(k.geo(`rod${r}`, () => new THREE.CylinderGeometry(r, r, 1, 10)), color);
const join = (m: THREE.Object3D, a: V3, b: V3, p = 1) => link(m, A.set(...a), B.set(...b), p);

/* ---------- 1 · a music player that goes both ways ---------- */
const SONGS = [['sun', C.ochre], ['rain', C.teal], ['wind', C.sage], ['snow', C.plum], ['dusk', C.rust]] as const;
const CUT = 22.4;
function player(k: Kit): Beat {
  const g = new THREE.Group();
  const discs = SONGS.map(([s, c]) => {
    const o = new THREE.Group(), spin = new THREE.Group();
    const vinyl = k.mesh(k.geo('vinyl', () => new THREE.LatheGeometry(([[0.01, 0.2], [0.9, 0.2], [1, 0.14], [1.7, 0.2], [1.8, 0.14], [2.4, 0.2], [2.75, 0.1], [2.8, 0], [2.7, -0.16], [0.01, -0.2]] as const).map(([x, y]) => new THREE.Vector2(x, y)).reverse(), 48).rotateX(Math.PI / 2)), '#5a3a33');
    const label = k.mesh(k.geo('label', () => new THREE.CylinderGeometry(1.25, 1.25, 0.2, 36).rotateX(Math.PI / 2)), c);
    label.position.z = 0.2;
    const shine = k.box(1.1, 0.12, 0.1, '#a98074', 0.04), shine2 = k.box(1.1, 0.12, 0.1, '#a98074', 0.04);
    shine.position.set(1.9, 0.4, 0.2); shine2.position.set(-1.9, -0.4, 0.2);
    spin.add(vinyl, label, shine, shine2);
    const name = k.text(s, 1.25, c === C.ochre || c === C.sage ? C.ink : C.cream, 2.3);
    name.position.z = 0.36;
    o.add(spin, name);
    g.add(o);
    return { o, spin };
  });
  const back = k.block(4, 1.7, 1.2, C.plum, '← back', 1.35, C.cream), next = k.block(4, 1.7, 1.2, C.teal, 'next →', 1.35, C.cream);
  const shelf = k.box(20, 0.6, 5.4, C.deep, 0.24);
  const shift = k.tag('everyone behind moves', 1.45, C.rust);
  g.add(back.g, next.g, shelf, shift);
  return {
    from: 0, to: 30, g,
    focus: (t) => track(t, [[9, [0, 5.4, 1]], [10.8, null], [12.4, [4.4, 1.6, 4.6]], [14, [0, 5.4, 1]], [15.6, null], [16.4, [-4.4, 1.6, 4.6]], [18, [0, 5.4, 1]], [19.6, null], [22.2, [4.6, 5.6, 0]], [24, null]]),
    update(t) {
      const cur = keys(t, [[0, 0], [1.6, 1], [2.8, 2], [4, 3], [5.6, 1], [12.6, 2], [16.6, 1]], 0.8);
      const gap = smooth(seg(t, CUT + 0.9, CUT + 1.9));
      discs.forEach((d, i) => {
        const off = i === 2 ? smooth(seg(t, CUT, CUT + 1.1)) : 0;
        const o = i - (i > 2 ? gap : 0) - cur, m = Math.min(1.4, Math.abs(o));
        const come = 1 - outCubic(seg(t, 0.2 + i * 0.2, 1.4 + i * 0.2));
        d.o.visible = off < 1 && Math.abs(o) < 3.4;
        d.o.position.set(Math.sign(o) * (4.9 * Math.min(1, Math.abs(o)) + 3.6 * Math.max(0, Math.abs(o) - 1)), 5.5 + off * 7 - m * 0.4 + (i > 2 ? Math.sin(Math.PI * gap) * 0.7 : 0), 1.4 - m * 2.6 + come * 14 + off * 6);
        d.o.rotation.set(0, -clamp(o, -1, 1) * 0.42, 0);
        d.o.scale.setScalar((1 - m * 0.2) * (1 - off * 0.4) * Math.max(0.001, 1 - come) * (1 - smooth(seg(Math.abs(o), 2.6, 3.4))) || 0.001);
        d.spin.rotation.z = -t * (1.6 + 0.2 * i) - off * 6;
      });
      shelf.position.set(0, lerp(-1, 0.3, smooth(seg(t, 0.2, 1))), 2.6);
      const press = (at: number) => hold(t, at, at + 0.6, 0.25) * 0.5;
      pop(next.g, t, 5.2); pop(back.g, t, 5.5);
      next.g.position.set(4.4, 1.55, 4 - press(12.4));
      back.g.position.set(-4.4, 1.55, 4 - press(16.4));
      pop(shift, t, CUT + 1, CUT + 4.4);
      shift.position.set(3, 9.1, 0);
    },
  };
}

/* ---------- 2 · a node with two pockets ---------- */
const NAMES = ['A', 'B', 'C', 'D'];
const NX = (i: number) => (i - 1.5) * 5;
const JOINS = [50.2, 53.4, 55];
const FWD = [59.6, 60.6], BWD = [64.4, 65.4];
function pockets(k: Kit): Beat {
  const g = new THREE.Group(), Y = 4;
  const nodes = NAMES.map((s, i) => {
    const o = new THREE.Group(), b = k.block(1.8, 2.3, 2.1, C.ochre, s, 2.1), l = k.block(1.05, 1.9, 1.9, C.rust), r = k.block(1.05, 1.9, 1.9, C.teal), leg = k.box(0.8, 3, 0.8, C.deep, 0.2);
    l.g.position.x = -1.45; r.g.position.x = 1.45; leg.position.y = -2.3;
    o.add(leg, b.g, l.g, r.g);
    g.add(o);
    return { o, b, x: NX(i) };
  });
  const nexts = [0, 1, 2].map((i) => { const a = k.tube(arc([NX(i) + 1.45, Y + 1, 0.3], [NX(i + 1) - 1.1, Y + 1.5, 0.3], 1.9), C.teal, 0.17); g.add(a.mesh, a.tip); return a; });
  const prevs = [0, 1, 2].map((i) => { const a = k.tube(arc([NX(i + 1) - 1.45, Y - 1, 0.9], [NX(i) + 1.1, Y - 1.5, 0.9], -1.9), C.rust, 0.17); g.add(a.mesh, a.tip); return a; });
  const tn = k.tag('next', 1.5, C.teal), tp = k.tag('prev', 1.5, C.rust), bead = k.ball(0.5, '#ffd77a', 0.7);
  g.add(tn, tp, bead);
  const at = (i: number): V3 => [NX(i), Y + 1, 1];
  return {
    from: 30, to: 74, g,
    focus: (t) => track(t, [[41.6, at(0)], [43.4, null], [46, at(2)], [47.6, null], [50.2, [NX(0) + 1.4, Y + 1, 0.6]], [51.6, [NX(1) - 1.4, Y - 0.8, 1]], [53, null], [53.4, [NX(1) + 1.4, Y + 1, 0.6]], [55.2, null], [58.8, at(0)], [59.8, null], [62.2, at(2)], [63, null], [63.6, at(3)], [64.6, null], [67, at(1)], [68.6, null]]),
    update(t) {
      nodes.forEach((n, i) => {
        const a = i ? (i === 1 ? 42.4 : 45.6 + (i - 2) * 0.6) : 31, p = seg(t, a, a + 0.9);
        n.o.visible = p > 0;
        const here = Math.max(hold(t, [58.6, 60.4, 61.4, 0][i]! || 999, [59.8, 61.2, 63, 0][i]! || 999, 0.2), hold(t, [999, 66.2, 65.2, 63.4][i]!, [999, 68.6, 66, 64.8][i]!, 0.2));
        n.o.position.set(lerp(i ? n.x : 0, n.x, i ? 1 : smooth(seg(t, 40.4, 41.4))), lerp(-6, Y, outBack(p)) + here * 0.25 + Math.sin(t * 1.5 - i * 0.6) * 0.05, 0);
        n.o.scale.setScalar(i ? 1 : 1 + 0.5 * hold(t, 32, 41, 0.8));
        tint(n.b.mat, C.ochre, C.sage, here * 0.9);
      });
      const j = (i: number) => (i === 0 ? JOINS[0]! : JOINS[i]!);
      nexts.forEach((a, i) => a.draw(smooth(seg(t, j(i), j(i) + 0.9))));
      prevs.forEach((a, i) => { const s = i === 0 ? 51.6 : j(i) + 0.6; a.draw(smooth(seg(t, s, s + 0.9))); });
      const big = t < 41;
      pop(tn, t, big ? 35.4 : 56.8, big ? 40.4 : 73.4);
      pop(tp, t, big ? 34.4 : 57.4, big ? 40.4 : 73.4);
      tn.position.set(big ? 3.9 : NX(1) + 2.5, big ? Y + 2.4 : Y + 3.4, 0);
      tp.position.set(big ? -3.9 : NX(1) + 2.5, big ? Y + 2.4 : Y - 3.5, 1.4);
      let q: THREE.Vector3 | null = null;
      const f = stepAt(t, FWD), b = stepAt(t, BWD);
      if (f >= 0 && t < FWD[f]! + 0.9) q = nexts[f]!.curve.getPointAt(seg(t, FWD[f]!, FWD[f]! + 0.85));
      if (b >= 0 && t < BWD[b]! + 0.9) q = prevs[2 - b]!.curve.getPointAt(seg(t, BWD[b]!, BWD[b]! + 0.85));
      bead.visible = !!q;
      if (q) bead.position.copy(q);
    },
  };
}

/* ---------- 3 · four friends holding hands ---------- */
const FR = ['A', 'B', 'C', 'D'], FX = (i: number) => (i - 1.5) * 4.7;
const FH = [C.ochre, C.teal, C.rust, C.plum] as const;
const OUT = 82, CUT1 = 84.2, CUT2 = 86.6, BACK1 = 107.4, BACK2 = 109.6;
function friends(k: Kit): Beat {
  const g = new THREE.Group();
  const guys = FR.map((s, i) => {
    const o = new THREE.Group(), body = k.mesh(k.geo('gbody', () => new THREE.SphereGeometry(1.35, 32, 22).scale(1, 1.25, 0.9)), FH[i]!), head = k.ball(0.85, C.blush);
    body.position.y = 1.8; head.position.y = 4;
    const t = k.text(s, 1.7, i === 0 ? C.ink : C.cream);
    t.position.set(0, 1.5, 1.32);
    o.add(body, head, t);
    for (const x of [-0.3, 0.3]) { const e = k.mesh(k.geo('gwhite', () => new THREE.SphereGeometry(0.22, 14, 10)), C.paper, false), p = k.mesh(k.geo('gpupil', () => new THREE.SphereGeometry(0.11, 10, 8)), C.ink, false); e.position.set(x, 4.15, 0.7); p.position.set(x + 0.03, 4.15, 0.9); o.add(e, p); }
    for (const x of [-0.55, 0.55]) { const f = k.mesh(k.geo('gfoot', () => new THREE.SphereGeometry(0.42, 16, 10).scale(1, 0.6, 1.3)), C.deep); f.position.set(x, 0.22, 0.3); o.add(f); }
    g.add(o);
    return { o, body, head };
  });
  // hands[n] goes from friend n to friend n+1 (next, upper) and back (prev, lower)
  const ups = [0, 1, 2].map(() => { const r = rod(k, C.teal, 0.21); g.add(r); return r; });
  const downs = [0, 1, 2].map(() => { const r = rod(k, C.rust, 0.21); g.add(r); return r; });
  const legend = [k.tag('next', 1.4, C.teal), k.tag('prev', 1.4, C.rust)];
  const slow = k.tag('A? B? ... who holds C?', 1.5, C.rust), verdict = k.plaque('O(1)', 'two arrows', C.sage);
  g.add(...legend, slow, verdict);
  return {
    from: 74, to: 118, g,
    focus: (t) => track(t, [[OUT, [FX(2), 3, 4]], [83.6, null], [CUT1, [FX(1) + 2, 3, 1]], [CUT2, [FX(3) - 2, 2.1, 1]], [88.2, null], [90, [FX(3), 3, 1]], [91.8, [FX(1), 3, 1]], [93.4, null], [BACK1, [FX(1) + 2, 3, 1]], [109, null], [BACK2, [FX(2) + 2, 3, 1]], [111, null], [112, [FX(2), 3, 1]], [113.6, null]]),
    update(t) {
      const out = keys(t, [[0, 0], [OUT, 0.6], [CUT2 + 1.4, 1], [105.2, 0.6], [BACK2 + 0.4, 0]], 1);
      const seek = seg(t, 94.8, 99.6);
      const at = guys.map((q, i) => {
        const come = 1 - outCubic(seg(t, 73 + i * 0.35, 74.6 + i * 0.35)), z = i === 2 ? out * 5.6 : 0;
        const x = FX(i) - (i === 2 ? out * 0.4 : 0) + come * 24;
        const bob = Math.abs(Math.sin(t * 2.6 + i)) * 0.1 + Math.abs(Math.sin(t * 11 + i)) * 0.25 * (come > 0.02 ? 1 : 0);
        q.o.position.set(x, bob, z);
        const ask = hold(t, 94.8, 99.6, 0.4) * (i < 2 ? hold(seek * 2, i, i + 1, 0.3) : 0);
        q.o.position.y += ask * 0.9;
        q.o.rotation.set(0, Math.sin(t * 0.9 + i * 1.7) * 0.12 + (i === 2 ? -0.25 * out : 0), Math.sin(t * 1.3 + i) * 0.03);
        tint(q.body.material, FH[i]!, C.stone, i === 2 ? hold(t, CUT2 + 0.6, 105.6, 0.6) * 0.6 : 0);
        return [x, bob, z] as V3;
      });
      const hand = (i: number, side: number, y: number): V3 => [at[i]![0] + side * 1.15, at[i]![1] + y, at[i]![2] + 0.35];
      const mix = (a: V3, b: V3, p: number): V3 => [lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p)];
      const on = smooth(seg(t, 76.6, 77.6));
      const over = smooth(seg(t, CUT1, CUT1 + 1)) * (1 - smooth(seg(t, BACK1, BACK1 + 0.9))), under = smooth(seg(t, CUT2, CUT2 + 1)) * (1 - smooth(seg(t, BACK2 + 0.3, BACK2 + 1.2)));
      const UP = 2.95, LO = 2;
      join(ups[0]!, hand(0, 1, UP), hand(1, -1, UP), on);
      join(downs[0]!, hand(1, -1, LO), hand(0, 1, LO), on);
      join(ups[1]!, hand(1, 1, UP), mix(hand(2, -1, UP), hand(3, -1, UP), over), on);
      join(downs[2]!, hand(3, -1, LO), mix(hand(2, 1, LO), hand(1, 1, LO), under), on);
      // C still holds on by itself until it has left
      const cOwn = t < CUT2 + 1.2 ? on : 0;
      join(downs[1]!, hand(2, -1, LO), hand(1, 1, LO), t > BACK1 + 0.4 ? smooth(seg(t, BACK1 + 0.4, BACK1 + 1.3)) : cOwn * (1 - smooth(seg(t, CUT2 + 0.6, CUT2 + 1.2))));
      join(ups[2]!, hand(2, 1, UP), hand(3, -1, UP), t > BACK2 ? smooth(seg(t, BACK2, BACK2 + 0.9)) : cOwn * (1 - smooth(seg(t, CUT2 + 0.6, CUT2 + 1.2))));
      pop(legend[0]!, t, 77.6, 81.4); pop(legend[1]!, t, 78, 81.4);
      legend[0]!.position.set(0, 5.4, 0); legend[1]!.position.set(0, 0.7, 2);
      pop(slow, t, 95, 99.6);
      slow.position.set(FX(0) + 3, 7.2, 0);
      verdict.visible = t > 101 && t < 105.4;
      verdict.position.set(0.2, fall(t, 101, 14, 4) - 11 * smooth(seg(t, 104.4, 105.2)), -3.4);
    },
  };
}

/* ---------- 4 · recently used apps ---------- */
const PX = [-4.7, 0, 4.7];
const M1 = 134.8, M2 = 147.2;
const APPS: { s: string; c: string; path: [number, number][]; lift: number }[] = [
  { s: 'chat', c: C.sage, path: [[0, 0], [M1 + 1, 1], [M2 + 0.6, 2]], lift: 0 },
  { s: 'maps', c: C.teal, path: [[0, 1], [M1 + 1, 2], [M2 + 1, 0]], lift: M2 },
  { s: 'mail', c: C.rust, path: [[0, 2], [M1 + 1.6, 0], [M2 + 0.6, 1]], lift: M1 },
];
function recent(k: Kit): Beat {
  const g = new THREE.Group();
  const cards = APPS.map((a) => {
    const o = new THREE.Group(), body = k.box(3.7, 5.4, 0.7, a.c, 0.4), screen = k.box(3.1, 4.2, 0.3, C.paper, 0.2), icon = k.ball(0.75, a.c);
    screen.position.set(0, 0.2, 0.3); icon.position.set(0, 1.1, 0.55); icon.scale.z = 0.4;
    const name = k.text(a.s, 1.45, C.ink, 2.9);
    name.position.set(0, -0.8, 0.5);
    o.add(body, screen, icon, name);
    g.add(o);
    return { ...a, o };
  });
  const ends = ['front', 'end'].map((s, i) => { const b = k.block(2.6, 3.4, 2, C.plum, s, 1.4, C.cream); g.add(b.g); return { ...b, x: i ? 9.1 : -9.1 }; });
  const rods = Array.from({ length: 8 }, (_, i) => { const r = rod(k, i % 2 ? C.rust : C.teal, 0.17); g.add(r); return r; });
  const same = k.tag('any length, same work', 1.45, C.sage);
  g.add(same);
  /** Who stands at each place, before the first move, after it, and after the second. */
  const ORDER = [[0, 1, 2], [2, 0, 1], [1, 2, 0]];
  return {
    from: 118, to: 158, g,
    focus: (t) => track(t, [[126.4, [0, 5, 1]], [128, null], [130.4, [-9.1, 3.4, 1.4]], [131.8, null], [M1, [4.7, 5, 1]], [136.6, [-2.4, 3, 1]], [138.4, [-7, 3, 1]], [140, null], [141.2, [-4.7, 5, 1]], [143, null], [M2, [4.7, 5, 1]], [149, null]]),
    update(t) {
      const xs = cards.map((c, i) => {
        const come = 1 - outCubic(seg(t, 117 + i * 0.4, 118.6 + i * 0.4)), at = c.lift, up = at ? hold(t, at, at + 2.8, 0.8) : 0;
        const x = lerp(PX[0]!, PX[2]!, keys(t, c.path, at ? 1.2 : 0.9) / 2);
        c.o.position.set(x, 3.4 + up * 1.2 + Math.sin(t * 1.5 + i * 2) * 0.06, come * 15 + up * 3.4);
        c.o.rotation.set(-up * 0.12, Math.sin(t * 0.8 + i) * 0.05, 0);
        c.o.scale.setScalar(1 + up * 0.08);
        return x;
      });
      ends.forEach((e, i) => e.g.position.set(e.x, fall(t, 120.4 + i * 0.4, 14, 1.9), 0));
      const stage = t < M1 ? 0 : t < M2 ? 1 : 2, change = stage === 1 ? M1 : stage === 2 ? M2 : 121.6;
      const show = smooth(seg(t, stage ? change + 2.4 : change, (stage ? change + 2.4 : change) + 0.8));
      // the moved card lets go, its old neighbours take hands, then it is hung in at the front
      const old = stage ? 1 - smooth(seg(t, change, change + 0.5)) : 0;
      const chainOf = (n: number) => [-9.1 + 1.3, ...ORDER[n]!.map((c) => xs[c]!), 9.1 - 1.3];
      const line = chainOf(old > 0 ? stage - 1 : stage), p = old > 0 ? old : show;
      for (let i = 0; i < 4; i++) {
        const a = line[i]! + (i ? 1.85 : 0), b = line[i + 1]! - (i < 3 ? 1.85 : 0);
        join(rods[i * 2]!, [a, 3.4, 0], [b, 3.4, 0], b > a + 0.1 ? p : 0);
        join(rods[i * 2 + 1]!, [b, 2.2, 0], [a, 2.2, 0], b > a + 0.1 ? p : 0);
      }
      pop(same, t, 151.6, 157.4);
      same.position.set(0, 8.2, 0);
    },
  };
}

/* ---------- 5 · beads: both ends are easy ---------- */
const BEADS = [{ s: 'a', c: C.teal, x: -5.4, on: 165.4, off: 168.6 }, { s: 'b', c: C.ochre, x: -1.8, on: 163.8, off: 0 }, { s: 'c', c: C.ochre, x: 1.8, on: 163.8, off: 0 }, { s: 'd', c: C.plum, x: 5.4, on: 166.8, off: 170.4 }];
function beads(k: Kit): Beat {
  const g = new THREE.Group(), string = new THREE.Group(), Y = 4.4;
  const list = BEADS.map((b) => { const o = new THREE.Group(), m = k.ball(1.45, b.c), s = k.text(b.s, 2, b.c === C.ochre ? C.ink : C.cream); s.position.z = 1.52; o.add(m, s); string.add(o); return { ...b, o }; });
  [-9, 9].forEach((x) => { const p = k.box(0.7, 6, 0.7, C.deep, 0.25), h = k.ball(0.65, C.rust); p.position.set(x, 2.8, 0); h.position.set(x, 6, 0); string.add(p, h); });
  const cords = [0.35, -0.35].map((dy, i) => k.tube(new THREE.LineCurve3(new THREE.Vector3(-9, Y + dy, 0), new THREE.Vector3(9, Y + dy, 0)), i ? C.rust : C.teal, 0.13, false, 12));
  cords.forEach((c) => { c.draw(1); string.add(c.mesh); });
  g.add(string);
  const signs = ([['O(1)', 'remove one', C.sage], ['O(1)', 'either end', C.teal], ['O(n)', 'find by place', C.rust]] as const).map(([a, b, c], i) => { const p = k.plaque(a, b, c); g.add(p); return { p, x: (i - 1) * 6.3, at: 172.5 + i * 1.6 }; });
  const small = k.mob(k.geo('bead', () => new THREE.SphereGeometry(0.62, 20, 14)), 14);
  g.add(small.m);
  const K = [C.teal, C.ochre, C.plum, C.sage, C.rust].map((c) => new THREE.Color(c));
  return {
    from: 158, to: 186, g,
    focus: (t) => track(t, [[163.8, [-1.8, Y + 1.4, 1]], [165.2, [-5.4, Y + 1.4, 1]], [166.6, [5.4, Y + 1.4, 1]], [168.2, [-5.4, Y + 1.4, 1]], [170, [5.4, Y + 1.4, 1]], [171.6, null]]),
    update(t) {
      const down = smooth(seg(t, 171.9, 173));
      string.visible = down < 1;
      string.position.y = lerp(-9, 0, smooth(seg(t, 156.8, 158.4))) - down * 11;
      list.forEach((b, i) => {
        const side = Math.sign(b.x), p = outCubic(seg(t, b.on, b.on + 0.9)), q = b.off ? smooth(seg(t, b.off, b.off + 0.9)) : 0;
        b.o.visible = t > b.on && q < 1;
        b.o.position.set(b.x + side * ((1 - p) * 3.4 + q * 3.4), Y + (1 - p) * 5 + q * 6 + Math.sin(t * 2 + i) * 0.06, (1 - p) * 9 + q * 5);
        b.o.rotation.z = -side * q * 1.2;
      });
      signs.forEach((s) => { s.p.visible = t > s.at; s.p.position.set(s.x, fall(t, s.at, 13, 0), 0); s.p.rotation.y = Math.sin(t * 1.3 + s.x) * 0.08; });
      // a line of beads rolls by: a hint of the queue
      for (let i = 0; i < 14; i++) { const u = (t - 176) * 1.7 - i * 1.5; small.put(i, clamp(u, 0, 25) - 12, 0.62, 4.6, u > 0 && u < 25 ? Math.min(1, u * 2, (25 - u) * 2) : 0, undefined, K[i % 5]); }
      small.flush();
    },
  };
}

const now = (n: string, s: string): Watch => [['now', n], ['song', s]];
const line = (s: string): Watch => [['order', s]];
const program: Program[] = [
  {
    from: 0, to: 30, file: 'player.py',
    code: ['songs = ["sun", "rain", "wind",', '         "snow", "dusk"]', 'now = 1', 'print("playing", songs[now])', '', 'now += 1    # next', 'print("playing", songs[now])', 'now -= 1    # back', 'print("playing", songs[now])', '', 'songs.remove("wind")', 'print(len(songs), "songs left")'],
    typing: [{ from: 4.9, to: 8, a: 1, b: 4 }, { from: 10.6, to: 12.2, a: 6, b: 9 }, { from: 20, to: 21.8, a: 11, b: 12 }],
    steps: [
      { at: 8.2, line: 3, watch: now('1', 'rain') },
      { at: 9, line: 4, out: 'playing rain' },
      { at: 12.4, line: 6, watch: now('2', 'wind') },
      { at: 14, line: 7, out: 'playing wind' },
      { at: 16.4, line: 8, watch: now('1', 'rain') },
      { at: 18, line: 9, out: 'playing rain' },
      { at: 22.2, line: 11, watch: [['now', '1'], ['song', 'rain'], ['moved', '2']] },
      { at: 25.4, line: 12, out: '4 songs left' },
    ],
  },
  {
    from: 30, to: 74, file: 'two_ways.py',
    code: ['class Node:', '    def __init__(self, value):', '        self.value = value', '        self.prev = None', '        self.next = None', '', 'def join(a, b):', '    a.next = b', '    b.prev = a', '', 'a, b = Node("A"), Node("B")', 'c, d = Node("C"), Node("D")', 'join(a, b)', 'join(b, c); join(c, d)'],
    typing: [{ from: 30.4, to: 35.6, a: 1, b: 5 }, { from: 38.4, to: 41.4, a: 7, b: 11 }, { from: 43.8, to: 45.4, a: 12, b: 12 }, { from: 47.4, to: 49.4, a: 13, b: 14 }],
    steps: [
      { at: 41.6, line: 11, watch: [['a.next', 'None'], ['b.prev', 'None']] },
      { at: 45.8, line: 12, watch: [['a.next', 'None'], ['b.prev', 'None']] },
      { at: 49.4, line: 13, watch: [['a.next', 'None'], ['b.prev', 'None']] },
      { at: JOINS[0]!, line: 8, watch: [['a.next', 'B'], ['b.prev', 'None']] },
      { at: 51.6, line: 9, watch: [['a.next', 'B'], ['b.prev', 'A']] },
      { at: JOINS[1]!, line: 14, watch: [['b.next', 'C'], ['d.prev', 'C']] },
      { at: 58.8, line: 0, in: 'a.next.next.value', out: "'C'" },
      { at: 63.6, line: 0, in: 'd.prev.prev.value', out: "'B'" },
    ],
  },
  {
    from: 74, to: 118, file: 'remove.py',
    code: ['# A, B, C, D and join as before', 'def remove(node):', '    node.prev.next = node.next', '    node.next.prev = node.prev', '', 'remove(c)', '', 'print(b.next.value)', 'print(d.prev.value)'],
    typing: [{ from: 75, to: 80.4, a: 1, b: 9 }],
    steps: [
      { at: OUT, line: 6, watch: [['node', 'C'], ['b.next', 'C'], ['d.prev', 'C']] },
      { at: CUT1, line: 3, watch: [['node', 'C'], ['b.next', 'D'], ['d.prev', 'C']] },
      { at: CUT2, line: 4, watch: [['node', 'C'], ['b.next', 'D'], ['d.prev', 'B']] },
      { at: 90, line: 8, out: 'D' },
      { at: 91.8, line: 9, out: 'B' },
      { at: BACK1, line: 0, in: 'join(b, c)', watch: [['b.next', 'C'], ['d.prev', 'B']] },
      { at: BACK2, line: 0, in: 'join(c, d)', watch: [['b.next', 'C'], ['d.prev', 'C']] },
      { at: 112, line: 0, in: 'b.next.value', out: "'C'" },
    ],
  },
  {
    from: 118, to: 158, file: 'recent.py',
    code: ['# Node, join, remove as before', 'names = ["chat", "maps", "mail"]', 'chat, maps, mail = map(Node, names)', 'front, end = Node("["), Node("]")', 'join(front, chat); join(chat, maps)', 'join(maps, mail); join(mail, end)', '', 'def to_front(node):', '    remove(node)', '    join(node, front.next)', '    join(front, node)', '', 'to_front(mail)', 'print(front.next.value)'],
    typing: [{ from: 118.2, to: 126, a: 1, b: 6 }, { from: 128, to: 130.2, a: 8, b: 11 }, { from: 132, to: 133, a: 13, b: 14 }],
    steps: [
      { at: 126.2, line: 5, watch: line('chat maps') },
      { at: 127, line: 6, watch: line('chat maps mail') },
      { at: 133.4, line: 13, watch: line('chat maps mail') },
      { at: M1, line: 9, watch: line('chat maps') },
      { at: M1 + 1.8, line: 10, watch: line('mail chat maps') },
      { at: M1 + 3.4, line: 11, watch: line('mail chat maps') },
      { at: 141.2, line: 14, out: 'mail' },
      { at: M2, line: 0, in: 'to_front(maps)', watch: line('maps mail chat') },
    ],
  },
  {
    from: 158, to: 186, file: 'both_ends.py',
    code: ['from collections import deque', '', 'beads = deque(["b", "c"])', 'beads.appendleft("a")', 'beads.append("d")', '', 'print(beads.popleft())', 'print(beads.pop())'],
    typing: [{ from: 158.4, to: 163.4, a: 1, b: 8 }],
    steps: [
      { at: 163.8, line: 3, watch: [['beads', 'b c']] },
      { at: 165.2, line: 4, watch: [['beads', 'a b c']] },
      { at: 166.6, line: 5, watch: [['beads', 'a b c d']] },
      { at: 168.2, line: 7, out: 'a', watch: [['beads', 'b c d']] },
      { at: 170, line: 8, out: 'd', watch: [['beads', 'b c']] },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 29.6, 'Next... and back'],
    [30.4, 73.6, 'Two arrows per node'],
    [74.4, 117.6, 'Letting go is easy'],
    [118.4, 157.6, 'Your recent apps'],
    [158.4, 172.8, 'Both ends are easy'],
    [173.2, 185.4, 'What the arrows buy'],
  ],
  captions: [
    [4.8, 9.8, 'A music player walks along a [o:row of songs].'],
    [10, 13.8, 'Press next: one song [t:forward].'],
    [14, 17.8, 'And back? A good list must go [p:both ways].'],
    [18, 22, 'Now remove a song from the middle.'],
    [22.2, 26, 'In an array, all songs behind it [r:move up].'],
    [26.2, 29.6, 'Can we have both: back, and [s:quick removal]?'],
    [30.4, 34.2, 'Yes! Give each node [o:two pockets].'],
    [34.4, 40.2, '[t:next] is the one after, [r:prev] the one before.'],
    [40.4, 45.4, 'Alone they point nowhere: None and None.'],
    [45.6, 50, 'A small helper joins two of them.'],
    [50.2, 53.2, 'First [t:forward], then [r:back].'],
    [53.4, 58.6, 'This is a [o:doubly linked list].'],
    [58.8, 63.4, 'Two steps forward from A: that is [t:C].'],
    [63.6, 68.2, 'Two steps back from D: that is [r:B].'],
    [68.4, 73.6, 'Every step has a way back.'],
    [74.4, 78.4, 'Think of friends [o:holding hands].'],
    [78.6, 81.8, 'Each one knows both neighbours.'],
    [82, 84, 'C wants to leave.'],
    [84.2, 86.4, 'B reaches past, [t:over to D].'],
    [86.6, 89.8, 'D reaches [r:back to B]. C is free!'],
    [90, 94.6, 'Check: after B comes D, before D comes B.'],
    [94.8, 100.8, 'With one arrow, you must first [r:search] for B.'],
    [101, 105, 'With two, C tells you itself: [s:O(1)].'],
    [105.2, 109.4, 'Coming back in? The same trick,'],
    [109.6, 113.4, 'the other way round: [t:four hands] change.'],
    [113.6, 117.6, 'It never matters how long the line is.'],
    [118.4, 122.8, 'Your phone lists the apps you [o:just used].'],
    [123, 128.4, 'The newest is always in front.'],
    [128.6, 134.6, 'Two [p:bookends] mark front and end.'],
    [134.8, 137.8, 'You open mail: it [r:lets go]...'],
    [138, 142.6, '...and is hooked in [s:at the front].'],
    [142.8, 147, 'The others? Only new neighbours.'],
    [147.2, 151.2, 'Now maps. The same few arrows.'],
    [151.4, 157.6, 'At the far end waits the app [p:unused longest].'],
    [158.4, 163.6, 'Python has a ready-made one, called [t:deque].'],
    [163.8, 167.8, 'You can add a bead on [o:either end],'],
    [168, 172.8, 'and take one off either end. [s:Always quick].'],
    [173.2, 178, 'The price: [p:more memory], more arrows to mind.'],
    [178.2, 181.6, 'And finding by place is still [r:a walk].'],
    [181.8, 185.4, 'In at one end, out at the other: [t:a queue]!'],
  ],
  shots: [
    [0, 0, 0, 4.6, 0, -22, 10, 36, 1.1],
    [6, 0, 0, 4.6, 0, -12, 13, 36, 1.1],
    [18, 0, 0, 4.6, 0, 8, 12, 36, 1.1],
    [29.4, 0, 0, 4.6, 0, 18, 15, 36, 1.1],
    [31.8, 1, 0, 4.1, 0, 22, 13, 30, 1.1],
    [39.6, 1, 0, 4.1, 0, 4, 14, 31, 1.1],
    [42, 1, 0, 4, 0, 0, 14, 36, 1.05],
    [49, 1, 0, 4, 0, -6, 13, 36, 1.05],
    [60, 1, 0, 4, 0, -16, 15, 36, 1.05],
    [73.4, 1, 0, 4, 0, 6, 12, 36, 1.05],
    [75.8, 2, 0, 3.4, 0, 18, 13, 34, 1.05],
    [86, 2, 0, 3.3, 0.6, 0, 16, 34, 1.05],
    [97, 2, 0, 3.6, 0.4, -12, 14, 35, 1.05],
    [108, 2, 0, 3.4, 0.4, 4, 17, 34, 1.05],
    [117.4, 2, 0, 3.4, 0, 16, 13, 34, 1.05],
    [119.8, 3, 0, 3.8, 0, 20, 13, 40, 1],
    [134, 3, 0, 3.8, 0, 2, 15, 39, 1],
    [146, 3, 0, 3.8, 0, -11, 14, 39.5, 1],
    [157.4, 3, 0, 4, 0, 6, 12, 39.5, 1],
    [159.8, 4, 0, 4.2, 0, 16, 12, 36, 1.05],
    [171, 4, 0, 4, 0, -6, 13, 35, 1.05],
    [175, 4, 0, 2.6, 0.6, -10, 15, 35, 1],
    [186, 4, 0, 2.6, 0.6, 10, 17, 35, 1],
  ],
  build: (ctx) => playBeats(ctx, [player, pockets, friends, recent, beads]),
};
