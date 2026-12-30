import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { bounce, C, hold, keys, lerp, outBack, seg, smooth, stepAt } from '../../ease';
import { arc, col, hop, link, pop, type Kit, type V3 } from '../../kit';
import { edge, flip } from '../../pieces';
import type { Program, SegmentScene, Step } from '../../segment';
import { bin, bitTiles } from '../bit-manipulation/tiles';
import { board, climber } from '../dynamic-programming/props';

/** A marble with a bit on it that looks at the viewer. */
function marble(k: Kit, bit: string, r = 0.85) {
  const g = new THREE.Group(), b = k.ball(r, bit === '1' ? C.ochre : C.cream), n = k.text(bit, r * 1.6);
  n.position.z = r + 0.05; g.add(b, n);
  return { g, mat: b.material };
}

/* ---------- 1 · three little machines ---------- */
const GATES = [{ s: 'and', sign: '&', c: C.teal, f: (a: number, b: number) => a & b }, { s: 'or', sign: '|', c: C.sage, f: (a: number, b: number) => a | b }, { s: 'xor', sign: '^', c: C.plum, f: (a: number, b: number) => a ^ b }];
/** When marbles drop into machine i: once under the poster, once with the code, then an extra round of 1 and 1. */
const DROPS: { i: number; at: number; a: number; b: number }[] = [
  { i: 0, at: 1.6, a: 1, b: 1 }, { i: 1, at: 2.2, a: 0, b: 1 },
  { i: 0, at: 8.8, a: 1, b: 0 }, { i: 1, at: 12, a: 1, b: 0 }, { i: 2, at: 15.2, a: 1, b: 0 },
  { i: 0, at: 19.4, a: 1, b: 1 }, { i: 1, at: 20.6, a: 1, b: 1 }, { i: 2, at: 21.8, a: 1, b: 1 },
];
function gates(k: Kit): Beat {
  const g = new THREE.Group(), X = (i: number) => (i - 1) * 6.2;
  const ms = GATES.map((o, i) => {
    const m = new THREE.Group(), b = k.block(4.6, 2.8, 2.6, o.c, o.s, 2, o.c === C.sage ? C.ink : C.cream), tray = k.box(2.6, 0.5, 2.4, C.deep, 0.2);
    b.g.position.y = 5; m.add(b.g); tray.position.set(0, 0.25, 0.8); m.add(tray);
    for (const x of [-1.9, 1.9]) { const l = k.box(0.45, 3.9, 0.45, C.deep, 0.15); l.position.set(x, 1.9, -0.4); m.add(l); }
    for (const x of [-1.15, 1.15]) { const f = k.lathe('funnel', [[0.4, 0], [0.45, 0.35], [1, 1], [1.05, 1.1], [0.9, 1.1], [0.35, 0.4], [0.3, 0]], C.cream); f.position.set(x, 6.35, 0); m.add(f); }
    const spout = k.box(1.3, 0.6, 1.3, C.cream, 0.2); spout.position.set(0, 3.4, 0.3); m.add(spout);
    m.position.x = X(i); g.add(m);
    return { m, b };
  });
  const runs = DROPS.map((d) => { const a = marble(k, String(d.a), 0.8), b = marble(k, String(d.b), 0.8), o = marble(k, String(GATES[d.i]!.f(d.a, d.b)), 0.95); g.add(a.g, b.g, o.g); const next = DROPS.find((q) => q.i === d.i && q.at > d.at)?.at ?? 99; return { ...d, a, b, o, next }; });
  return {
    from: 0, to: 26, g,
    focus: (t) => track(t, [[7, [X(0), 7.6, 0.6]], ...[2, 3, 4].map((n): [number, V3] => [DROPS[n]!.at, [X(n - 2), 5, 1.6]]), [17.2, null]]),
    update(t) {
      ms.forEach((m, i) => {
        const p = smooth(seg(t, 0.2 + i * 0.35, 1.2 + i * 0.35)), busy = runs.reduce((v, r) => v + (r.i === i ? hold(t, r.at + 0.7, r.at + 1.5, 0.2) : 0), 0);
        m.m.position.z = lerp(18, 0, p);
        m.b.g.rotation.z = Math.sin(t * 30) * 0.02 * busy; m.b.g.scale.setScalar(1 + busy * 0.06 + Math.sin(t * 1.6 + i) * 0.008);
      });
      runs.forEach((r) => {
        [r.a, r.b].forEach((q, j) => {
          const a = r.at + j * 0.12, p = seg(t, a, a + 0.75);
          q.g.visible = p > 0 && p < 1;
          q.g.position.set(X(r.i) + (j ? 1.15 : -1.15), lerp(10.4, 6.6, p * p), 0.2); q.g.scale.setScalar(p > 0.8 ? 1 - (p - 0.8) * 3 : 1);
        });
        const u = seg(t, r.at + 1.4, r.at + 2.1), gone = smooth(seg(t, r.next - 0.5, r.next - 0.1));
        r.o.g.visible = u > 0 && gone < 1;
        r.o.g.position.set(X(r.i), lerp(3, 1.45, bounce(u)) + Math.sin(t * 2 + r.i) * 0.03, 0.9); r.o.g.scale.setScalar(Math.max(0.001, Math.min(1, 0.4 + u) * (1 - gone)));
      });
    },
  };
}

/* ---------- 2 · the truth table ---------- */
const PAIRS = [[0, 0], [0, 1], [1, 0], [1, 1]] as const, ROW_AT = PAIRS.map((_, i) => 32.4 + i * 2.2);
const LOOK = [{ c: 2, at: 42 }, { c: 3, at: 49 }, { c: 4, at: 56 }];
function table(k: Kit): Beat {
  const g = new THREE.Group(), P = 2.5, tone = [C.ochre, C.ochre, C.teal, C.sage, C.plum];
  const rows = PAIRS.map((_, i) => { const r = bitTiles(k, 5, { pitch: P, h: 1.6 }); r.g.position.set(0, 6.4 - i * 1.8, 0); g.add(r.g); return r; });
  const heads = ['a', 'b', '&', '|', '^'].map((s, c) => { const b = k.block(2, 1.6, 1.2, c < 2 ? C.deep : tone[c]!, s, 1.6, c === 3 ? C.ink : C.cream); g.add(b.g); return b; });
  // three everyday stand-ins beside the table
  const props = LOOK.map(() => { const o = new THREE.Group(); g.add(o); return o; });
  const keysP = [-1, 1].map((x) => { const o = new THREE.Group(), ring = k.mesh(k.geo('kring', () => new THREE.TorusGeometry(0.5, 0.17, 10, 24)), C.ochre), stem = k.box(0.28, 1.5, 0.28, C.ochre, 0.08), t1 = k.box(0.5, 0.25, 0.25, C.ochre, 0.06); ring.position.y = 1; stem.position.y = -0.1; t1.position.set(0.25, -0.65, 0); o.add(ring, stem, t1); o.position.x = x; o.scale.setScalar(1.6); props[0]!.add(o); return o; });
  const bell = k.lathe('bell', [[1.15, 0], [1.05, 0.25], [0.75, 0.6], [0.6, 1.3], [0.3, 1.7], [0.02, 1.8]], C.ochre), clap = k.ball(0.28, C.deep); props[1]!.add(bell, clap); bell.position.y = -0.6; clap.position.y = -0.75;
  const lamp = k.ball(0.95, '#ffd77a', 0.6), cap = k.box(0.9, 0.7, 0.9, C.deep, 0.15); cap.position.y = 1.2; props[2]!.add(lamp, cap);
  return {
    from: 26, to: 66, g,
    focus: (t) => { const i = stepAt(t, ROW_AT); return i >= 0 && t < 40.8 ? [2.5, 6.4 - i * 1.8, 0.9] : null; },
    update(t) {
      const li = t < 63 ? stepAt(t, LOOK.map((l) => l.at)) : -1, hot = li >= 0 ? LOOK[li]!.c : -1;
      heads.forEach((b, c) => { pop(b.g, t, 26.4 + c * 0.2); b.g.position.set((c - 2) * P, 8.5 + (hot === c ? 0.3 + 0.12 * Math.sin(t * 4) : 0) + Math.sin(t * 1.4 + c) * 0.03, 0.1); });
      rows.forEach((r, i) => {
        const [a, b] = PAIRS[i]!, v = [a, b, a & b, a | b, a ^ b];
        r.render(t, 27.6 + i * 0.25, (c) => {
          const at = ROW_AT[i]! + (c > 1 ? 0.35 + (c - 2) * 0.35 : 0), on = c < 2 || t > at, use = hot === c || (hot > 0 && c < 2);
          const beat = hot === c && v[c] ? 0.25 + 0.08 * Math.sin(t * 4) : 0;
          return { bit: on ? String(v[c]) : '0', on: tone[c], show: on ? outBack(seg(t, c < 2 ? 0 : at, (c < 2 ? 0 : at) + 0.4)) : 0.001, lift: Math.sin(t * 1.4 + c + i) * 0.02 + beat * 0.4, tint: [C.stone, hot >= 0 && !use ? 0.7 : 0] };
        });
      });
      props.forEach((o, i) => { const a = LOOK[i]!.at; pop(o, t, a + 0.5, i < 2 ? LOOK[i + 1]!.at - 0.2 : 63); o.position.set(-8, 4.6 + Math.sin(t * 1.5) * 0.08, 0.6); });
      const kt = smooth(seg(t, 43.4, 44)) - smooth(seg(t, 46.6, 47.2)); keysP.forEach((o, i) => { o.rotation.y = kt * 1.4 * (i ? 1 : -1); o.position.y = 0.12 * Math.sin(t * 3 + i); });
      bell.rotation.z = Math.sin(t * 9) * 0.22 * hold(t, 50, 55, 0.4); clap.position.x = -Math.sin(t * 9) * 0.4 * hold(t, 50, 55, 0.4);
      const lit = Math.floor((t - 57.4) / 1.3) % 2 === 0 && t > 57.4 ? 1 : 0;
      lamp.material.color.copy(col(lit ? '#ffd77a' : C.stone)); lamp.material.emissive.copy(col('#ffd77a')); lamp.material.emissiveIntensity = lit * 0.85;
    },
  };
}

/* ---------- 3 · column by column ---------- */
const WIDE = [{ s: '&', at: 74, v: 8, c: C.teal }, { s: '|', at: 80, v: 14, c: C.sage }, { s: '^', at: 85, v: 6, c: C.plum }, { s: '~', at: 91.6, v: 3, c: C.rust }];
function wide(k: Kit): Beat {
  const g = new THREE.Group(), P = 2.7, OX = 0.6;
  const rows = [8.2, 6, 2.2].map((y) => { const r = bitTiles(k, 4, { pitch: P, h: 1.9 }); r.g.position.set(OX, y, 0); g.add(r.g); return r; });
  const left = [12, 10].map((v, i) => { const b = k.block(2.6, 1.9, 1.2, C.deep, String(v), 1.8, C.cream); b.g.position.set(-7.4, 8.2 - i * 2.2, 0); g.add(b.g); return b; });
  const op = k.box(2.6, 1.9, 1.2, C.teal, 0.25), sign = flip(k, WIDE.map((w) => w.s), 1.9, C.cream); sign.g.position.z = 0.67; op.add(sign.g); g.add(op);
  const res = k.box(3, 1.9, 1.2, C.teal, 0.25), rv = flip(k, WIDE.map((w) => `= ${w.v}`), 1.7, C.cream); rv.g.position.z = 0.67; res.add(rv.g); g.add(res);
  const belt = k.box(4 * P + 0.4, 0.4, 1.8, C.deep, 0.15); belt.position.set(OX, 4.1, 0); g.add(belt);
  const pv = [8, 4, 2, 1].map((v, c) => { const m = k.text(String(v), 1.05, C.plum); m.position.set(OX + rows[0]!.X(c), 0.35, 2); m.rotation.x = -0.5; g.add(m); return m; });
  return {
    from: 66, to: 98, g,
    focus: (t) => { const i = stepAt(t, WIDE.map((w) => w.at)); return i >= 0 ? (t < WIDE[i]!.at + 1.9 ? [OX - 1.5 * P, 2.4, 0.9] : null) : track(t, [[72, [-7.4, 8.2, 0.8]], [73.4, null]]); },
    update(t) {
      const i = stepAt(t, WIDE.map((w) => w.at)), w = WIDE[Math.max(0, i)]!, u = t - w.at, end = (WIDE[i + 1]?.at ?? 200) - 0.35;
      const A = bin(12, 4), B = bin(10, 4), V = bin(w.v, 4), scan = (c: number) => (i >= 0 ? hold(u, 0.2 + c * 0.5, 0.95 + c * 0.5, 0.2) : 0);
      rows[0]!.render(t, 66.6, (c) => ({ bit: A[c]!, lift: -scan(c) * 0.2 + Math.sin(t * 1.5 + c) * 0.02, tint: [w.c, scan(c) * 0.5] }));
      const dim = smooth(seg(t, 90.8, 91.4));
      rows[1]!.render(t, 67.4, (c) => ({ bit: B[c]!, show: Math.max(0.001, 1 - dim), lift: -scan(c) * 0.2 + Math.sin(t * 1.5 + c + 1) * 0.02, tint: [w.c, scan(c) * 0.5] }));
      rows[2]!.render(t, 74, (c) => { const s = i < 0 ? 0 : outBack(seg(u, 0.6 + c * 0.5, 1 + c * 0.5)) * (1 - smooth(seg(t, end, end + 0.3))); return { bit: V[c]!, on: w.c, show: Math.max(0.001, s), lift: (1 - Math.min(1, s)) * 1.6 + Math.sin(t * 1.5 + c + 2) * 0.02 }; });
      left.forEach((b, n) => { pop(b.g, t, 66.6 + n * 0.8, n ? 91.4 : Infinity); });
      pop(op, t, 73.2); op.position.set(-7.4, 3.9, 0.2); op.rotation.y = i > 0 ? Math.PI * 2 * smooth(seg(t, w.at - 0.3, w.at + 0.4)) : 0; op.material.color.copy(col(w.c)); sign.show(w.s);
      const rs = i < 0 ? 0 : outBack(seg(u, 2.7, 3.2)) * (1 - smooth(seg(t, end, end + 0.3)));
      res.visible = rs > 0.01; res.scale.setScalar(Math.max(0.001, rs)); res.position.set(8.2, 2.2, 0.2); res.material.color.copy(col(w.c)); rv.show(`= ${w.v}`);
      belt.scale.x = Math.max(0.001, smooth(seg(t, 73, 73.8))); belt.visible = t > 73;
      pv.forEach((m, c) => { m.visible = t > 68.6 + c * 0.1; });
    },
  };
}

/* ---------- 4 · marbles on a tray ---------- */
const SHIFT = [{ at: 105, by: 1, v: 10 }, { at: 109.6, by: 2, v: 20 }, { at: 115.4, by: -1, v: 2 }];
function shifts(k: Kit): Beat {
  const g = new THREE.Group(), P = 2.35, X = (c: number) => (c - 3.5) * P, tray = k.box(8 * P + 0.5, 1.1, 3, C.deep, 0.3);
  g.add(tray);
  const cups = k.mob(k.geo('cup', () => new THREE.CylinderGeometry(0.98, 1.05, 0.3, 28)), 8), K = new THREE.Color(); g.add(cups.m);
  const pv = Array.from({ length: 8 }, (_, c) => { const m = k.text(String(2 ** (7 - c)), 1.1, C.cream); m.position.set(X(c), 0.62, 1.56); g.add(m); return m; });
  const balls = [5, 7].map((c) => { const m = marble(k, '1', 1); g.add(m.g); return { ...m, c }; });
  const say = board(k, 7.6, 2.1, C.teal, ['n = 5', '5 << 1 = 10', '5 << 2 = 20', '5 >> 1 = 2'], 1.6); g.add(say.g);
  const dbl = k.tag('× 2', 1.6, C.sage), dbl2 = k.tag('× 4', 1.6, C.sage), half = k.tag('halved, rest lost', 1.4, C.rust); g.add(dbl, dbl2, half);
  for (const m of [dbl, dbl2, half]) m.position.set(5.6, 6.2, 0.6);
  return {
    from: 98, to: 126, g,
    focus: (t) => { const i = stepAt(t, SHIFT.map((s) => s.at)); return i >= 0 && t < 118 ? [X(5 - SHIFT[i]!.by), 3, 1] : track(t, [[102, [X(5), 3, 1]], [103.6, null]]); },
    update(t) {
      const i = stepAt(t, SHIFT.map((s) => s.at));
      tray.position.y = lerp(-1.2, 0.55, smooth(seg(t, 97.6, 98.6)));
      const mv = keys(t, [[0, 0], [105, 1], [108.8, 0], [109.6, 2], [114.4, 0], [115.4, -1], [122, 0], [123.4, 1]], 0.8);
      for (let c = 0; c < 8; c++) { const lit = balls.some((b) => Math.abs(b.c - mv - c) < 0.3); cups.put(c, X(c), 1.25, 0, t > 98.6 + c * 0.08 ? 1 : 0, undefined, K.copy(col(C.cream)).lerp(col(C.sage), lit ? 0.8 : 0)); pv[c]!.visible = t > 98.6 + c * 0.08; }
      cups.flush();
      balls.forEach((b) => {
        const c = b.c - mv, off = Math.max(0, c - 7), a = 100.6 + (b.c === 5 ? 0 : 0.4), s = seg(t, a, a + 0.7), fall = off * off;
        b.g.visible = t > a;
        b.g.position.set(X(c) + off * 0.3, lerp(12, 2.4, bounce(s)) + Math.abs(Math.sin(mv * Math.PI)) * 0.5 - fall * 1.45, lerp(0, 0.6, off));
        b.mat.color.copy(col(C.ochre)).lerp(col(C.rust), off);
      });
      say.show(t < 105 ? 'n = 5' : t < 109.6 ? '5 << 1 = 10' : t < 115.4 ? '5 << 2 = 20' : t < 123.4 ? '5 >> 1 = 2' : '5 << 1 = 10');
      say.mat.color.copy(col(C.teal)).lerp(col(C.rust), i === 2 ? hold(t, 115.4, 122.4) : 0);
      say.g.visible = t > 101.6; say.g.position.set(-1.4, lerp(15, 8.6, bounce(seg(t, 101.6, 102.4))) + Math.sin(t * 1.7) * 0.05, -0.6);
      pop(dbl, t, 105.9, 108.9); pop(dbl2, t, 110.5, 114.4); pop(half, t, 116.4, 122);
    },
  };
}

/* ---------- 5 · swap without a spare cup ---------- */
const SWAP = [{ at: 134.4, a: 5, b: 3, to: 'a' }, { at: 139, a: 5, b: 6, to: 'b' }, { at: 143.6, a: 3, b: 6, to: 'a' }];
function swap(k: Kit): Beat {
  const g = new THREE.Group();
  const cup = (x: number, s: string, c: string, vals: string[]) => {
    const o = new THREE.Group(), pot = k.lathe(`pot${s}`, [[1.9, 0], [2.3, 0.4], [2.75, 1.6], [2.8, 2.8], [2.6, 3.2], [2.4, 3.2], [2.4, 2.8], [0.02, 2.7]], c), n = k.text(s, 2, C.cream), v = flip(k, vals, 2.2, C.ink), ball = k.ball(1.5, C.ochre), bits = bitTiles(k, 3, { pitch: 1.9, h: 1.6 });
    n.position.set(0, 1.5, 2.82); v.g.position.set(0, 0, 1.56); ball.add(v.g); bits.g.position.set(0, 8, 0);
    o.add(pot, n, ball, bits.g); o.position.x = x; g.add(o);
    return { o, v, ball, bits };
  };
  const a = cup(-5.4, 'a', C.teal, ['6', '5', '3']), b = cup(5.4, 'b', C.plum, ['3', '6']);
  const right = k.tube(arc([-3, 5.2, 0.6], [3.2, 5.4, 0.6], 2.2), C.teal, 0.17), left = k.tube(arc([3, 5.2, 0.6], [-3.2, 5.4, 0.6], 2.2), C.plum, 0.17);
  g.add(right.mesh, right.tip, left.mesh, left.tip);
  const x = k.block(2, 2, 1.2, C.rust, '^', 2, C.cream); x.g.position.set(0, 4, 0); g.add(x.g);
  const diff = k.tag('the difference', 1.35, C.rust), done = k.tag('swapped!', 1.7, C.sage); diff.position.set(-5.4, 9.9, 0.4); done.position.set(0, 1.6, 2.6); g.add(diff, done);
  return {
    from: 126, to: 154, g,
    focus: (t) => { const i = stepAt(t, SWAP.map((s) => s.at)); return i >= 0 && t < 147.6 ? [SWAP[i]!.to === 'a' ? -5.4 : 5.4, 4.6, 1.6] : track(t, [[130.8, [-5.4, 4.6, 1.6]], [132, [5.4, 4.6, 1.6]], [133.2, null]]); },
    update(t) {
      const i = stepAt(t, SWAP.map((s) => s.at + 0.9)), va = i < 0 ? 6 : SWAP[i]!.a, vb = i < 0 ? 3 : SWAP[i]!.b, now = stepAt(t, SWAP.map((s) => s.at));
      const all: [typeof a, number, string, number][] = [[a, va, 'a', 126.4], [b, vb, 'b', 126.9]];
      for (const [q, v, s, at] of all) {
        pop(q.o, t, at);
        const hit = now >= 0 && SWAP[now]!.to === s ? seg(t, SWAP[now]!.at + 0.8, SWAP[now]!.at + 1.6) : 0, jump = Math.sin(Math.PI * hit);
        q.v.show(String(v)); q.ball.position.set(0, 4.1 + jump * 1.1 + Math.sin(t * 1.8 + (s === 'a' ? 0 : 1)) * 0.05, 0);
        q.ball.rotation.y = jump * 0.6; q.ball.material.color.copy(col(C.ochre)).lerp(col(C.sage), seg(t, 147.6, 148.2));
        const bb = bin(v, 3);
        q.bits.render(t, at + 1.2, (c) => ({ bit: bb[c]!, on: s === 'a' ? C.teal : C.plum, lift: jump * 0.3 + Math.sin(t * 1.5 + c) * 0.02 }));
      }
      pop(x.g, t, 128); x.g.rotation.y = Math.sin(t * 1.3) * 0.25; x.g.scale.multiplyScalar(1 + (now >= 0 ? 0.25 * hold(t, SWAP[now]!.at + 0.2, SWAP[now]!.at + 1.2, 0.3) : 0));
      const arrow = (to: string) => { const n = now >= 0 && SWAP[now]!.to === to ? now : -1; return n < 0 || t > SWAP[n]!.at + 3.4 ? 0 : smooth(seg(t, SWAP[n]!.at, SWAP[n]!.at + 0.8)); };
      right.draw(arrow('b')); left.draw(arrow('a'));
      pop(diff, t, 136, 143); pop(done, t, 148.2, 153.4);
    },
  };
}

/* ---------- 6 · blow out the candles ---------- */
const CAKE = [44, 40, 32, 0], PUFF = [162, 164.8, 167.6];
function candles(k: Kit): Beat {
  const g = new THREE.Group(), X = (c: number) => (c - 3.5) * 2.15;
  const cake = k.box(18.4, 2.2, 5, C.blush, 0.5), icing = k.box(18.7, 0.7, 5.3, C.cream, 0.33); cake.position.y = 1.1; icing.position.y = 2.35; g.add(cake, icing);
  const dots = k.mob(k.geo('dot', () => new THREE.SphereGeometry(0.32, 14, 10)), 16), K = new THREE.Color(); g.add(dots.m);
  const cs = Array.from({ length: 8 }, (_, c) => {
    const o = new THREE.Group(), wax = k.box(0.75, 3, 0.75, [C.teal, C.plum, C.sage, C.rust][c % 4]!, 0.2), fl = k.mesh(k.geo('flame', () => { const s = new THREE.SphereGeometry(0.48, 18, 14); s.scale(0.8, 1.5, 0.8); return s; }), '#ffc64d', true, 0.9), smoke = k.ball(0.3, C.stone), n = flip(k, ['0', '1'], 1.35, C.ink);
    wax.position.y = 1.5; fl.position.y = 3.75; n.g.position.set(0, -1.65, 2.55); o.add(wax, fl, smoke, n.g); o.position.set(X(c), 2.6, 0); g.add(o);
    return { o, fl, smoke, n };
  });
  const num = board(k, 6.4, 2, C.rust, ['count 0', 'count 1', 'count 2', 'count 3'], 1.6); g.add(num.g);
  return {
    from: 154, to: 176, g,
    focus: (t) => { const i = stepAt(t, PUFF); return i >= 0 && t < 169.6 ? [X([5, 4, 2][i]!), 5.6, 0.6] : track(t, [[158.8, [X(2), 1, 2.8]], [160, null], [170.2, [0, 9.6, 0.6]], [172, null]]); },
    update(t) {
      const i = stepAt(t, PUFF), out = [5, 4, 2];
      cake.scale.y = icing.scale.y = Math.max(0.001, smooth(seg(t, 153.4, 154.4)));
      for (let n = 0; n < 16; n++) dots.put(n, (n - 7.5) * 1.18, 2.35 + 0.05 * Math.sin(t * 2 + n), 2.75, t > 154.6 + n * 0.03 ? 1 : 0, undefined, K.copy(col([C.teal, C.ochre, C.plum, C.rust][n % 4]!)));
      dots.flush();
      cs.forEach((q, c) => {
        pop(q.o, t, 154.8 + c * 0.1);
        const on0 = bin(44)[c] === '1', p = out.indexOf(c), off = p >= 0 ? seg(t, PUFF[p]! + 0.5, PUFF[p]! + 0.9) : on0 ? 0 : 1, lit = (on0 ? 1 : 0) * seg(t, 156.2 + c * 0.1, 156.7 + c * 0.1) * (1 - off);
        q.fl.visible = lit > 0.02; q.fl.scale.set(lit * (1 + 0.08 * Math.sin(t * 11 + c)), lit * (1 + 0.14 * Math.sin(t * 9 + c * 2)), lit); q.fl.rotation.z = Math.sin(t * 5 + c) * 0.08;
        const s = p >= 0 ? seg(t, PUFF[p]! + 0.7, PUFF[p]! + 2.4) : 0; q.smoke.visible = s > 0 && s < 1; q.smoke.position.set(Math.sin(s * 7) * 0.35, 3.4 + s * 2.6, 0); q.smoke.scale.setScalar(Math.max(0.001, 0.6 + s * 0.9 - Math.max(0, s - 0.7) * 4.8));
        q.n.show(on0 && t > 156.5 && (p < 0 || off < 0.5) ? '1' : '0');
      });
      num.show(`count ${stepAt(t, PUFF.map((a) => a + 1.2)) + 1}`); num.mat.color.copy(col(C.rust)).lerp(col(C.sage), seg(t, 170.2, 170.8));
      num.g.visible = t > 159.4; num.g.position.set(0, lerp(16, 9.6, bounce(seg(t, 159.4, 160.2))) + Math.sin(t * 1.8) * 0.05, -0.6);
    },
  };
}

/* ---------- 7 · a colour falls apart, and a farewell parade ---------- */
function colour(k: Kit): Beat {
  const g = new THREE.Group(), RGB = [{ h: 'EB', v: 235, c: '#d8483a', at: 184 }, { h: 'A6', v: 166, c: '#6fae5c', at: 186 }, { h: '3A', v: 58, c: '#4a7fc0', at: 188 }];
  const parts = RGB.map((o, i) => {
    const b = k.block(4, 2.1, 1.6, C.ochre, o.h, 2), H = o.v / 48, bar = k.box(2.6, H, 2, o.c, 0.25), n = k.text(String(o.v), 1.35, C.cream), name = k.tag(['red', 'green', 'blue'][i]!, 1.25, o.c);
    n.position.set(0, Math.max(0, H / 2 - 0.85), 1.07); bar.add(n); g.add(b.g, bar, name);
    return { ...o, b, bar, H, name };
  });
  const sun = k.ball(1.7, C.ochre); g.add(sun);
  // the parade: small guests from earlier parts
  const crowd = new THREE.Group(); g.add(crowd);
  const guest = (n: number, make: (o: THREE.Group) => void) => { const o = new THREE.Group(); make(o); crowd.add(o); return { o, n, x: (n - 2.5) * 2.95 + 0.4 }; };
  const V = (x: number, y: number) => new THREE.Vector3(x, y, 0);
  const guests = [
    guest(0, (o) => [5, 2, 9].forEach((v, i) => { const b = k.block(0.95, 0.95, 0.9, C.ochre, String(v), 0.95); b.g.position.set((i - 1) * 0.98, 0.5, 0); o.add(b.g); })),
    guest(1, (o) => [C.rust, C.teal, C.plum].forEach((c, i) => { const b = k.box(2 - i * 0.2, 0.62, 1.4, c, 0.18); b.position.y = 0.32 + i * 0.66; o.add(b); })),
    guest(2, (o) => { o.add(climber(k, C.rust)); }),
    guest(3, (o) => { const ps = [V(0, 2.1), V(-0.8, 0.6), V(0.8, 0.6)]; ps.forEach((p, i) => { const b = k.ball(0.48, i ? C.sage : C.teal); b.position.copy(p); o.add(b); if (i) { const e = edge(k, C.cream, 0.1); link(e, ps[0]!, p, 1); o.add(e); } }); }),
    guest(4, (o) => { const m = k.mob(k.rounded(0.66, 0.66, 0.6, 0.12), 9), K = new THREE.Color(); for (let i = 0; i < 9; i++) m.put(i, ((i % 3) - 1) * 0.72, 0.4 + Math.floor(i / 3) * 0.72, 0, 1, undefined, K.copy(col([C.ochre, C.cream, C.teal][(i * 2 + Math.floor(i / 3)) % 3]!))); m.flush(); o.add(m.m); }),
    guest(5, (o) => { const m = marble(k, '1', 0.75); m.g.position.set(-0.7, 0.75, 0); const z = marble(k, '0', 0.75); z.g.position.set(0.85, 0.75, 0); o.add(m.g, z.g); }),
  ];
  const bye = k.tag('36 ideas, all yours', 1.7, C.sage); g.add(bye);
  return {
    from: 176, to: 208, g,
    focus: (t) => track(t, [[181.6, [0, 8.6, 1]], [183, null], ...parts.map((p, i): [number, V3] => [p.at, [(i - 1) * 5.6, 8.2, 1]]), [189.8, [0, 3, 1.4]], [191.4, null]]),
    update(t) {
      const away = smooth(seg(t, 195.4, 196.6));
      pop(sun, t, 176.6);
      const mix = smooth(seg(t, 190.6, 191.8));
      sun.position.set(0, lerp(3.4, 9.2, smooth(seg(t, 179.4, 180.4))) - away * 1.1 + Math.sin(t * 1.6) * 0.08, -2.6); sun.scale.multiplyScalar(1 + mix * 0.15 + away * 0.2);
      parts.forEach((p, i) => {
        const go = smooth(seg(t, p.at, p.at + 0.8)), x = (i - 1) * lerp(4.05, 5.6, smooth(seg(t, 182.6, 183.6)));
        pop(p.b.g, t, 179.6 + i * 0.2, 195.4);
        p.b.g.position.set(x, 6.7 + Math.sin(t * 1.5 + i) * 0.04, 0.4);
        p.b.mat.color.copy(col(C.ochre)).lerp(col(p.c), go);
        const s = go * (1 - away); p.bar.visible = s > 0.01; p.bar.scale.set(1, Math.max(0.001, s), 1); p.bar.position.set(x, (p.H * s) / 2, 1.6);
        pop(p.name, t, p.at + 0.5, 195.2); p.name.position.set(x + 2.3, 4.6, 1.8);
      });
      guests.forEach((q) => {
        const a = 196.4 + q.n * 0.35, s = smooth(seg(t, a, a + 1)), hopY = Math.abs(Math.sin((t - a) * 3.1)) * 0.9;
        q.o.visible = t > a; hop(q.o, [q.x + 12, 0, 2], [q.x, 0, 2], s, 1.5); q.o.position.y += s >= 1 ? hopY : 0; q.o.rotation.y = Math.sin(t * 1.5 + q.n) * 0.2; q.o.scale.setScalar(1.1);
      });
      pop(bye, t, 200); bye.position.set(0, 4.9, 1);
    },
  };
}

const b4 = (n: number) => bin(n, 4), b3 = (n: number) => bin(n, 3);
const program: Program[] = [
  {
    from: 0, to: 26, file: 'gates.py',
    code: ['a, b = 1, 0', '', 'print(a & b, "and")', 'print(a | b, "or")', 'print(a ^ b, "xor")'],
    typing: [{ from: 4.9, to: 6.8, a: 1, b: 5 }],
    steps: [
      { at: 7, line: 1, watch: [['a', '1'], ['b', '0']] },
      { at: 8.8, line: 3, watch: [['a', '1'], ['b', '0']] }, { at: 10.2, line: 3, out: '0 and', watch: [['a', '1'], ['b', '0'], ['a & b', '0']] },
      { at: 12, line: 4, watch: [['a', '1'], ['b', '0']] }, { at: 13.4, line: 4, out: '1 or', watch: [['a', '1'], ['b', '0'], ['a | b', '1']] },
      { at: 15.2, line: 5, watch: [['a', '1'], ['b', '0']] }, { at: 16.6, line: 5, out: '1 xor', watch: [['a', '1'], ['b', '0'], ['a ^ b', '1']] },
      { at: 20.6, line: 0, in: '1 & 1', out: '1', watch: [['1 & 1', '1']] }, { at: 21.8, line: 0, in: '1 | 1', out: '1', watch: [['1 | 1', '1']] }, { at: 23, line: 0, in: '1 ^ 1', out: '0', watch: [['1 ^ 1', '0']] },
    ],
  },
  {
    from: 26, to: 66, file: 'truth.py',
    code: ['pairs = [(0, 0), (0, 1),', '         (1, 0), (1, 1)]', '', 'print("a b & | ^")', 'for a, b in pairs:', '    print(a, b, a & b, a | b, a ^ b)'],
    typing: [{ from: 27, to: 30.6, a: 1, b: 6 }],
    steps: [
      { at: 31, line: 4, out: 'a b & | ^', watch: [['pairs', '4']] },
      ...PAIRS.map(([a, b], i): Step => ({ at: ROW_AT[i]!, line: 6, out: [a, b, a & b, a | b, a ^ b].join(' '), watch: [['a', String(a)], ['b', String(b)]] })),
    ],
  },
  {
    from: 66, to: 98, file: 'columns.py',
    code: ['a, b = 12, 10', 'print(f"{a:04b} {b:04b}")', '', 'print(a & b)', 'print(a | b)', 'print(a ^ b)', '', '# ~ turns every bit around', '# & 15 keeps our four places', 'print(~a & 15)'],
    typing: [{ from: 68.6, to: 71.8, a: 1, b: 6 }, { from: 89.4, to: 91.2, a: 8, b: 10 }],
    steps: [
      { at: 72, line: 2, out: '1100 1010', watch: [['a', '1100'], ['b', '1010']] },
      { at: 74, line: 4, watch: [['a', '1100'], ['b', '1010']] }, { at: 76.6, line: 4, out: '8', watch: [['a', '1100'], ['b', '1010'], ['a & b', b4(8)]] },
      { at: 80, line: 5, watch: [['a', '1100'], ['b', '1010']] }, { at: 82.6, line: 5, out: '14', watch: [['a', '1100'], ['b', '1010'], ['a | b', b4(14)]] },
      { at: 85, line: 6, watch: [['a', '1100'], ['b', '1010']] }, { at: 87.6, line: 6, out: '6', watch: [['a', '1100'], ['b', '1010'], ['a ^ b', b4(6)]] },
      { at: 91.6, line: 10, watch: [['a', '1100']] }, { at: 94.2, line: 10, out: '3', watch: [['a', '1100'], ['~a & 15', b4(3)]] },
    ],
  },
  {
    from: 98, to: 126, file: 'shift.py',
    code: ['n = 5', 'print(n << 1)', 'print(n << 2)', 'print(n >> 1)', '', '# the same with sums', 'print(n * 2, n * 4, n // 2)'],
    typing: [{ from: 98.6, to: 101.4, a: 1, b: 4 }, { from: 119.4, to: 121, a: 6, b: 7 }],
    steps: [
      { at: 102, line: 1, watch: [['n', '5'], ['bits', '00000101']] },
      ...SHIFT.map((s, i): Step => ({ at: s.at, line: i + 2, out: String(s.v), watch: [['n', '5'], ['result', String(s.v)], ['bits', bin(s.v)]] })),
      { at: 121.4, line: 7, out: '10 20 2', watch: [['n', '5']] },
    ],
  },
  {
    from: 126, to: 154, file: 'swap.py',
    code: ['a, b = 6, 3', '', 'a ^= b', 'b ^= a', 'a ^= b', '', 'print(a, b)'],
    typing: [{ from: 128, to: 130.4, a: 1, b: 7 }],
    steps: [
      { at: 130.8, line: 1, watch: [['a', b3(6)], ['b', b3(3)]] },
      ...SWAP.map((s, i): Step => ({ at: s.at, line: i + 3, watch: [['a', b3(s.a)], ['b', b3(s.b)]] })),
      { at: 147.6, line: 7, out: '3 6', watch: [['a', '3'], ['b', '6']] },
    ],
  },
  {
    from: 154, to: 176, file: 'count.py',
    code: ['n = 0b00101100', 'count = 0', '', 'while n:', '    n &= n - 1', '    count += 1', '', 'print(count, "were on")'],
    typing: [{ from: 155.4, to: 158.4, a: 1, b: 8 }],
    steps: [
      { at: 158.8, line: 1, watch: [['n', bin(44)]] }, { at: 160, line: 2, watch: [['n', bin(44)], ['count', '0']] },
      ...PUFF.flatMap((a, i): Step[] => [{ at: a, line: 5, watch: [['n', bin(CAKE[i + 1]!)], ['count', String(i)]] }, { at: a + 1.2, line: 6, watch: [['n', bin(CAKE[i + 1]!)], ['count', String(i + 1)]] }]),
      { at: 170.2, line: 8, out: '3 were on', watch: [['count', '3']] },
    ],
  },
  {
    from: 176, to: 208, file: 'colour.py',
    code: ['colour = 0xEBA63A', '', 'red = colour >> 16', 'green = colour >> 8 & 255', 'blue = colour & 255', '', 'print(red, green, blue)', '', 'print("Well done!")'],
    typing: [{ from: 178, to: 181.4, a: 1, b: 7 }, { from: 196.4, to: 197.6, a: 9, b: 9 }],
    steps: [
      { at: 181.6, line: 1, watch: [['colour', 'EBA63A']] }, { at: 184, line: 3, watch: [['red', '235']] }, { at: 186, line: 4, watch: [['red', '235'], ['green', '166']] },
      { at: 188, line: 5, watch: [['red', '235'], ['green', '166'], ['blue', '58']] }, { at: 189.8, line: 7, out: '235 166 58', watch: [['red', '235'], ['green', '166'], ['blue', '58']] },
      { at: 199.8, line: 9, out: 'Well done!', watch: [['parts', '36 of 36']] },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 25.6, 'Two bits in, one bit out'],
    [26.4, 65.6, 'And, or, xor'],
    [66.4, 97.6, 'Column by column'],
    [98.4, 125.6, 'Slide to double or halve'],
    [126.4, 153.6, 'Swap without a spare'],
    [154.4, 175.6, 'How many lights are on?'],
    [176.4, 195.4, 'Take a colour apart'],
    [196, 207.4, 'You made it!'],
  ],
  captions: [
    [4.8, 8.6, 'Every chip is full of tiny machines like these.'],
    [8.8, 11.8, 'Drop in 1 and 0. [t:AND] answers 0.'],
    [12, 15, '[s:OR] gets the same marbles and answers 1.'],
    [15.2, 19, '[p:XOR] says 1 too, because they are different.'],
    [19.2, 23, 'Now drop in 1 and 1. XOR changes its mind!'],
    [23.2, 25.6, 'What rule does each one follow?'],
    [26.4, 31, 'Two bits can meet in only [o:four ways].'],
    [31.2, 36, 'So one small table shows everything.'],
    [36.2, 41.6, 'Read each row: a and b, then the three answers.'],
    [42, 48.8, '[t:AND]: a safe with two keys. You need both.'],
    [49, 55.8, '[s:OR]: two doorbells, one chime. Any will do.'],
    [56, 62.8, '[p:XOR]: a light with two switches. Each flips it.'],
    [63, 65.6, 'Three rules. That is all of it.'],
    [66.4, 71.8, 'Bigger numbers? Go [o:column by column].'],
    [72, 73.8, '12 and 10, in bits.'],
    [74, 79.6, '[t:AND] keeps a 1 where both have one: 8.'],
    [79.8, 84.6, '[s:OR] collects every 1 it can find: 14.'],
    [84.8, 89.2, '[p:XOR] keeps the differences: 6.'],
    [89.4, 97.6, '[r:NOT] needs one number. It turns each bit around.'],
    [98.4, 104.6, 'Here is 5: a marble on 4, a marble on 1.'],
    [104.8, 109.2, 'Slide all to the left: 5 becomes [s:10].'],
    [109.4, 114.8, 'Two places: 20. Each step [s:doubles] the number.'],
    [115, 119.2, 'To the right, it halves. One marble [r:falls off]!'],
    [119.4, 125.6, 'Chips slide bits in one tiny step.'],
    [126.4, 130.6, 'Can two cups swap without a third one?'],
    [130.8, 134.2, 'Cup a holds 6 and cup b holds 3.'],
    [134.4, 138.8, 'First, a keeps only the [r:difference]: 5.'],
    [139, 143.4, 'b flips by that difference, and becomes [p:6].'],
    [143.6, 147.4, 'Then a does the same, and becomes [t:3].'],
    [147.6, 153.6, 'Flip twice and you are back. Secret codes use it!'],
    [154.4, 158.6, 'How many candles are burning on this number?'],
    [158.8, 161.8, 'n & (n - 1) puts out the [r:rightmost] one.'],
    [162, 167.4, 'One round, one candle. No need to check the 0s.'],
    [167.6, 171.4, 'Three rounds, so [s:three] were on.'],
    [171.6, 175.6, 'Photo apps count bits to spot look-alikes.'],
    [176.4, 181.4, 'This warm [o:orange] is one single number.'],
    [181.6, 185.8, 'Slide 16 places to the right: here is [r:red].'],
    [186, 189.6, 'Slide by 8, keep one byte: green. Then blue.'],
    [189.8, 195.4, 'Every dot on your screen is mixed like this.'],
    [196, 201, 'From one box of memory to all of this.'],
    [201.2, 207.4, 'Now you know what is [t:inside]. Go and build!'],
  ],
  shots: [
    [0, 0, -1, 4.8, 0, 18, 12, 39, 1.15],
    [5, 0, 0, 4.9, 0, 8, 12, 38, 1.15],
    [16, 0, 0, 4.9, 0, -8, 13, 38, 1.15],
    [25, 0, 0, 4.9, 0, -15, 12, 38, 1.15],
    [28, 1, -0.6, 4.8, 0, 14, 11, 38, 1.15],
    [42, 1, -1, 4.8, 0, -4, 12, 38, 1.15],
    [54, 1, -1, 4.8, 0, 8, 12, 38, 1.15],
    [65, 1, -1, 4.8, 0, -8, 11, 38, 1.15],
    [68, 2, 0.4, 4.9, 0, 14, 11, 39, 1.12],
    [80, 2, 0.4, 4.9, 0, -5, 12, 39, 1.12],
    [97, 2, 0.4, 4.9, 0, 9, 12, 39, 1.12],
    [100, 3, 0, 4.4, 0, 16, 16, 39, 1.12],
    [112, 3, 0.8, 4.4, 0, -6, 15, 39, 1.12],
    [125, 3, 0.8, 4.4, 0, 8, 17, 39, 1.12],
    [128, 4, 0, 4.9, 0, 14, 12, 38, 1.15],
    [140, 4, 0, 4.9, 0, -7, 13, 38, 1.15],
    [153, 4, 0, 4.9, 0, 8, 12, 38, 1.15],
    [156, 5, 0, 4.8, 0, 14, 12, 40, 1.12],
    [168, 5, 0, 4.8, 0, -7, 14, 40, 1.12],
    [175, 5, 0, 4.8, 0, -14, 12, 40, 1.12],
    [178, 6, 0, 4.9, 0, 14, 11, 38, 1.15],
    [190, 6, 0, 4.9, 0, -6, 12, 38, 1.15],
    [198, 6, 0, 4.4, 0, 4, 12, 37, 1.15],
    [208, 6, 0, 4.6, 0, 16, 13, 39, 1.15],
  ],
  build: (ctx) => playBeats(ctx, [gates, table, wide, shifts, swap, candles, colour]),
};
