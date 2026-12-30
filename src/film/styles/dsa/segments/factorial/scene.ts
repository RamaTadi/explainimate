import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { C, hold, keys, lerp, outBack, outCubic, seg, smooth, stepAt } from '../../ease';
import { col, pop, type Kit, type V3 } from '../../kit';
import { flip } from '../../pieces';
import type { Program, SegmentScene, Step, Watch } from '../../segment';
import { board, fall, tint } from '../dynamic-array/props';
import { walker } from '../singly-linked-list/chain';

const K = new THREE.Color();

/* ---------- 1 · how many orders does a playlist have? ---------- */
const TUNES = [['sun', C.ochre, C.ink], ['rain', C.teal, C.cream], ['wind', C.rust, C.cream]] as const;
const ORDERS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const LIST = ORDERS.map((_, i) => 9 + i * 0.9);
function orders(k: Kit): Beat {
  const g = new THREE.Group();
  const big = TUNES.map(([s, c, ink]) => { const b = k.block(4.2, 2.2, 1.6, c, s, 1.8, ink); g.add(b.g); return b; });
  const mob = k.mob(k.rounded(2.7, 0.98, 0.9, 0.2), 18);
  g.add(mob.m);
  const labels = ORDERS.map((o, r) => o.map((w, c) => { const m = k.text(TUNES[w]![0], 0.95, TUNES[w]![2]); g.add(m); return { m, r, c, w }; })).flat();
  const count = board(k, ['0 orders', ...ORDERS.map((_, i) => `${i + 1} order${i ? 's' : ''}`), '3628800'], C.plum, 6, 2.1);
  const ten = k.tag('with 10 songs', 1.4, C.rust);
  g.add(count.g, ten);
  const cell = (r: number, c: number): V3 => [-5.6 + c * 2.86, 7.3 - r * 1.16, 0];
  /** Where song s stands while the three big blocks keep swapping. */
  const swaps = [1.4, 2.9, 4.4, 5.9];
  return {
    from: 0, to: 28, g,
    focus: (t) => { const i = stepAt(t, LIST); return i >= 0 && t < 14.6 ? cell(i, 0) : track(t, [[19, [5.6, 5.4, 0.6]], [21, null]]); },
    update(t) {
      const n = stepAt(t, swaps), away = smooth(seg(t, 7.4, 8.6));
      const order = (j: number) => ORDERS[(j + 6) % 6]!;
      big.forEach((b, s) => {
        const from = order(n).indexOf(s), to = order(n + 1).indexOf(s), p = n < 0 ? 0 : smooth(seg(t, swaps[n]!, swaps[n]! + 0.9));
        const x = lerp(n < 0 ? order(0).indexOf(s) : from, n < 0 ? order(0).indexOf(s) : to, p), a = 0.2 + s * 0.25;
        const come = 1 - outCubic(seg(t, a, a + 0.8)), arcY = from === to || n < 0 ? 0 : Math.sin(Math.PI * p);
        b.g.visible = t > a && away < 1;
        b.g.position.set((x - 1) * 4.7 + 0.6, 4 + arcY * (to > from ? 1.7 : -1.3) + Math.sin(t * 1.6 + s) * 0.08, come * 14 + arcY * (to > from ? 0 : 1.4) - away * 8);
        b.g.scale.setScalar(Math.max(0.001, 1 - away));
      });
      ORDERS.forEach((o, r) => o.forEach((w, c) => {
        const a = LIST[r]! + c * 0.12, p = cell(r, c), z = (1 - outCubic(seg(t, a, a + 0.6))) * 10, wave = Math.sin(t * 1.8 - r * 0.6 + c * 0.4) * 0.1;
        mob.put(r * 3 + c, p[0], p[1], z + wave, t > a ? 1 : 0, undefined, K.copy(col(TUNES[w]![1])));
        const l = labels[r * 3 + c]!;
        l.m.visible = t > a;
        l.m.position.set(p[0], p[1], z + wave + 0.52);
      }));
      mob.flush();
      const i = stepAt(t, LIST);
      count.show(t >= 19 ? '3628800' : i < 0 ? '0 orders' : `${i + 1} order${i ? 's' : ''}`);
      count.g.visible = t > 8.4;
      const j = hold(t, 19, 20.4, 0.4);
      count.g.position.set(5.8, fall(t, 8.4, 15, 5.4), 0);
      count.g.scale.setScalar(1 + j * 0.2);
      pop(ten, t, 19.4, 27.4);
      ten.position.set(5.8, 3.3, 1);
    },
  };
}

/* ---------- 2 · a doll in a doll ---------- */
const DOLLS = [{ s: '5!', c: C.rust, x: -6.6, k: 1.08 }, { s: '4!', c: C.teal, x: -1.6, k: 0.86 }, { s: '3!', c: C.ochre, x: 2.4, k: 0.68 }, { s: '2!', c: C.plum, x: 5.6, k: 0.54 }, { s: '1!', c: C.sage, x: 8.2, k: 0.42 }];
const OPEN = [39.6, 43.4, 46, 48.6];
function dolls(k: Kit): Beat {
  const g = new THREE.Group();
  const set = DOLLS.map((d) => {
    const o = new THREE.Group(), top = new THREE.Group();
    const low = k.lathe('dlow', [[0.01, 0], [1.5, 0], [1.95, 0.8], [2.08, 2], [2, 2.9], [0.01, 2.9]], d.c);
    const cap = k.lathe('dcap', [[0.01, 0], [2, 0], [1.75, 1.1], [1.25, 1.7], [1.32, 2.4], [0.95, 3.1], [0.01, 3.45]], d.c);
    const face = k.mesh(k.geo('dface', () => new THREE.SphereGeometry(0.85, 24, 18).scale(1, 1, 0.4)), C.blush, false);
    face.position.set(0, 2.3, 1.02);
    const eyes = [-0.28, 0.28].map((x) => { const e = k.mesh(k.geo('deye', () => new THREE.SphereGeometry(0.1, 10, 8)), C.ink, false); e.position.set(x, 2.38, 1.36); return e; });
    const n = k.text(d.s, 2.1, d.c === C.ochre || d.c === C.sage ? C.ink : C.cream);
    n.position.set(0, 1.5, 2.12);
    top.add(cap, face, ...eyes);
    o.add(low, top, n);
    g.add(o);
    return { ...d, o, top };
  });
  const whole = k.tag('5×4×3×2×1 = 120', 1.5, C.rust), part = k.tag('4×3×2×1 = 24', 1.5, C.teal), both = k.tag('5! = 5 × 4!', 1.7, C.plum), stop = k.tag('stop here', 1.5, C.sage);
  g.add(whole, part, both, stop);
  return {
    from: 28, to: 62, g,
    focus: (t) => track(t, [[30, [-0.6, 3, 2]], [31.8, null], [33.6, [2.8, 6.6, 0]], [35.4, null], [36.8, [-0.6, 3, 2]], [38.6, null]]),
    update(t) {
      set.forEach((d, i) => {
        const born = i ? OPEN[i - 1]! + 0.5 : 26.8, p = i ? smooth(seg(t, born, born + 1.1)) : outBack(seg(t, born, born + 1));
        const host = set[i - 1];
        const x = i ? lerp(host!.x, d.x, p) : lerp(d.x + 6, d.x, smooth(seg(t, 38.4, 39.4)));
        d.o.visible = t > born;
        d.o.position.set(x, (i ? 1.1 * host!.k * (1 - p) + Math.sin(Math.PI * p) * 3.4 : 0) + Math.abs(Math.sin(Math.PI * seg(t, born + 1.1, born + 1.4))) * 0.4 * (i ? 1 : 0), i ? Math.sin(Math.PI * p) * 1.6 : 0);
        d.o.scale.setScalar(Math.max(0.001, i ? d.k : d.k * p));
        d.o.rotation.set(0, Math.sin(t * 1.1 + i) * 0.1, i === 4 ? Math.sin(t * 16) * 0.1 * hold(t, 51.4, 53, 0.3) : Math.sin(t * 1.4 + i * 2) * 0.02);
        const open = i < 4 ? hold(t, OPEN[i]!, OPEN[i]! + 2, 0.45) : 0.08 * hold(t, 51.4, 53, 0.3);
        d.top.position.set(-open * 0.5, 2.9 + open * 2.6, -open * 2.2);
        d.top.rotation.z = open * 0.3;
      });
      pop(whole, t, 30.2, 35.6); whole.position.set(-0.4, 8.6, 0);
      pop(part, t, 33.8, 36.6); part.position.set(5.6, 6.6, 0);
      pop(both, t, 37, 40.6); both.position.set(3.6, 7, 0);
      pop(stop, t, 53, 61.4); stop.position.set(7.6, 4.5 + Math.sin(t * 2.4) * 0.12, 0);
    },
  };
}

/* ---------- 3 · down the stairs with questions, up again with answers ---------- */
const CALL = [72, 75.2, 78.2, 81, 83.8], BASE = 86.6, RET = [90, 93.2, 96.4, 99.6];
const ANS = [120, 24, 6, 2, 1];
const SX = (i: number) => -7.2 + i * 3.6, SY = (i: number) => 6.2 - i * 1.15;
function stairs(k: Kit): Beat {
  const g = new THREE.Group();
  const steps = [5, 4, 3, 2, 1].map((n, i) => {
    const h = SY(i), b = k.box(3.45, h, 3.4, C.ochre, 0.28);
    const f = flip(k, n > 1 ? [`n = ${n}`, `${n} × ?`, `${n} × ${ANS[i + 1]}`, `= ${ANS[i]}`] : ['n = 1', '= 1'], 1.55, C.ink, 3);
    b.position.y = h / 2;
    f.g.position.set(0, h - 0.95, 1.78);
    const o = new THREE.Group();
    o.add(b, f.g);
    o.position.x = SX(i);
    g.add(o);
    return { o, b, f, n, h };
  });
  const guy = walker(k, C.plum), bag = k.block(2, 1.3, 1, C.teal);
  const val = flip(k, ANS.map(String), 1.15, C.cream, 1.7);
  val.g.position.z = 0.56;
  bag.g.add(val.g);
  const base = k.tag('base case', 1.45, C.sage), five = k.tag('4 calls waiting', 1.45, C.rust), done = k.plaque('5! = 120', 'answer found', C.sage);
  g.add(guy, bag.g, base, five, done);
  const rules = [k.tag('1. get smaller', 1.5, C.teal), k.tag('2. know when to stop', 1.5, C.rust)];
  const shrink = [1.5, 1.2, 0.94, 0.72, 0.52].map((r, i) => { const b = k.mesh(k.geo('shrink', () => new THREE.SphereGeometry(1, 32, 22)), [C.rust, C.teal, C.ochre, C.plum, C.sage][i]!); g.add(b); return { b, r, x: [-6.6, -2.6, 0.8, 3.6, 6][i]! }; });
  g.add(...rules);
  const top = (i: number): V3 => [SX(i), SY(i) + 0.85, 0.2];
  return {
    from: 62, to: 118, g,
    focus: (t) => {
      const c = stepAt(t, CALL), r = stepAt(t, RET);
      if (r >= 0 && t < RET[3]! + 1.6) return [SX(3 - r), SY(3 - r) - 0.6, 1.8];
      if (t >= BASE && t < RET[0]!) return [SX(4), SY(4) - 0.6, 1.8];
      if (c >= 0 && t < BASE) return [SX(c), SY(c) - 0.6, 1.8];
      return track(t, [[103, [SX(0), SY(0) - 0.6, 1.8]], [105, null]]);
    },
    update(t) {
      // while the code is typed: the same thing five times, always a bit smaller, and then a stop
      const clear = smooth(seg(t, 70, 70.9));
      shrink.forEach((s, i) => {
        const a = 61.6 + i * 0.9, p = seg(t, a, a + 0.8), stop = i === 4 ? hold(t, 68.6, 70, 0.3) : 0;
        s.b.visible = t > a && clear < 1;
        s.b.position.set(s.x, s.r + (1 - smooth(p)) * 1.5 + Math.sin(Math.PI * p) * 2.4 + Math.abs(Math.sin(t * 3 - i * 0.7)) * 0.35 * s.r - clear * 6, (1 - smooth(p)) * 9);
        s.b.scale.setScalar(Math.max(0.001, s.r * (1 + stop * 0.35)));
      });
      pop(rules[0]!, t, 65.4, 70); rules[0]!.position.set(-2.2, 6.4, 0);
      pop(rules[1]!, t, 68, 70.2); rules[1]!.position.set(3.4, 4.2, 0);
      steps.forEach((s, i) => {
        const a = i ? CALL[i]! - 0.7 : 70.6, up = outBack(seg(t, a, a + 0.8));
        s.o.visible = t > a;
        s.o.position.y = lerp(-8, 0, up);
        const r = i < 4 ? RET[3 - i]! : BASE, back = t >= r + 0.7;
        s.f.show(s.n === 1 ? (back ? '= 1' : 'n = 1') : back ? (t > r + 1.6 ? `= ${ANS[i]}` : `${s.n} × ${ANS[i + 1]}`) : t > CALL[i]! + 1.5 ? `${s.n} × ?` : `n = ${s.n}`);
        tint(s.b.material, i % 2 ? '#f0bd66' : C.ochre, back ? C.sage : C.stone, back ? 0.85 * smooth(seg(t, r + 0.7, r + 1.2)) : i < 4 ? 0.55 * smooth(seg(t, CALL[i]! + 1.5, CALL[i]! + 2)) : 0);
      });
      const path: [number, number][] = [...CALL.map((a, i): [number, number] => [a - 0.35, i]), ...RET.map((a, i): [number, number] => [a, 3 - i])];
      const j = stepAt(t, path.map((q) => q[0])), b = top(path[Math.max(0, j)]![1]), a = j > 0 ? top(path[j - 1]![1]) : [b[0] - 3, b[1] + 4, 4] as V3;
      const p = j < 0 ? 0 : smooth(seg(t, path[j]![0], path[j]![0] + 0.8));
      guy.visible = t > CALL[0]! - 0.35;
      guy.position.set(lerp(a[0], b[0], p), lerp(a[1], b[1], p) + 6 * p * (1 - p) + Math.abs(Math.sin(t * 3)) * 0.1, lerp(a[2], b[2], p));
      guy.rotation.y = t > RET[0]! ? -0.45 : 0.35;
      bag.g.visible = t > BASE + 0.8;
      const c = stepAt(t, RET);
      val.show(String(c < 0 ? 1 : t > RET[c]! + 1.5 ? ANS[3 - c] : ANS[4 - c]));
      bag.g.position.set(guy.position.x, guy.position.y + 1.75 + Math.sin(t * 2.2) * 0.06, guy.position.z);
      bag.g.scale.setScalar(Math.max(0.001, outBack(seg(t, BASE + 0.8, BASE + 1.4))));
      pop(base, t, 85, 89.6); base.position.set(SX(4) - 0.2, 6, 0);
      pop(five, t, 86.8, 89.8); five.position.set(SX(1) + 0.6, 8.6, 0);
      done.visible = t > 106;
      done.position.set(5.4, fall(t, 106, 14, 4.6), -3.4);
    },
  };
}

/* ---------- 4 · no way out: the endless staircase ---------- */
const NS = 46, FLEE = 126.6, CRASH = 134.8;
function spiral(k: Kit): Beat {
  const g = new THREE.Group();
  const pole = k.box(1.1, 10.4, 1.1, C.deep, 0.4), treads = k.mob(k.rounded(2.5, 0.34, 1.5, 0.12), NS);
  g.add(pole, treads.m);
  const guy = walker(k, C.plum);
  const at = (i: number): V3 => { const a = 2.6 - i * 0.42; return [Math.cos(a) * 3.6, 10 - i * 0.215, Math.sin(a) * 3.6]; };
  const depth = [5, 4, 3, 2, 1, 0, -1, -2, -3, -10, -30, -70, -140, -250, -400, -600, -800, -950];
  const sign = board(k, depth.map((d) => `n = ${d}`), C.teal, 6, 2.1);
  const stop = k.plaque('too deep!', 'RecursionError', C.rust), missed = k.tag('1 went by...', 1.45, C.rust);
  g.add(guy, sign.g, stop, missed);
  return {
    from: 118, to: 150, g,
    focus: (t) => track(t, [[FLEE, [-3.4, 10, 1.4]], [128.2, null], [CRASH, [6.6, 3, 1]], [136.6, null], [137.6, [6.6, 3, 1]], [139.4, null]]),
    update(t) {
      const fallen = smooth(seg(t, CRASH, CRASH + 1.2));
      pole.position.y = lerp(-6, 5.2, smooth(seg(t, 117, 118.4)));
      const u = seg(t, FLEE, CRASH), s = u * u * 0.55 + u * 0.45, idx = s * (NS - 1);
      for (let i = 0; i < NS; i++) {
        const a = 117.6 + i * 0.08, p = at(i), show = outBack(seg(t, a, a + 0.5)), hot = t > FLEE && i <= idx ? 1 : 0;
        const drop = smooth(seg(t, CRASH + 0.2 + (i % 7) * 0.12, CRASH + 1.3 + (i % 7) * 0.12));
        treads.put(i, p[0] * (1 + drop * 0.35), lerp(p[1], 0.3 + (i % 3) * 0.3, drop) + Math.sin(t * 2 + i * 0.4) * 0.03 * (1 - drop), p[2] * (1 + drop * 0.35), show, undefined, K.copy(col(i % 2 ? C.cream : '#f0d6a4')).lerp(col(C.rust), hot * (0.25 + 0.6 * (i / NS))));
      }
      treads.flush();
      const i0 = Math.floor(idx), f = idx - i0, p0 = at(i0), p1 = at(Math.min(NS - 1, i0 + 1));
      guy.visible = t > 122;
      const drop = 1 - smooth(seg(t, 122, 122.8));
      guy.position.set(lerp(p0[0], p1[0], f), lerp(p0[1], p1[1], f) + 1 + Math.abs(Math.sin(idx * Math.PI)) * 0.5 + drop * 4, lerp(p0[2], p1[2], f));
      guy.position.y = lerp(guy.position.y, 1.2, fallen);
      guy.position.z += fallen * 2.6;
      guy.rotation.z = fallen * 1.4 + Math.sin(t * 20) * 0.1 * hold(t, FLEE, CRASH, 0.3);
      const d = t < FLEE ? 0 : t < FLEE + 5.4 ? Math.min(8, Math.floor((t - FLEE) / 0.62)) : Math.min(17, 9 + Math.floor((t - FLEE - 5.4) / 0.32));
      sign.show(`n = ${depth[d]}`);
      sign.g.visible = t > 123.4 && t < CRASH + 0.4;
      sign.g.position.set(7.2, fall(t, 123.4, 15, 7), 0);
      pop(missed, t, 129.7, 133.6); missed.position.set(7.2, 4.8, 0);
      stop.visible = t > CRASH;
      stop.position.set(7, fall(t, CRASH, 14, 0.4), 0);
      stop.rotation.y = -0.12;
    },
  };
}

/* ---------- 5 · one snowball instead of many calls ---------- */
const ROLL = [161, 162.6, 164.2, 165.8];
const VALS = ['1', '2', '6', '24', '120'];
function loop(k: Kit): Beat {
  const g = new THREE.Group(), track0 = new THREE.Group();
  const lane = k.box(20, 0.5, 3.6, C.deep, 0.22);
  track0.add(lane);
  const X = (i: number) => -7.6 + i * 3.8;
  const gates = [2, 3, 4, 5].map((n, i) => {
    const o = new THREE.Group(), a = k.box(0.6, 6, 0.6, C.teal, 0.2), sign = k.block(2.7, 1.6, 1, C.teal, `× ${n}`, 1.35, C.cream);
    a.position.set(0, 3, -1.9); sign.g.position.set(0, 6.2, -1.7);
    o.add(a, sign.g);
    o.position.x = X(i) + 1.9;
    track0.add(o);
    return { o, sign };
  });
  const ball = k.mesh(k.geo('snow', () => new THREE.SphereGeometry(1, 32, 22)), C.ochre), v = flip(k, VALS, 1.5, C.ink, 2.3);
  track0.add(ball, v.g);
  g.add(track0);
  const signs = ([['O(n)', 'steps: both', C.ochre], ['O(n)', 'room: recursion', C.rust], ['O(1)', 'room: loop', C.sage]] as const).map(([a, b, c], i) => { const p = k.plaque(a, b, c); g.add(p); return { p, x: (i - 1) * 6.3, at: 173 + i * 1.5 }; });
  // the hint: one becomes two becomes four
  const twins = k.mob(k.geo('twin', () => new THREE.SphereGeometry(0.55, 20, 14)), 7);
  g.add(twins.m);
  return {
    from: 150, to: 186, g,
    focus: (t) => { const i = stepAt(t, ROLL); return i >= 0 && t < 167.4 ? [X(i) + 1.9, 6.2, 0.6] : track(t, [[158.4, [X(0), 1.8, 1]], [160, null], [167.8, [X(4), 2.4, 1.6]], [169.4, null]]); },
    update(t) {
      const down = smooth(seg(t, 172, 173.2));
      track0.visible = down < 1;
      track0.position.y = lerp(-8, 0, smooth(seg(t, 148.8, 150.4))) - down * 12;
      const x = lerp(X(0), X(4), keys(t, ROLL.map((a, i) => [a, i + 1] as const).reduce<[number, number][]>((l, q) => [...l, [q[0], q[1]]], [[0, 0]]), 1.3) / 4);
      const n = ROLL.filter((a) => t > a + 0.65).length, r = keys(t, [[0, 0.85], ...ROLL.map((a, i) => [a + 0.65, [1.05, 1.25, 1.45, 1.68][i]!] as [number, number])], 0.4);
      const inn = smooth(seg(t, 157.6, 158.6));
      ball.visible = v.g.visible = t > 157.6;
      ball.scale.setScalar(r);
      ball.position.set(x, 0.5 + r + (1 - inn) * 6, 0);
      ball.rotation.z = -x / r;
      v.show(VALS[n]!);
      v.g.position.set(x, ball.position.y, r + 0.08);
      v.g.scale.setScalar(0.62 + r * 0.32);
      gates.forEach((q, i) => {
        const hit = hold(t, ROLL[i]! + 0.4, ROLL[i]! + 1.3, 0.25);
        const a = 150.6 + i * 0.4;
        q.o.position.y = lerp(-9, 0, outBack(seg(t, a, a + 0.9)));
        tint(q.sign.mat, C.teal, C.rust, hit * 0.8);
        q.sign.g.scale.setScalar(1 + hit * 0.18);
      });
      signs.forEach((s) => { s.p.visible = t > s.at; s.p.position.set(s.x, fall(t, s.at, 13, 0) + 1.4 * smooth(seg(t, 180.6, 181.4)), -1); s.p.rotation.y = Math.sin(t * 1.3 + s.x) * 0.08; });
      const kid = (i: number): V3 => (i === 0 ? [0, 0.6, 5.4] : i < 3 ? [i === 1 ? -3 : 3, 0.6, 5.4] : [[-4.5, -1.5, 1.5, 4.5][i - 3]!, 0.6, 5.4]);
      const split1 = smooth(seg(t, 182.4, 183.3)), split2 = smooth(seg(t, 183.9, 184.8));
      for (let i = 0; i < 7; i++) {
        const show = i === 0 ? seg(t, 181, 181.5) * (split1 > 0 ? 0 : 1) : i < 3 ? (split1 > 0 && split2 <= 0 ? 1 : 0) : split2 > 0 ? 1 : 0;
        const from = i === 0 ? kid(0) : i < 3 ? kid(0) : kid(i < 5 ? 1 : 2), to = kid(i), p = i === 0 ? 0 : i < 3 ? split1 : split2;
        twins.put(i, lerp(from[0], to[0], p), 0.6 + Math.sin(Math.PI * p) * 1.3, 5.4, show, undefined, K.copy(col(i === 0 ? C.rust : i < 3 ? C.teal : C.plum)));
      }
      twins.flush();
    },
  };
}

const nw = (n: string, w: string): Watch => [['n', n], ['waiting', w]];
const back = (n: string, r: string, w: string): Watch => [['n', n], ['result', r], ['waiting', w]];
const lw = (kk: string, r: string): Watch => [['k', kk], ['result', r]];
const program: Program[] = [
  {
    from: 0, to: 28, file: 'orders.py',
    code: ['from itertools import permutations', 'from math import factorial', '', 'songs = ["sun", "rain", "wind"]', 'for order in permutations(songs):', '    print(*order)', '', 'print(factorial(3), "orders")', 'print(factorial(10), "orders")'],
    typing: [{ from: 4.9, to: 8.4, a: 1, b: 6 }, { from: 15.2, to: 16.6, a: 8, b: 9 }],
    steps: [
      ...ORDERS.map((o, i): Step => ({ at: LIST[i]!, line: 6, out: o.map((w) => TUNES[w]![0]).join(' '), watch: [['songs', '3'], ['orders', String(i + 1)]] })),
      { at: 16.8, line: 8, out: '6 orders' },
      { at: 19, line: 9, out: '3628800 orders', watch: [['songs', '10'], ['orders', '3628800']] },
    ],
  },
  {
    from: 28, to: 62, file: 'dolls.py',
    code: ['# 5! is said "5 factorial"', 'print(5 * 4 * 3 * 2 * 1)', '', '# 4! is hiding inside', 'print(4 * 3 * 2 * 1)', '', '# so 5! is just 5 times 4!', 'print(5 * 24)', '', '# n! = n * (n - 1)!', '# and 1! is simply 1'],
    typing: [{ from: 28.2, to: 29.8, a: 1, b: 2 }, { from: 32, to: 33.4, a: 4, b: 5 }, { from: 35.4, to: 36.6, a: 7, b: 8 }, { from: 45.6, to: 47, a: 10, b: 10 }, { from: 52.6, to: 53.8, a: 11, b: 11 }],
    steps: [
      { at: 30, line: 2, out: '120', watch: [['5!', '120']] },
      { at: 33.6, line: 5, out: '24', watch: [['5!', '120'], ['4!', '24']] },
      { at: 36.8, line: 8, out: '120', watch: [['5!', '5 × 24'], ['4!', '24']] },
    ],
  },
  {
    from: 62, to: 118, file: 'fact.py',
    code: ['def fact(n):', '    if n == 1:', '        return 1  # base case', '    return n * fact(n - 1)', '', 'print(fact(5))'],
    typing: [{ from: 62.2, to: 69.4, a: 1, b: 6 }],
    steps: [
      { at: 70, line: 6, watch: nw('-', '0') },
      ...CALL.flatMap((a, i): Step[] => [{ at: a, line: 2, watch: nw(String(5 - i), String(i)) }, ...(i < 4 ? [{ at: a + 1.5, line: 4, watch: nw(String(5 - i), String(i)) }] : [])]),
      { at: BASE, line: 3, watch: back('1', '1', '4') },
      ...RET.map((a, i): Step => ({ at: a, line: 4, watch: back(String(i + 2), String(ANS[3 - i]), String(3 - i)) })),
      { at: 103, line: 6, out: '120', watch: back('-', '120', '0') },
    ],
  },
  {
    from: 118, to: 150, file: 'forever.py',
    code: ['# oops: no base case', 'def forever(n):', '    return n * forever(n - 1)', '', 'try:', '    forever(5)', 'except RecursionError:', '    print("too deep!")'],
    typing: [{ from: 118.2, to: 122.6, a: 1, b: 8 }],
    steps: [
      { at: 123.6, line: 6, watch: nw('5', '0') },
      { at: FLEE, line: 3, watch: nw('5', '0') },
      { at: 127.9, line: 3, watch: nw('3', '2') },
      { at: 129.2, line: 3, watch: nw('1', '4') },
      { at: 130.4, line: 3, watch: nw('-1', '6') },
      { at: 132.6, line: 3, watch: nw('-30', '35') },
      { at: 134, line: 3, watch: nw('-400', '405') },
      { at: CRASH, line: 7, watch: nw('...', 'about 1000') },
      { at: 137.6, line: 8, out: 'too deep!' },
    ],
  },
  {
    from: 150, to: 186, file: 'loop.py',
    code: ['def fact_loop(n):', '    result = 1', '    for k in range(2, n + 1):', '        result *= k', '    return result', '', 'print(fact_loop(5))', 'print(fact_loop(20))'],
    typing: [{ from: 150.2, to: 156.8, a: 1, b: 8 }],
    steps: [
      { at: 157, line: 7, watch: lw('-', '-') },
      { at: 158.4, line: 2, watch: lw('-', '1') },
      ...ROLL.map((a, i): Step => ({ at: a, line: 4, watch: lw(String(i + 2), VALS[i + 1]!) })),
      { at: 167.8, line: 7, out: '120', watch: lw('5', '120') },
      { at: 170, line: 8, out: '2432902008176640000', watch: lw('20', '2432902008...') },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 27.6, 'How many ways to shuffle?'],
    [28.4, 61.6, 'A doll inside a doll'],
    [62.4, 117.6, 'A function calls itself'],
    [118.4, 149.6, 'Forgot to stop?'],
    [150.4, 172.6, 'The same with a loop'],
    [173, 185.4, 'Loop or recursion?'],
  ],
  captions: [
    [4.8, 8.8, 'Three songs. In how many [o:orders] can they play?'],
    [9, 14.8, 'Let us write them all down...'],
    [15, 18.8, 'Six. That is [t:3 × 2 × 1].'],
    [19, 23, 'And ten songs? More than [r:3 million] orders!'],
    [23.2, 27.6, 'This number is called a [p:factorial].'],
    [28.4, 33.4, '[r:5!] means 5 × 4 × 3 × 2 × 1. That is 120.'],
    [33.6, 36.6, 'Look closely: [t:4!] is hiding in there.'],
    [36.8, 40.4, 'So 5! is just 5 times [t:4!].'],
    [40.6, 45.4, 'Open 4!, and out comes [o:3!]...'],
    [45.6, 51, 'Always the same task, only [s:a bit smaller].'],
    [51.2, 55.6, 'The last doll does not open: [s:1! is 1].'],
    [55.8, 61.6, 'Solving a task this way is called [p:recursion].'],
    [62.4, 66.8, 'In code: fact [r:calls fact] again.'],
    [67, 71.6, 'Two rules: get smaller, and [s:know when to stop].'],
    [72, 75, 'fact(5) needs the answer to fact(4).'],
    [75.2, 80.8, 'So it [p:waits], and the next call starts.'],
    [81, 84.8, 'Down we go. Nobody has an answer yet!'],
    [85, 89.6, 'n is 1: the [s:base case]. Here is a real answer.'],
    [89.8, 93, 'Now go up again: 2 × 1 is [t:2].'],
    [93.2, 96.2, '3 × 2 is [t:6].'],
    [96.4, 99.4, '4 × 6 is [t:24].'],
    [99.6, 102.8, '5 × 24 is [t:120].'],
    [103, 107.6, 'Down with questions, up with [s:answers].'],
    [107.8, 112.6, 'The waiting calls sit on the [p:call stack].'],
    [112.8, 117.6, 'n calls: [o:O(n)] steps, and O(n) memory.'],
    [118.4, 122.8, 'What if we leave out the base case?'],
    [123, 126.4, 'Nobody says stop...'],
    [126.6, 130.2, '3, 2, 1, 0, -1 ... [r:it runs past 1!]'],
    [130.4, 134.6, 'Every call waits, and memory fills up.'],
    [134.8, 139.4, 'At about 1000 calls, Python [r:pulls the brake].'],
    [139.6, 144.4, 'So always write the [s:way out] first.'],
    [144.6, 149.6, 'Then check: does each call [t:get closer] to it?'],
    [150.4, 156.6, 'Factorial also works without recursion.'],
    [156.8, 160.8, 'Take one number, and start with [o:1].'],
    [161, 167.4, 'Multiply it, again and again.'],
    [167.6, 172.6, 'Same answer, and [s:nobody has to wait].'],
    [173, 177.8, 'Same steps, but the loop needs [s:less room].'],
    [178, 181.4, 'Recursion shines for [p:folders in folders].'],
    [181.6, 185.4, 'And if a function calls itself [r:twice]?'],
  ],
  shots: [
    [0, 0, 0.6, 4.4, 0, -22, 10, 35, 1.1],
    [6, 0, 0.6, 4.4, 0, -10, 13, 35, 1.1],
    [15, 0, 0.6, 4.7, 0, 8, 12, 35, 1.15],
    [27.4, 0, 0.6, 4.7, 0, 18, 14, 35, 1.15],
    [29.7, 1, 0.4, 4.4, 0, 14, 11, 36, 1.12],
    [42, 1, 0.4, 4.2, 0, 0, 14, 36, 1.12],
    [54, 1, 0.4, 4, 0, -14, 12, 36, 1.12],
    [61.4, 1, 0.4, 4, 0, -4, 15, 36, 1.12],
    [63.8, 2, 0, 4.4, 0, 18, 13, 38, 1.12],
    [80, 2, 0, 4.4, 0, 6, 14, 38, 1.12],
    [92, 2, 0, 4.6, 0, -8, 13, 38, 1.12],
    [104, 2, 0, 4.6, 0, 4, 15, 38, 1.12],
    [117.4, 2, 0, 4.6, 0, 16, 12, 38, 1.12],
    [119.8, 3, 1.8, 5, 0, 14, 16, 37, 1.15],
    [134, 3, 1.8, 4.7, 0, -8, 13, 38, 1.15],
    [138, 3, 1.8, 3.9, 0, -5, 14, 37, 1.12],
    [149.4, 3, 1.8, 3.9, 0, 8, 17, 36, 1.12],
    [151.8, 4, 0, 3.6, 0, 18, 14, 38, 1.05],
    [163, 4, 0, 3.6, 0, 0, 13, 37, 1.05],
    [171.4, 4, 0, 3.5, 0, -10, 15, 37, 1.05],
    [176, 4, 0, 2.6, 0, -6, 13, 35, 1.05],
    [186, 4, 0, 2.6, 0.6, 8, 17, 35, 1.05],
  ],
  build: (ctx) => playBeats(ctx, [orders, dolls, stairs, spiral, loop]),
};
