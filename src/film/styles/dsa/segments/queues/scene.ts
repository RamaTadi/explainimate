import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { C, clamp, hold, keys, lerp, outBack, outCubic, seg, smooth, stepAt } from '../../ease';
import { col, pop, type Kit, type V3 } from '../../kit';
import { node, pointer } from '../../pieces';
import type { Program, SegmentScene, Step, Watch } from '../../segment';
import { board, fall, tint } from '../dynamic-array/props';

const K = new THREE.Color();

/* ---------- 1 · the printer ---------- */
const JOBS = [{ s: 'essay', c: C.ochre, on: 10, out: 17 }, { s: 'poster', c: C.teal, on: 11.6, out: 20.6 }, { s: 'ticket', c: C.blush, on: 13.2, out: Infinity }];
function printer(k: Kit): Beat {
  const g = new THREE.Group(), PX = -5;
  const body = k.box(6, 4, 4.2, C.plum, 0.5), lid = k.box(5, 0.7, 2.6, C.deep, 0.2), slot = k.box(4.4, 0.7, 0.3, C.ink, 0.1), out = k.box(5, 0.35, 3, C.deep, 0.14), lamp = k.ball(0.35, '#bcd48c', 0.7);
  const machine = new THREE.Group();
  body.position.y = 2.5; lid.position.set(0, 4.6, -0.2); slot.position.set(0, 2, 2.1); out.position.set(0, 0.7, 3.2); lamp.position.set(2.2, 3.6, 2.15);
  machine.add(body, lid, slot, out, lamp);
  machine.position.x = PX;
  g.add(machine);
  const sheet = (s: string, c: string) => { const o = new THREE.Group(), p = k.box(2.9, 3.7, 0.24, C.paper, 0.1), bar = k.box(2.3, 1.1, 0.2, c, 0.1), n = k.text(s, 1, c === C.teal ? C.cream : C.ink, 2.1); bar.position.set(0, 0.95, 0.12); n.position.set(0, 0.95, 0.27); o.add(p, bar, n); for (const [i, w] of [2.2, 1.7].entries()) { const l = k.box(w, 0.24, 0.12, C.stone, 0.05); l.position.set(-(2.3 - w) / 2, -0.3 - i * 0.7, 0.13); o.add(l); } g.add(o); return o; };
  const docs = JOBS.map((j) => ({ ...j, o: sheet(j.s, j.c), page: sheet(j.s, j.c) }));
  const blank = [0, 1].map(() => sheet('test', C.sage));
  const first = pointer(k, 'first', C.sage), last = pointer(k, 'last', C.teal);
  g.add(first.g, last.g);
  const X = (r: number) => 0.6 + r * 3.4;
  return {
    from: 0, to: 26, g,
    focus: (t) => track(t, [[8.8, [2, 0.6, 1]], ...JOBS.map((j, i): [number, V3] => [j.on, [X(i), 3.4, 1]]), [14.6, null], [17, [X(0), 3.4, 1]], [18.6, null], [20.6, [X(0), 3.4, 1]], [22, null]]),
    update(t) {
      const work = Math.max(t < 6.4 ? 0.7 * seg(t, 1, 1.4) : 0, ...JOBS.map((j) => hold(t, j.out + 0.9, j.out + 2.8, 0.2)));
      machine.position.y = lerp(-7, 0, outBack(seg(t, 0.1, 1.1))) + Math.abs(Math.sin(t * 17)) * 0.07 * work;
      tint(lamp.material, '#bcd48c', '#ffd77a', work);
      lamp.material.emissiveIntensity = 0.3 + 0.6 * Math.abs(Math.sin(t * (work > 0 ? 9 : 2)));
      blank.forEach((b, i) => {
        const a = 1.4 + i * 2.3, p = smooth(seg(t, a, a + 1.6)), q = smooth(seg(t, 6 + i * 0.4, 6.9 + i * 0.4));
        b.visible = p > 0 && q < 1;
        b.position.set(PX + i * 0.4, 1.5 + p * 0.1 + i * 0.1 + q * 1.5, 1.4 + p * 2.6 + q * 1.5);
        b.scale.setScalar(Math.max(0.001, 1 - q));
        b.rotation.set(-1.15, 0, i * 0.1);
      });
      const done = JOBS.reduce((n, j) => n + smooth(seg(t, j.out + 1.2, j.out + 2)), 0);
      docs.forEach((d, i) => {
        const come = 1 - outCubic(seg(t, d.on, d.on + 0.9)), p = seg(t, d.out, d.out + 0.8), q = seg(t, d.out + 0.7, d.out + 1.6), r = Math.max(0, i - done);
        d.o.visible = t > d.on && q < 1;
        const x = X(r);
        d.o.position.set(lerp(x, PX, smooth(p)), 2.05 + Math.sin(Math.PI * p * 0.5) * 5 - q * 4.6 + Math.abs(Math.sin(t * 2.4 + i)) * 0.1 + Math.sin(Math.PI * (r % 1)) * 0.5, come * 13);
        d.o.rotation.set(0, Math.sin(t + i) * 0.06, 0);
        d.o.scale.setScalar(1 - q * 0.35);
        const e = smooth(seg(t, d.out + 1.9, d.out + 3.1)), s = smooth(seg(t, d.out + 3.3, d.out + 4.1));
        d.page.visible = e > 0;
        d.page.position.set(PX - 0.6 + s * (i ? 5.4 : 5.6), 1.5 + (i ? 0.05 : 0) + Math.sin(Math.PI * s) * 1.4 - s * 0.9, 1.4 + e * 2.7 + s * (i ? 1.6 : 0.4));
        d.page.rotation.set(-1.15 - s * 0.15, 0, i ? 0.12 : -0.08);
      });
      pop(first.g, t, 14.2, 25.6); first.to(X(0), 4.5 + Math.abs(Math.sin(t * 2.6)) * 0.2);
      pop(last.g, t, 14.5, 22.4); last.to(X(2 - done), 4.5 + Math.abs(Math.sin(t * 2.6 + 1)) * 0.2);
    },
  };
}

/* ---------- 2 · a marble run: first in, first out ---------- */
const MARBLES = [{ s: 'A', c: C.ochre, on: 35, off: 47.6 }, { s: 'B', c: C.teal, on: 37.4, off: 56 }, { s: 'C', c: C.plum, on: 39.8, off: Infinity }, { s: 'D', c: C.rust, on: 52, off: Infinity }];
const SLOPE = 0.24, GX = -5.2, GY = 2.9;
const run = (s: number): V3 => [GX + s * Math.cos(SLOPE), GY + s * Math.sin(SLOPE), 0];
function marbles(k: Kit): Beat {
  const g = new THREE.Group(), ramp = new THREE.Group(), L = 15.4;
  const plank = k.box(L, 0.5, 2.6, C.deep, 0.2);
  ramp.add(plank);
  for (const z of [-1.25, 1.25]) { const r = k.box(L, 0.7, 0.35, C.sage, 0.14); r.position.set(0, 0.45, z); ramp.add(r); }
  const mid = run(6.4);
  const legs = ([[-4, 1.7], [1, 2.9], [6.4, 4.2]] as const).map(([x, h]) => { const l = k.box(0.7, h, 1.8, C.deep, 0.2); l.position.set(x, h / 2, 0); g.add(l); return l; });
  const gate = k.box(0.4, 2.2, 2.4, C.rust, 0.14);
  g.add(ramp, gate);
  const balls = MARBLES.map((m, i) => { const n = node(k, m.s, m.c, 1.05, m.c === C.ochre ? C.ink : C.cream); g.add(n.g); return { ...m, n, i }; });
  const front = k.tag('front', 1.45, C.rust), back = k.tag('back', 1.45, C.teal), waits = board(k, [0, 1, 2, 3].map((n) => `${n} waiting`), C.teal, 6.2, 2);
  g.add(front, back, waits.g);
  return {
    from: 26, to: 70, g,
    focus: (t) => track(t, [[31.6, run(3)], [33, null], ...MARBLES.slice(0, 3).map((m): [number, V3] => [m.on, run(12.4)]), [41.4, null], [44, run(0)], [45.8, null], [47.6, run(0)], [49, null], [52, run(12.4)], [53.4, null], [56, run(0)], [57.4, null], [60, [4.4, 1.4, 5]], [61.6, null]]),
    update(t) {
      const up = lerp(-9, 0, outBack(seg(t, 25, 26.2)));
      ramp.position.set(mid[0], mid[1] - 1.3 + up, 0);
      ramp.rotation.z = SLOPE;
      legs.forEach((l, i) => { l.position.y = [0.85, 1.45, 2.1][i]! + up; });
      const open = Math.max(...MARBLES.map((m) => (m.off === Infinity ? 0 : hold(t, m.off, m.off + 1.1, 0.25))));
      gate.position.set(GX - 1.25, GY - 0.1 + up + open * 2.4, 0);
      balls.forEach((b) => {
        const m = b.n.g;
        const before = (time: number) => MARBLES.filter((o) => o.off < time).length;
        const rank = (time: number) => Math.max(0, b.i - before(time));
        // roll down to the end of the line, and one place on each time the front leaves
        let s = lerp(13.4, rank(b.on) * 2.15, smooth(seg(t, b.on + 0.7, b.on + 2)));
        MARBLES.forEach((o) => { if (o.off > b.on && b.i > MARBLES.indexOf(o)) s -= 2.15 * smooth(seg(t, o.off + 0.4 + (b.i - MARBLES.indexOf(o)) * 0.12, o.off + 1.3 + (b.i - MARBLES.indexOf(o)) * 0.12)); });
        const p = run(Math.max(0, s)), q = seg(t, b.off, b.off + 2.2);
        const drop = seg(t, b.on, b.on + 0.7);
        m.visible = t > b.on;
        if (q > 0) {
          const roll = outCubic(seg(q, 0.25, 1)), leave = Math.min(1, q * 4);
          m.position.set(lerp(p[0] - leave * 2.6, -5.6 + b.i * 2.6, roll), lerp(GY, 1.1, Math.min(1, q * 3) ** 2), roll * 5.4);
        } else m.position.set(p[0], p[1] + (1 - drop) ** 2 * 1.5 + Math.sin(Math.PI * drop) * 2, (1 - smooth(drop)) * 11);
        b.n.ball.rotation.z = s * 0.9 + q * 8;
      });
      const n = MARBLES.reduce((a, m) => a + (t >= m.on ? 1 : 0) - (t >= m.off ? 1 : 0), 0);
      waits.show(`${clamp(n, 0, 3)} waiting`);
      waits.g.visible = t > 32.4;
      waits.g.position.set(-2.4, fall(t, 32.4, 15, 8.2), -2);
      pop(front, t, 42, 69.4); front.position.set(GX - 1.6, 6.1, 0);
      pop(back, t, 42.4, 69.4); back.position.set(8.2, 8.7, 0);
    },
  };
}

/* ---------- 3 · pop(0) on a list: everybody shuffles ---------- */
const TAKE = [80.6, 82.4, 84.2, 85.6, 87, 88.2, 89.4, 90.6];
const MOVES = [7, 13, 18, 22, 25, 27, 28, 28];
const TAKE2 = Array.from({ length: 8 }, (_, i) => 98.6 + i * 0.55);
function shuffle(k: Kit): Beat {
  const g = new THREE.Group(), P = 2.15, X = (i: number) => -7.5 + i * P;
  const lane = k.box(18, 0.5, 2.8, C.deep, 0.2), lane2 = k.box(18, 0.5, 2.8, C.deep, 0.2);
  const people = k.mob(k.rounded(1.6, 1.9, 1.6, 0.4), 8), heads = k.mob(k.geo('head', () => new THREE.SphereGeometry(0.68, 20, 14)), 8);
  const people2 = k.mob(k.rounded(1.6, 1.9, 1.6, 0.4), 8), heads2 = k.mob(k.geo('head', () => new THREE.SphereGeometry(0.68, 20, 14)), 8);
  const count = board(k, ['0 moves', ...new Set(MOVES.map((m) => `${m} moves`))], C.rust, 6.4, 2);
  const zero = board(k, ['0 moves'], C.sage, 6.4, 2, C.ink);
  zero.show('0 moves');
  const a = k.tag('list: pop(0)', 1.4, C.rust), b = k.tag('deque: popleft()', 1.4, C.sage), flag = pointer(k, 'front', C.plum);
  g.add(lane, lane2, people.m, heads.m, people2.m, heads2.m, count.g, zero.g, a, b, flag.g);
  const HUES = [C.ochre, C.teal, C.plum, C.sage, C.blush, C.rust, C.ochre, C.teal];
  return {
    from: 70, to: 112, g,
    focus: (t) => {
      const i = stepAt(t, TAKE);
      if (i >= 0 && t < 91.4) return [X(0), 2.4, 4];
      return track(t, [[78.6, [X(0), 2.4, 4]], [80, null], [92.6, [3, 6.4, -2.4]], [94.2, null], [TAKE2[0]!, [X(0), 3.4, -2.4]], [100, null]]);
    },
    update(t) {
      lane.position.set(0, lerp(-1, 0.26, smooth(seg(t, 69, 70))), 2.8);
      const two = smooth(seg(t, 95.4, 96.6));
      lane2.position.set(0, lerp(-1, 0.26, two), -3.4);
      const again = smooth(seg(t, 92.8, 93.4));
      for (let i = 0; i < 8; i++) {
        const on = 70.6 + i * 0.25;
        let slot = i;
        for (let j = 0; j < i; j++) slot -= smooth(seg(t, TAKE[j]! + 0.3 + (i - j) * 0.06, TAKE[j]! + 0.8 + (i - j) * 0.06));
        const off = smooth(seg(t, TAKE[i]!, TAKE[i]! + 0.7)), show = again > 0 ? 0 : t > on ? 1 : 0;
        const hopY = Math.sin(Math.PI * (slot % 1)) * 0.6, y = 1.5 + fall(t, on, 11, 0) + hopY;
        K.copy(col(HUES[i]!)).lerp(col(C.rust), clamp(hopY));
        people.put(i, X(slot) - off * 1, y + off * 1, 2.8 + off * 7, show * (1 - off), undefined, K);
        heads.put(i, X(slot) - off * 1, y + 1.5 + off * 1, 2.8 + off * 7, show * (1 - off), undefined, K.copy(col(C.blush)));
        const on2 = 96 + i * 0.12, off2 = smooth(seg(t, TAKE2[i]!, TAKE2[i]! + 0.6));
        const y2 = 1.5 + fall(t, on2, 11, 0) + Math.abs(Math.sin(t * 2 + i)) * 0.06;
        people2.put(i, X(i), y2 + off2 * 3, -3.4 + off2 * 3, t > on2 ? 1 - off2 : 0, undefined, K.copy(col(HUES[i]!)));
        heads2.put(i, X(i), y2 + 1.5 + off2 * 3, -3.4 + off2 * 3, t > on2 ? 1 - off2 : 0, undefined, K.copy(col(C.blush)));
      }
      [people, heads, people2, heads2].forEach((m) => m.flush());
      const n = stepAt(t, TAKE);
      count.show(n < 0 ? '0 moves' : `${MOVES[n]} moves`);
      count.g.visible = t > 79.4;
      const aside = smooth(seg(t, 95, 96));
      count.g.position.set(lerp(3, -4.6, aside), fall(t, 79.4, 15, lerp(6.4, 1.9, aside)), lerp(-3, 2.8, aside));
      zero.g.visible = t > 104;
      zero.g.position.set(4.6, fall(t, 104, 15, 1.9), 2.8);
      pop(a, t, 72.8, 92.6); a.position.set(-4.6, 5, 2.8);
      pop(b, t, 96.8, 103.9); b.position.set(4, 0.9, -1.2);
      const m = stepAt(t, TAKE2);
      pop(flag.g, t, 97.4, 103.4);
      flag.to(keys(t, TAKE2.map((q, i) => [q, X(Math.min(7, i + 1))] as const), 0.4) - (m < 0 ? P : 0), 4.4 + Math.abs(Math.sin(t * 4)) * 0.15, -3.4);
    },
  };
}

/* ---------- 4 · a round table: the circular queue ---------- */
const R6 = 6;
const JOIN = [123, 124, 125, 126, 127], LEAVE = [131.4, 134.8], F = 139.6, G7 = 144.4;
function ring(k: Kit): Beat {
  const g = new THREE.Group(), RAD = 4.6;
  /** Seat 0 at the front left; numbers run clockwise. */
  const ang = (i: number) => Math.PI * 0.75 + (i * Math.PI * 2) / R6;
  const at = (i: number, r = RAD): V3 => [Math.cos(ang(i)) * r, 0, Math.sin(ang(i)) * r];
  const table = k.lathe('round', [[0.01, 0], [6.4, 0], [6.7, 0.35], [6.6, 0.95], [6.2, 1.1], [0.01, 1.1]], C.deep), hub = k.lathe('hub', [[0.01, 0], [1.5, 0], [1.3, 0.8], [0.6, 1.2], [0.01, 1.3]], C.sage);
  g.add(table, hub);
  const seats = Array.from({ length: R6 }, (_, i) => { const c = k.mesh(k.geo('seat', () => new THREE.TorusGeometry(0.95, 0.22, 10, 28).rotateX(Math.PI / 2)), C.cream), p = at(i), n = k.text(String(i), 1.3, C.cream), q = at(i, 2.75); c.position.set(p[0], 1.25, p[2]); n.rotation.x = -Math.PI / 2; n.position.set(q[0], 1.18, q[2]); g.add(c, n); return { c, n }; });
  const guests = ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((s, i) => { const n = node(k, s, [C.ochre, C.teal, C.plum, C.sage, C.blush, C.rust, C.teal][i]!, 1.02, i === 0 || i === 3 || i === 4 ? C.ink : C.cream); g.add(n.g); return { ...n, seat: i % 6, on: i < 5 ? JOIN[i]! : i === 5 ? F : G7, off: i < 2 ? LEAVE[i]! : Infinity }; });
  const fp = pointer(k, 'front', C.rust), wrap = k.tag('(2 + 4) % 6 = 0', 1.3, C.plum);
  g.add(fp.g, wrap);
  const sound = k.tag('sound flows on', 1.3, C.teal);
  g.add(sound);
  return {
    from: 112, to: 154, g,
    focus: (t) => {
      const j = stepAt(t, JOIN);
      if (j >= 0 && t < 128) { const p = at(j); return [p[0], 2.6, p[2]]; }
      return track(t, [[121.4, null], [LEAVE[0]!, [at(0)[0], 2.6, at(0)[2]]], [133, null], [LEAVE[1]!, [at(1)[0], 2.6, at(1)[2]]], [136.4, null], [F, [at(5)[0], 2.6, at(5)[2]]], [141, null], [G7, [at(0)[0], 2.6, at(0)[2]]], [146, null]]) as V3 | null;
    },
    update(t) {
      const up = lerp(-4, 0, outBack(seg(t, 110.8, 112)));
      const turn = smooth(seg(t, 147.6, 153.6)) * Math.PI * 0.5;
      table.position.y = hub.position.y = up; hub.position.y += 1;
      table.rotation.y = -turn;
      seats.forEach((s, i) => { pop(s.c, t, 112.4 + i * 0.15); pop(s.n, t, 113.4 + i * 0.15); s.n.scale.multiplyScalar(1.3); });
      guests.forEach((n, i) => {
        const p = at(n.seat), out = at(n.seat, 11), a = outCubic(seg(t, n.on, n.on + 0.9)), q = smooth(seg(t, n.off, n.off + 1.1));
        n.g.visible = t > n.on && q < 1;
        const r = q > 0 ? q : 1 - a;
        n.g.position.set(lerp(p[0], out[0], r), 2.2 + Math.sin(Math.PI * Math.min(1, r)) * 2.4 + Math.sin(t * 1.8 + i) * 0.05, lerp(p[2], out[2] * (q > 0 ? 0.9 : 1), r));
        n.g.scale.setScalar(Math.max(0.001, 1 - q * 0.5));
        tint(n.mat, [C.ochre, C.teal, C.plum, C.sage, C.blush, C.rust, C.teal][i]!, C.paper, hold(t, 148 + i * 0.4, 149 + i * 0.4, 0.3) * 0.5);
      });
      pop(fp.g, t, 121.6, 153.4);
      const f = keys(t, [[0, 0], [LEAVE[0]! + 1.4, 1], [LEAVE[1]! + 1.2, 2]], 0.7), a = ang(f), rr = RAD + 3;
      fp.to(Math.cos(a) * rr, 1.5 + Math.abs(Math.sin(t * 2.6)) * 0.2, Math.sin(a) * rr);
      pop(wrap, t, 142.4, 147);
      wrap.position.set(-5.2, 4.6, 2.4);
      pop(sound, t, 148.6, 153.4);
      sound.position.set(7, 4.4, -2.4);
    },
  };
}

/* ---------- 5 · pile against line ---------- */
const OUTS = [162.6, 164.4];
function versus(k: Kit): Beat {
  const g = new THREE.Group();
  const cube = (s: string, c: string) => { const b = k.block(2.3, 1.7, 2.3, c, s, 1.6, c === C.ochre ? C.ink : C.cream); g.add(b.g); return b; };
  const HUE = [C.ochre, C.teal, C.plum];
  const pile = ['A', 'B', 'C'].map((s, i) => cube(s, HUE[i]!)), queue = ['A', 'B', 'C'].map((s, i) => cube(s, HUE[i]!));
  const t1 = k.tag('stack', 1.5, C.rust), t2 = k.tag('queue', 1.5, C.teal);
  const base = k.box(4, 0.5, 3.4, C.deep, 0.2), lane = k.box(9.4, 0.5, 3.4, C.deep, 0.2);
  g.add(t1, t2, base, lane);
  const signs = ([['O(1)', 'join the back', C.teal], ['O(1)', 'leave the front', C.sage], ['O(n)', 'list.pop(0)', C.rust]] as const).map(([a, b, c], i) => { const p = k.plaque(a, b, c); g.add(p); return { p, x: (i - 1) * 6.3, at: 168.7 + i * 1.3 }; });
  // the hint: boxes inside boxes
  const nest = [C.rust, C.ochre, C.teal, C.plum, C.cream].map((c, i) => { const b = k.box(4.8 - i * 0.95, 4.4 - i * 0.87, 1.2, c, 0.3); g.add(b); return b; });
  return {
    from: 154, to: 184, g,
    focus: (t) => track(t, [[159.4, [-6, 4, 1]], [161, [3, 1.6, 1]], [162.6, [-6, 5, 1]], [163.8, [-0.4, 1.6, 1]], [165.6, null]]),
    update(t) {
      const down = smooth(seg(t, 168, 169.2)), sink = -down * 12;
      base.position.set(-6, lerp(-1, 0.26, smooth(seg(t, 153, 154))) + sink, 0);
      lane.position.set(3.2, lerp(-1, 0.26, smooth(seg(t, 153, 154))) + sink, 0);
      pile.forEach((b, i) => {
        const a = 155 + i * 0.5, q = i === 2 ? smooth(seg(t, OUTS[0]!, OUTS[0]! + 1.1)) : 0;
        b.g.visible = t > a && down < 1;
        b.g.position.set(-6 + q * 2.8, lerp(fall(t, a, 12, 1.38 + i * 1.74), 0.9, q) + Math.sin(Math.PI * q) * 1.4 + sink, q * 2.8 + Math.sin(t + i) * 0.03);
      });
      const gone = smooth(seg(t, OUTS[1]! + 0.6, OUTS[1]! + 1.4));
      queue.forEach((b, i) => {
        const a = 156.6 + i * 0.5, q = i === 0 ? smooth(seg(t, OUTS[1]!, OUTS[1]! + 1.1)) : 0;
        b.g.visible = t > a && down < 1;
        b.g.position.set(0.2 + (i - (i ? gone : 0)) * 3, 1.38 - q * 0.5 + sink + Math.sin(Math.PI * (i ? gone : 0)) * 0.4, (1 - outCubic(seg(t, a, a + 0.7))) * 12 + q * 4);
      });
      pop(t1, t, 157, 167.8); t1.position.set(-6, 7.6, 0);
      pop(t2, t, 158, 167.8); t2.position.set(3.2, 3.9, 0);
      signs.forEach((s) => { s.p.visible = t > s.at; s.p.position.set(s.x, fall(t, s.at, 13, 0) - 8 * smooth(seg(t, 178, 179)), 0); s.p.rotation.y = Math.sin(t * 1.3 + s.x) * 0.08; });
      nest.forEach((b, i) => { pop(b, t, 179 + i * 0.4); b.position.set(0, 3.4 + Math.sin(t * 1.6) * 0.1, 0.4 + i * 0.75); b.rotation.z = Math.sin(t * 1.2 - i * 0.7) * 0.1; });
    },
  };
}

const jobs = (n: string, f: string): Watch => [['jobs', n], ['first', f]];
const qw = (a: string): Watch => [['q', a]];
const rw = (f: string, c: string, b?: string): Watch => [['front', f], ['count', c], ...(b ? [['back', b] as [string, string]] : [])];
const program: Program[] = [
  {
    from: 0, to: 26, file: 'printer.py',
    code: ['from collections import deque', 'jobs = deque()', 'jobs.append("essay")', 'jobs.append("poster")', 'jobs.append("ticket")', '', 'print("printing", jobs.popleft())', 'print("printing", jobs.popleft())'],
    typing: [{ from: 4.9, to: 8.6, a: 1, b: 5 }, { from: 14.8, to: 16.6, a: 7, b: 8 }],
    steps: [
      { at: 8.8, line: 2, watch: [['jobs', 'empty']] },
      ...JOBS.map((j, i): Step => ({ at: j.on, line: 3 + i, watch: jobs(String(i + 1), 'essay') })),
      { at: 17, line: 7, out: 'printing essay', watch: jobs('2', 'poster') },
      { at: 20.6, line: 8, out: 'printing poster', watch: jobs('1', 'ticket') },
    ],
  },
  {
    from: 26, to: 70, file: 'marbles.py',
    code: ['from collections import deque', 'q = deque()', 'q.append("A")      # enqueue', 'q.append("B")', 'q.append("C")', '', 'print(q[0])        # look', 'print(q.popleft()) # dequeue', '', 'q.append("D")', 'print(q.popleft())', 'print(len(q), "still waiting")'],
    typing: [{ from: 26.4, to: 31.4, a: 1, b: 5 }, { from: 41.8, to: 43.8, a: 7, b: 8 }, { from: 49.8, to: 51.8, a: 10, b: 12 }],
    steps: [
      { at: 31.6, line: 2, watch: qw('empty') },
      { at: 35, line: 3, watch: qw('A') }, { at: 37.4, line: 4, watch: qw('A B') }, { at: 39.8, line: 5, watch: qw('A B C') },
      { at: 44, line: 7, out: 'A' },
      { at: 47.6, line: 8, out: 'A', watch: qw('B C') },
      { at: 52, line: 10, watch: qw('B C D') },
      { at: 56, line: 11, out: 'B', watch: qw('C D') },
      { at: 60, line: 12, out: '2 still waiting' },
    ],
  },
  {
    from: 70, to: 112, file: 'moves.py',
    code: ['line = list(range(8))', 'moves = 0', 'while line:', '    line.pop(0)', '    moves += len(line)  # all move', 'print(moves, "moves")', '', 'from collections import deque', 'line = deque(range(8))', 'while line:', '    line.popleft()      # all stay'],
    typing: [{ from: 71, to: 77.4, a: 1, b: 6 }, { from: 94.8, to: 97.8, a: 8, b: 11 }],
    steps: [
      { at: 78.4, line: 1, watch: [['in line', '8'], ['moves', '0']] },
      ...TAKE.map((a, i): Step => ({ at: a, line: 5, watch: [['in line', String(7 - i)], ['moves', String(MOVES[i])]] })),
      { at: 92.6, line: 6, out: '28 moves' },
      { at: TAKE2[0]!, line: 11, watch: [['in line', '7'], ['moves', '0']] },
      { at: 104, line: 11, watch: [['in line', '0'], ['moves', '0']] },
      { at: 106.8, line: 0, in: '1000 * 999 // 2', out: '499500', watch: [['people', '1000'], ['moves', '499500']] },
    ],
  },
  {
    from: 112, to: 154, file: 'round.py',
    code: ['seats = [None] * 6', 'front, count = 0, 0', 'def join(x):', '    global count', '    back = (front + count) % 6', '    seats[back] = x', '    count += 1', 'def leave():', '    global front, count', '    x = seats[front]', '    front = (front + 1) % 6', '    count -= 1', '    return x', 'for x in "ABCDE": join(x)'],
    typing: [{ from: 112.4, to: 120.8, a: 1, b: 14 }],
    steps: [
      { at: 121.4, line: 2, watch: rw('0', '0') },
      ...JOIN.map((a, i): Step => ({ at: a, line: 6, watch: rw('0', String(i), String(i)) })),
      { at: 128.2, line: 14, watch: rw('0', '5') },
      { at: 130.4, line: 0, in: 'leave()', out: "'A'", watch: rw('0', '5') },
      { at: LEAVE[0]! + 1.4, line: 11, watch: rw('1', '4') },
      { at: 134.8, line: 0, in: 'leave()', out: "'B'", watch: rw('2', '3') },
      { at: 138.4, line: 0, in: 'join("F")', watch: rw('2', '3') },
      { at: F, line: 5, watch: rw('2', '3', '5') },
      { at: 142, line: 0, in: 'join("G")', watch: rw('2', '4') },
      { at: 143.2, line: 5, watch: rw('2', '4', '0') },
      { at: G7, line: 6, watch: rw('2', '4', '0') },
      { at: 146, line: 7, watch: rw('2', '5', '0') },
    ],
  },
  {
    from: 154, to: 184, file: 'versus.py',
    code: ['from collections import deque', 'pile = ["A", "B", "C"]', 'line = deque(["A", "B", "C"])', '', 'print(pile.pop(), "came last")', 'print(line.popleft(), "came first")'],
    typing: [{ from: 154.2, to: 159, a: 1, b: 6 }],
    steps: [
      { at: 159.4, line: 2, watch: [['pile', 'A B C']] },
      { at: 161, line: 3, watch: [['pile', 'A B C'], ['line', 'A B C']] },
      { at: OUTS[0]!, line: 5, out: 'C came last', watch: [['pile', 'A B'], ['line', 'A B C']] },
      { at: OUTS[1]!, line: 6, out: 'A came first', watch: [['pile', 'A B'], ['line', 'B C']] },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 25.6, 'Who gets printed first?'],
    [26.4, 69.6, 'First in, first out'],
    [70.4, 111.6, 'The slow way to queue'],
    [112.4, 153.6, 'Seats in a circle'],
    [154.4, 168.4, 'Pile or line?'],
    [168.8, 183.4, 'What a queue costs'],
  ],
  captions: [
    [4.8, 9.6, 'Three people press "print" at the same time...'],
    [9.8, 14.4, 'The jobs line up, [o:one behind the other].'],
    [14.6, 16.8, 'And who goes first?'],
    [17, 20.4, 'The one that [s:came first]. That is fair.'],
    [20.6, 25.6, 'New jobs join at the back. This is a [t:queue].'],
    [26.4, 31.4, 'Picture a marble run with a little gate.'],
    [31.6, 34.8, 'Marbles go in at the top...'],
    [35, 39.6, 'Joining the back is called [t:enqueue].'],
    [39.8, 43.8, 'They wait in the order they came.'],
    [44, 47.4, 'q[0] only [p:looks] at the front.'],
    [47.6, 51.8, 'Leaving at the front is called [r:dequeue].'],
    [52, 55.8, 'D joins. But it cannot [r:overtake].'],
    [56, 59.8, 'Next out is B, exactly in turn.'],
    [60, 64.6, 'First in, first out: [o:FIFO] for short.'],
    [64.8, 69.6, 'A stack turns things round. A queue [s:keeps order].'],
    [70.4, 74.8, 'Could a plain list do this? Yes, but...'],
    [75, 80.4, 'pop(0) takes the first one out of the array.'],
    [80.6, 85.4, 'Then [r:everybody else] has to move up.'],
    [85.6, 90.4, 'Again, and again, for each one served.'],
    [90.6, 94.6, '8 people: [r:28 moves]. Just to say goodbye!'],
    [94.8, 98.4, 'A [t:deque] is built for both ends.'],
    [98.6, 103.8, 'Here only the [p:front mark] moves on.'],
    [104, 106.6, 'The same line, [s:zero] shuffling.'],
    [106.8, 111.6, 'For 1000 people the list needs [r:499500 moves].'],
    [112.4, 117.2, 'How can the front move without wasting room?'],
    [117.4, 122.8, 'Bend the array [o:into a circle]. Six seats.'],
    [123, 128.4, 'A to E sit down, one after the other.'],
    [128.6, 133.8, 'A leaves. Nobody moves, only the [r:front mark].'],
    [134, 137.8, 'B leaves too. Two seats are free again.'],
    [138, 141.8, 'F takes seat 5, the last one. And G?'],
    [142, 147.2, 'After 5 comes 0: [p:% 6] starts over. Seat 0!'],
    [147.4, 153.6, 'Video calls keep sound flowing this way.'],
    [154.4, 159.2, 'The same three letters, two ways to wait.'],
    [159.4, 162.4, 'Which one leaves first?'],
    [162.6, 164.2, 'The stack: [r:C].'],
    [164.4, 168.4, 'The queue: [t:A]. That is the whole difference.'],
    [168.8, 173, 'Join and leave: [s:one step] each, always.'],
    [173.2, 178.2, 'Use it when things must be done [o:in turn].'],
    [178.4, 183.4, 'Next: a function that calls [r:itself]!'],
  ],
  shots: [
    [0, 0, 0, 3.8, 0.6, -24, 12, 37, 1.05],
    [6, 0, 0, 3.8, 0.6, -14, 14, 37, 1.05],
    [16, 0, 0, 3.6, 0.8, 8, 16, 37, 1.05],
    [25.4, 0, 0, 3.6, 0.8, 20, 13, 37, 1.05],
    [27.7, 1, 0.6, 4.4, 0, 18, 12, 38, 1.05],
    [42, 1, 0.6, 4.4, 0, 2, 13, 38, 1.05],
    [54, 1, 0.6, 4.2, 0.6, -12, 16, 38, 1.05],
    [69.4, 1, 0.6, 4.2, 0.6, 8, 14, 38, 1.05],
    [71.8, 2, 0, 3.8, 0, 18, 18, 37, 1.05],
    [84, 2, 0, 3.8, 0, 2, 17, 37, 1.05],
    [97, 2, 0, 3, 0, -8, 24, 38, 1.05],
    [111.4, 2, 0, 3, 0, 8, 21, 38, 1.05],
    [113.8, 3, 0, 1.3, 0, 16, 34, 33, 1.05],
    [128, 3, 0, 1.7, 0, -4, 32, 34, 1.12],
    [140, 3, 0, 2.1, 0, -14, 35, 34, 1.12],
    [153.4, 3, 0, 2.2, 0, 8, 31, 34, 1.12],
    [155.8, 4, -0.6, 3.8, 0.4, 18, 14, 34, 1.1],
    [167, 4, -0.6, 3.6, 0.6, -6, 16, 34, 1.1],
    [171.6, 4, 0, 2.6, 0, -10, 12, 34, 1.05],
    [178, 4, 0, 2.8, 0.4, 6, 14, 33, 1.05],
    [184, 4, 0, 3, 1, 18, 12, 28, 1.05],
  ],
  build: (ctx) => playBeats(ctx, [printer, marbles, shuffle, ring, versus]),
};
