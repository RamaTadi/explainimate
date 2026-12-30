import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { C, clamp, hold, keys, lerp, outBack, outCubic, rnd, seg, smooth, stepAt } from '../../ease';
import { col, hop, pop, type Kit, type V3 } from '../../kit';
import type { Program, SegmentScene, Step, Watch } from '../../segment';
import { fall, tint } from '../dynamic-array/props';

const K = new THREE.Color();

/* ---------- 1 · undo: a painting and its history ---------- */
const ACTS = [['hill', 8.8, C.sage], ['house', 10.2, C.blush], ['sun', 11.6, C.ochre], ['oops', 13.2, C.rust]] as const;
const UNDO = 17.6;
function painting(k: Kit): Beat {
  const g = new THREE.Group(), art = new THREE.Group(), EX = -3;
  const frame = k.box(11.4, 8.2, 0.6, C.deep, 0.3), sheet = k.box(10.4, 7.2, 0.4, C.paper, 0.14);
  frame.position.set(EX, 5.6, -0.2);
  sheet.position.set(EX, 5.6, 0.1);
  const legs = [-4, 4].map((x) => { const l = k.box(0.5, 3, 0.5, C.deep, 0.18); l.position.set(EX + x, 0.9, -0.2); g.add(l); return l; });
  art.position.set(EX, 5.6, 0.36);
  g.add(frame, sheet, art);
  const dabs = k.mob(k.geo('dab', () => new THREE.SphereGeometry(0.42, 16, 10).scale(1.5, 0.6, 0.35)), 26, false);
  art.add(dabs.m);
  const ground = k.mesh(k.geo('hill', () => new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2).scale(4.9, 2.6, 0.5)), C.sage);
  ground.position.y = -3.4;
  const house = new THREE.Group(), wall = k.box(2.2, 1.9, 0.9, C.blush, 0.16);
  const roof = k.mesh(k.geo('roof', () => new THREE.ConeGeometry(1.9, 1.4, 4).rotateY(Math.PI / 4).scale(1, 1, 0.55)), C.rust);
  roof.position.y = 1.6;
  const door = k.box(0.6, 1, 0.2, C.deep, 0.08);
  door.position.set(0, -0.4, 0.5);
  house.add(wall, roof, door);
  const sun = k.ball(0.95, C.ochre, 0.25);
  const splat = new THREE.Group();
  for (let i = 0; i < 8; i++) { const a = i * 0.8, r = i ? 1.2 + rnd(i) * 0.7 : 0, b = k.mesh(k.geo('dot', () => new THREE.SphereGeometry(1, 18, 12).scale(1, 1, 0.4)), C.rust, true); b.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.05 * i); b.scale.setScalar(i ? 0.3 + rnd(i + 9) * 0.35 : 1.15); splat.add(b); }
  art.add(ground, house, sun, splat);
  const things = [ground, house, sun, splat];
  const spot: V3[] = [[0, -3.4, 0], [-1.9, -0.6, 0.6], [3.2, 2, 0.2], [0.6, 0.5, 1.2]];
  const cards = ACTS.map(([s, , c], i) => { const b = k.block(5, 1.45, 2.6, c, s, 1.45, i === 3 ? C.cream : C.ink); g.add(b.g); return b; });
  const brush = new THREE.Group(), stick = k.box(0.42, 4.2, 0.42, C.plum, 0.18), hair = k.mesh(k.geo('hair', () => new THREE.ConeGeometry(0.42, 1.1, 16).rotateX(Math.PI)), C.ink);
  stick.position.y = 2.7;
  hair.position.y = 0.5;
  brush.add(stick, hair);
  brush.rotation.set(0.5, 0, -0.5);
  g.add(brush);
  const label = k.tag('history', 1.45, C.plum);
  g.add(label);
  const CX = 6.6, cy = (i: number) => 0.74 + i * 1.47;
  const dab = (i: number): V3 => [-4.3 + (i % 13) * 0.71, i < 13 ? 2.4 + Math.sin(i * 0.9) * 0.45 : 0.9 + Math.sin(i * 0.8) * 0.4, 0.05];
  return {
    from: 0, to: 25, g,
    focus: (t) => track(t, [[7.4, [CX, 0.4, 0]], ...ACTS.map(([, a], i): [number, V3] => [a, [CX - 1.6, cy(i), 1.3]]), [17.4, [CX - 1.6, cy(3), 1.3]], [18.4, null], [20.4, [CX - 1.6, cy(2), 1.3]]]),
    update(t) {
      const up = smooth(seg(t, 0.1, 1));
      [frame, sheet].forEach((o) => { o.position.y = lerp(-6, 5.6, up); });
      legs.forEach((l) => { l.position.y = lerp(-6, 0.9, up); });
      art.position.y = lerp(-6, 5.6, up);
      for (let i = 0; i < 26; i++) { const p = outBack(seg(t, 1 + i * 0.2, 1.4 + i * 0.2)), d = dab(i); dabs.put(i, d[0], d[1] + Math.sin(t * 1.5 + i * 0.5) * 0.05, d[2], p); }
      dabs.flush();
      dabs.m.visible = true;
      const n = Math.min(25, Math.max(0, Math.floor((t - 1) / 0.2)));
      const at: [number, V3][] = [[0, dab(n)], ...ACTS.map(([, a], i): [number, V3] => [a - 0.5, spot[i]!])];
      let q: V3 = dab(n);
      if (t > 6.4) for (let i = 1; i < at.length; i++) { const p = smooth(seg(t, at[i]![0], at[i]![0] + 0.5)), v = at[i]![1]; q = [lerp(q[0], v[0], p), lerp(q[1], v[1], p), lerp(q[2], v[2], p)]; }
      const away = smooth(seg(t, 14.6, 15.4)), dance = Math.sin(t * 14) * 0.22 * (t < 14.4 ? 1 : 0);
      brush.visible = t > 0.9 && away < 1;
      brush.position.set(EX + q[0] + dance, 5.6 + q[1] + Math.abs(dance), 1.3 + q[2] + away * 14);
      ACTS.forEach(([, a], i) => {
        const back = i === 3 ? smooth(seg(t, UNDO, UNDO + 0.9)) : 0;
        const s = Math.max(0.001, outBack(seg(t, a, a + 0.6)) * (1 - back)), o = things[i]!;
        o.visible = t > a && back < 1;
        o.scale.set(s, s, i === 2 ? s * 0.45 : s);
        o.position.set(...spot[i]!);
        if (i === 3) o.rotation.z = back * 5;
        const c = cards[i]!, slide = 1 - outCubic(seg(t, a + 0.1, a + 0.8));
        c.g.visible = t > a + 0.1 && back < 1;
        c.g.position.set(CX + back * 9, cy(i) + slide * 0.6 + Math.sin(Math.PI * back) * 2, slide * 12);
        c.g.rotation.set(0, Math.sin(i * 2.2) * 0.07 + Math.sin(t * 1.4 + i) * 0.01, -back * 0.8);
      });
      pop(label, t, 7.6, 24.4);
      label.position.set(CX, keys(t, [[7.6, 1.6], ...ACTS.map(([, a], i) => [a, cy(i) + 1.7] as const), [UNDO + 0.4, cy(2) + 1.7]], 0.6), 0);
    },
  };
}

/* ---------- 2 · push, peek, pop with pancakes ---------- */
const PH = 1.35;
const CAKES = [{ s: 'A', c: C.ochre, on: 33.6, off: Infinity }, { s: 'B', c: C.blush, on: 36, off: 53.4 }, { s: 'C', c: C.teal, on: 38.4, off: 49.4 }];
function pancakes(k: Kit): Beat {
  const g = new THREE.Group();
  const plate = k.lathe('dish', [[0.01, 0.1], [2.4, 0.1], [4, 0.75], [4.1, 0.95], [3.8, 0.95], [2.3, 0.4], [0.01, 0.4]], C.cream);
  g.add(plate);
  const disc: [number, number][] = [[0.01, 0], [2.7, 0], [3.05, 0.3], [3.05, 1], [2.7, 1.3], [0.01, 1.3]];
  const cakes = CAKES.map((c) => { const o = new THREE.Group(), m = k.lathe('cake', disc, c.c), s = k.text(c.s, 1.35, c.s === 'C' ? C.cream : C.ink); s.position.set(0, 0.66, 3.14); o.add(m, s); g.add(o); return { ...c, o }; });
  const top = k.tag('the top', 1.5, C.plum), push = k.tag('push', 1.6, C.teal), popT = k.tag('pop', 1.6, C.rust), no = k.tag('stuck!', 1.6, C.rust);
  const verdict = k.plaque('O(1)', 'push and pop', C.sage);
  g.add(top, push, popT, no, verdict);
  const y = (i: number) => 0.45 + i * PH;
  const topAt = (t: number) => keys(t, [[25, y(0)], [CAKES[0]!.on, y(1)], [CAKES[1]!.on, y(2)], [CAKES[2]!.on, y(3)], [49.4, y(2)], [53.4, y(1)]], 0.6);
  return {
    from: 25, to: 70, g,
    focus: (t) => track(t, [[31.6, [-2, 0.8, 3]], ...CAKES.map((c, i): [number, V3] => [c.on, [-1.6, y(i) + 0.6, 2.6]]), [40, null], [43, [-1.6, y(2) + 0.6, 2.6]], [45, null], [49.4, [-1.6, y(2) + 0.6, 2.6]], [50.6, null], [53.4, [-1.6, y(1) + 0.6, 2.6]], [54.6, null], [57.6, [-1.6, y(0) + 0.6, 2.6]], [59.6, null]]),
    update(t) {
      plate.position.y = lerp(-3, 0, outBack(seg(t, 24.4, 25.4)));
      plate.rotation.y = t * 0.1;
      // "take the bottom one": the lowest cake tugs forward and gets nowhere
      const tug = hold(t, 60.6, 63.6, 0.5) * Math.sin((t - 60.6) * 9) * 0.12;
      const refill = [Infinity, 60, 60.5];
      cakes.forEach((c, i) => {
        const again = t > refill[i]!, on = again ? refill[i]! : c.on, p = seg(t, on, on + 0.75), off = again ? 0 : smooth(seg(t, c.off, c.off + 1));
        const peek = i === 2 ? hold(t, 43, 45.6, 0.4) : 0;
        c.o.visible = t > on && off < 1;
        c.o.position.set((i % 2 ? 0.12 : -0.1) + off * 10, fall(t, on, 12.5, y(i), 0.75) + Math.sin(Math.PI * off * 0.8) * 4 + peek * 0.7, i === 0 ? tug * 3 : tug * 0.4 * i);
        const squash = Math.sin(Math.PI * seg(p, 0.7, 1)) * 0.12;
        c.o.scale.set(1 + squash, 1 - squash, 1 + squash);
        c.o.rotation.set(0, Math.sin(t * 1.2 + i) * 0.04, -off * 0.7 + tug * (i - 1) * 0.3);
      });
      pop(top, t, 40.6, 59.4);
      top.position.set(-5.8, topAt(t) - 0.5 + Math.sin(t * 2.5) * 0.1, 0);
      push.visible = popT.visible = false;
      const pk = CAKES.find((c) => t >= c.on && t < c.on + 1.8);
      if (pk) { pop(push, t, pk.on, pk.on + 1.8, 0.4); push.position.set(5.8, topAt(t) + 0.4, 0); }
      const ok = CAKES.find((c) => t >= c.off && t < c.off + 2);
      if (ok) { pop(popT, t, ok.off, ok.off + 2, 0.4); popT.position.set(6.2, topAt(t) + 3, 0); }
      pop(no, t, 61.2, 64);
      no.position.set(5.6, 1.6, 2);
      verdict.visible = t > 65;
      verdict.position.set(6.6, fall(t, 65, 14, 0), 1);
      verdict.rotation.y = -0.15;
    },
  };
}

/* ---------- 3 · the call stack: who is waiting for whom ---------- */
const CALLS = [
  { s: 'dinner()', c: C.plum, on: 76.6, wait: 79.4, back: 94, off: 97.6 },
  { s: 'cook()', c: C.teal, on: 79.4, wait: 82.2, back: 88.6, off: 92.4 },
  { s: 'boil()', c: C.ochre, on: 82.2, wait: Infinity, back: Infinity, off: 86.8 },
];
function calls(k: Kit): Beat {
  const g = new THREE.Group(), H = 2.4, X0 = -2.2;
  const floor = k.box(11, 0.7, 5, C.deep, 0.24);
  floor.position.set(X0, 0.3, 0);
  g.add(floor);
  const rooms = CALLS.map((c) => {
    const b = k.block(9.4, 2.25, 3.6, c.c, c.s, 1.95, c.c === C.ochre ? C.ink : C.cream);
    const w = k.tag('waiting...', 1.35, C.stone), lamp = k.ball(0.42, '#ffd77a', 0.6);
    lamp.position.set(4, 0.45, 1.9);
    b.g.add(lamp);
    g.add(b.g, w);
    return { ...c, ...b, w, lamp };
  });
  const pile = k.mob(k.rounded(7, 0.74, 3, 0.2), 11);
  g.add(pile.m);
  const says = [['water', 84.4, C.teal], ['pasta', 90.4, C.ochre], ['enjoy!', 95.6, C.rust]].map(([s, a, c]) => { const o = k.tag(s as string, 1.9, c as string); g.add(o); return { o, a: a as number }; });
  return {
    from: 70, to: 118, g,
    focus: (t) => track(t, [[76.6, [X0 - 3.4, 1.8, 1.8]], [79.4, [X0 - 3.4, 1.8 + H, 1.8]], [82.2, [X0 - 3.4, 1.8 + 2 * H, 1.8]], [86.8, null], [88.6, [X0 - 3.4, 1.8 + H, 1.8]], [92.2, null], [94, [X0 - 3.4, 1.8, 1.8]], [97.4, null]]),
    update(t) {
      floor.position.y = lerp(-1, 0.3, smooth(seg(t, 70, 71)));
      // after the walk-through the same three come and go again, faster
      const u = t < 101 ? t : 76 + (t - 101) * 2.9;
      rooms.forEach((r, i) => {
        const p = outCubic(seg(u, r.on, r.on + 0.9)), off = smooth(seg(u, r.off, r.off + 0.9));
        r.g.visible = u > r.on && off < 1;
        r.g.position.set(X0 + (1 - p) * 4 + off * 9, 1.8 + i * H + (1 - p) * 1.4 + Math.sin(Math.PI * off) * 2, (1 - p) * 11 + off * 3);
        r.g.rotation.z = -off * 0.4;
        const waits = u > r.wait && u < r.back, live = u > r.on + 0.5 && !waits && u < r.off;
        tint(r.mat, r.c, C.stone, waits ? 0.55 * smooth(seg(u, r.wait, r.wait + 0.5)) : 0);
        r.lamp.material.emissiveIntensity = live ? 0.7 + Math.sin(t * 6) * 0.15 : 0;
        tint(r.lamp.material, live ? '#ffd77a' : C.deep, C.deep, 0);
        if (t < 101 && i < 2) pop(r.w, t, r.wait + 0.3, r.back); else r.w.visible = false;
        r.w.position.set(X0 + 7.6, 1.8 + i * H, 1);
      });
      // calls that never stop: the pile only grows
      for (let i = 0; i < 11; i++) {
        const a = 110 + i * 0.42, p = outCubic(seg(t, a, a + 0.5)), sway = Math.sin(t * 2.2) * 0.012 * i * i * seg(t, 111, 114);
        pile.put(i, X0 + sway + (1 - p) * 2, 1.05 + i * 0.76, (1 - p) * 12, t > a ? 1 : 0, undefined, K.copy(col([C.plum, C.teal, C.ochre][i % 3]!)).lerp(col(C.rust), seg(t, 113.5, 115.5) * 0.7 * (i / 10)));
      }
      pile.flush();
      says.forEach((s) => { pop(s.o, t, s.a, s.a + 3); s.o.position.set(X0 + 8.6, [6.9, 4.7, 2.3][says.indexOf(s)]! + Math.sin(t * 3) * 0.1, 1); });
    },
  };
}

/* ---------- 4 · do the brackets match? ---------- */
const T1 = '{[()]}', T2 = '{[(])}';
const SEE1 = [128.6, 130.6, 132.4, 135, 137.6, 139.8], SEE2 = [149.4, 150.6, 151.8, 153.6];
function brackets(k: Kit): Beat {
  const g = new THREE.Group(), RX = (i: number) => -8.6 + i * 2.05, SX = 6.7, sy = (j: number) => 1.75 + j * 2.1;
  const shelf = k.box(12.6, 0.7, 2.6, C.deep, 0.24), base = k.box(3.4, 0.7, 3, C.plum, 0.24);
  g.add(shelf, base);
  const HUE: Record<string, string> = { '{': C.teal, '}': C.teal, '[': C.ochre, ']': C.ochre, '(': C.rust, ')': C.rust };
  const make = (text: string) => [...text].map((c) => { const b = k.block(1.9, 1.95, 1.9, HUE[c]!, c, 1.8, HUE[c] === C.ochre ? C.ink : C.cream); g.add(b.g); return b; });
  const one = make(T1), two = make(T2);
  const hand = k.mesh(k.geo('fing', () => new THREE.ConeGeometry(0.55, 1.2, 18).rotateX(Math.PI)), C.plum);
  const tag = k.tag('stack', 1.4, C.plum), good = k.plaque('True', 'all matched', C.sage), bad = k.plaque('False', 'wrong partner', C.rust);
  g.add(hand, tag, good, bad);
  const slot = [0, 1, 2], partner = [2, 1, 0];
  const run = (list: ReturnType<typeof make>, t: number, see: number[], come: number, go: number) => list.forEach((b, i) => {
    const a = come + i * 0.18, start: V3 = [RX(i), 1.68, 0];
    let p: V3 = [start[0], start[1] + Math.sin(t * 1.7 - i * 0.5) * 0.03, (1 - outCubic(seg(t, a, a + 0.7))) * 12], s = 1, rot = 0;
    const at = see[i];
    if (i < 3) {
      const q = smooth(seg(t, at! + 0.3, at! + 1.2));
      if (q > 0) { hop(b.g, start, [SX, sy(slot[i]!), 0], q, 2.4); p = [b.g.position.x, b.g.position.y, b.g.position.z]; }
      const close = see[3 + partner[i]!];
      if (see.length === 6 && close !== undefined) {
        const m = smooth(seg(t, close + 0.8, close + 1.6));
        p = [lerp(p[0], SX - 1, m), p[1] + Math.sin(Math.PI * m * 0.5) * 2.2, p[2] + m * 1.5];
        s = 1 - smooth(seg(t, close + 1.5, close + 2)); rot = m * 0.25;
      }
    } else if (at !== undefined) {
      // a closing bracket flies to the top of the stack to meet its partner
      const q = smooth(seg(t, at + 0.1, at + 0.9)), top = sy(slot[partner[i - 3]!]!);
      if (q > 0) { hop(b.g, start, [SX - 2.4, see.length === 6 ? top + 0.4 : sy(2) + 0.4, 1.4], q, 1.6); p = [b.g.position.x, b.g.position.y, b.g.position.z]; }
      if (see.length === 6) { const m = smooth(seg(t, at + 0.9, at + 1.6)); p[1] += m * 1.8; p[0] += m * 0.5; s = 1 - smooth(seg(t, at + 1.5, at + 2)); rot = -m * 0.25; }
      else { const w = hold(t, at + 1, 160, 0.4); p[0] += Math.sin(t * 30) * 0.06 * w * (1 - seg(t, at + 2, at + 3)); tint(b.mat, HUE[T2[i]!]!, C.rust, w * 0.7); }
    }
    const out = smooth(seg(t, go, go + 0.7));
    b.g.visible = t > a && s > 0.01 && out < 1;
    b.g.position.set(p[0], p[1] - out * 7, p[2]);
    b.g.rotation.z = rot;
    b.g.scale.setScalar(Math.max(0.001, s));
  });
  return {
    from: 118, to: 162, g,
    focus: (t) => {
      const a = stepAt(t, SEE1), b = stepAt(t, SEE2);
      if (a >= 0 && t < 141) return t > SEE1[a]! + 0.9 ? null : [RX(a), 2.6, 1];
      if (b >= 0 && t < 155) return t > SEE2[b]! + 0.9 ? null : [RX(b), 2.6, 1];
      return track(t, [[127, [SX, 0.8, 1.4]], [128, null], [142, [SX, 0.8, 1.4]], [144, null], [155.4, [SX, 3, 1.4]], [157, null]]);
    },
    update(t) {
      shelf.position.set(-3.5, lerp(-1, 0.34, smooth(seg(t, 118, 119))), 0);
      base.position.set(SX, lerp(-1, 0.34, smooth(seg(t, 118.4, 119.4))), 0);
      run(one, t, SEE1, 119, 146);
      run(two, t, SEE2, 147, 400);
      const second = t > 146.4, see = second ? SEE2 : SEE1, i = Math.max(0, stepAt(t, see));
      pop(hand, t, second ? 148.8 : 127.8, second ? 157 : 142);
      hand.position.set(keys(t, see.map((a, n) => [a - 0.2, RX(n)] as const), 0.45), 3.7 + Math.abs(Math.sin(t * 3)) * 0.25 + (i < 3 ? 0 : 0), 0);
      pop(tag, t, 119.6, 161.6);
      tag.position.set(SX, 0.1, 3.4);
      good.visible = t > 142 && t < 147;
      good.position.set(-3.4, fall(t, 142, 14, 0.6) - 8 * smooth(seg(t, 146, 146.8)), -1.2);
      bad.visible = t > 155.4;
      bad.position.set(-3.4, fall(t, 155.4, 14, 2.2), -2);
    },
  };
}

/* ---------- 5 · the back button ---------- */
const PAGES = [['news', C.plum], ['shoes', C.sage], ['map', C.teal], ['recipe', C.ochre]] as const;
const BACK = [171.6, 175.2];
function browser(k: Kit): Beat {
  const g = new THREE.Group();
  const pages = PAGES.map(([s, c]) => {
    const o = new THREE.Group(), body = k.box(9.6, 6.6, 0.5, C.paper, 0.22), bar = k.box(9.6, 1.5, 0.7, c, 0.22);
    bar.position.y = 2.6;
    const name = k.text(s, 1.4, c === C.plum || c === C.teal ? C.cream : C.ink);
    name.position.set(0, 2.6, 0.42);
    const lines = [0, 1, 2].map((i) => { const l = k.box([5.2, 7.4, 6.2][i]!, 0.5, 0.3, i ? '#e6d2ab' : c, 0.12); l.position.set(-[1.6, 0.5, 1.1][i]!, 0.8 - i * 1.15, 0.3); return l; });
    o.add(body, bar, name, ...lines);
    g.add(o);
    return o;
  });
  const button = k.block(3, 1.9, 1.2, C.rust, '← back', 1.3, C.cream);
  const price = k.plaque('O(1)', 'only the top', C.sage);
  g.add(button.g, price);
  return {
    from: 162, to: 188, g,
    focus: (t) => track(t, [[165.2, [-1, 4, 0]], [166.8, [0, 4, 1]], [168.6, null], [171.6, [6.6, 1.6, 1.4]], [173.4, [0, 5.6, 0]], [175.2, [6.6, 1.6, 1.4]], [177, null]]),
    update(t) {
      const gone = BACK.reduce((n, a) => n + smooth(seg(t, a + 0.2, a + 1.1)), 0);
      pages.forEach((o, i) => {
        const a = 162 + i * 0.7, depth = Math.max(0, 3 - i - gone), off = smooth(clamp(gone - (3 - i)));
        o.visible = t > a && off < 1;
        const come = 1 - outCubic(seg(t, a, a + 0.8));
        o.position.set(-1.6 - depth * 0.95 - off * 4, 3.9 + depth * 0.75 + come * 2 + Math.sin(t * 1.5 - i * 0.6) * 0.05, -depth * 1.7 + come * 13 + off * 13);
        o.rotation.set(0, off * -0.7, 0);
        o.scale.setScalar(Math.max(0.001, 1 - off * 0.6));
      });
      const press = Math.max(0, ...BACK.map((a) => hold(t, a, a + 0.5, 0.2)));
      pop(button.g, t, 168.8, 179.4);
      button.g.position.set(6.8, 1.6, 1 - press * 0.5);
      price.visible = t > 180;
      price.position.set(6.8, fall(t, 180, 14, 0), 0.4);
      price.rotation.y = -0.15;
    },
  };
}

const show = (s: string): Watch => [['done', s]];
const cw = (at: number, line: number, running: string, waiting: string, out?: string): Step => ({ at, line, watch: [['running', running], ['waiting', waiting]], ...(out ? { out } : {}) });
const bw = (c: string, s: string): Watch => [['c', c], ['stack', s]];
const program: Program[] = [
  {
    from: 0, to: 25, file: 'undo.py',
    code: ['done = []', 'done.append("hill")', 'done.append("house")', 'done.append("sun")', 'done.append("oops")', '', 'print("undo", done.pop())', 'print(done)'],
    typing: [{ from: 4.9, to: 7.2, a: 1, b: 5 }, { from: 15.2, to: 16.6, a: 7, b: 8 }],
    steps: [
      { at: 7.4, line: 1, watch: show('empty') },
      ...ACTS.map(([s, a], i): Step => ({ at: a, line: 2 + i, watch: [['done', `${i + 1} step${i ? 's' : ''}`], ['last', s]] })),
      { at: 17.4, line: 7, out: 'undo oops', watch: [['done', '3 steps'], ['last', 'sun']] },
      { at: 20.4, line: 8, out: "['hill', 'house', 'sun']" },
    ],
  },
  {
    from: 25, to: 70, file: 'stack.py',
    code: ['stack = []', '', 'stack.append("A")     # push', 'stack.append("B")', 'stack.append("C")', '', 'print(stack[-1])      # just look', '', 'print(stack.pop())    # take', 'print(stack.pop())', 'print(len(stack), "left")'],
    typing: [{ from: 25.2, to: 26.2, a: 1, b: 1 }, { from: 31.4, to: 33.2, a: 3, b: 5 }, { from: 41, to: 42.4, a: 7, b: 7 }, { from: 46.6, to: 48.8, a: 9, b: 11 }],
    steps: [
      { at: 26.6, line: 1, watch: [['size', '0']] },
      ...CAKES.map((c, i): Step => ({ at: c.on, line: 3 + i, watch: [['size', String(i + 1)], ['top', c.s]] })),
      { at: 43, line: 7, out: 'C', watch: [['size', '3'], ['top', 'C']] },
      { at: 49.4, line: 9, out: 'C', watch: [['size', '2'], ['top', 'B']] },
      { at: 53.4, line: 10, out: 'B', watch: [['size', '1'], ['top', 'A']] },
      { at: 57.6, line: 11, out: '1 left', watch: [['size', '1'], ['top', 'A']] },
      { at: 60, line: 0, in: 'stack += ["B", "C"]', watch: [['size', '3'], ['top', 'C']] },
    ],
  },
  {
    from: 70, to: 118, file: 'dinner.py',
    code: ['def boil():', '    print("water")', '', 'def cook():', '    boil()', '    print("pasta")', '', 'def dinner():', '    cook()', '    print("enjoy!")', '', 'dinner()'],
    typing: [{ from: 70.2, to: 74.8, a: 1, b: 12 }],
    steps: [
      cw(76.4, 12, 'dinner', 'nobody'), cw(79.2, 9, 'cook', 'dinner'), cw(82, 5, 'boil', 'cook, dinner'), cw(84.4, 2, 'boil', 'cook, dinner', 'water'),
      cw(88.6, 5, 'cook', 'dinner'), cw(90.4, 6, 'cook', 'dinner', 'pasta'), cw(94, 9, 'dinner', 'nobody'), cw(95.6, 10, 'dinner', 'nobody', 'enjoy!'), cw(97.8, 12, '-', 'nobody'),
    ],
  },
  {
    from: 118, to: 162, file: 'brackets.py',
    code: ['pair = {")": "(", "]": "[",', '        "}": "{"}', 'def ok(text):', '    stack = []', '    for c in text:', '        if c not in pair:', '            stack.append(c)', '        elif not stack:', '            return False', '        elif stack.pop() != pair[c]:', '            return False', '    return not stack', 'print(ok("{[()]}"))', 'print(ok("{[(])}"))'],
    typing: [{ from: 118.2, to: 126, a: 1, b: 13 }, { from: 145.6, to: 146.6, a: 14, b: 14 }],
    steps: [
      { at: 126.2, line: 13, watch: bw('-', '-') },
      { at: 127.2, line: 4, watch: bw('-', 'empty') },
      { at: SEE1[0]!, line: 7, watch: bw('{', '{') }, { at: SEE1[1]!, line: 7, watch: bw('[', '{ [') }, { at: SEE1[2]!, line: 7, watch: bw('(', '{ [ (') },
      { at: SEE1[3]!, line: 10, watch: bw(')', '{ [') }, { at: SEE1[4]!, line: 10, watch: bw(']', '{') }, { at: SEE1[5]!, line: 10, watch: bw('}', 'empty') },
      { at: 142, line: 12, watch: bw('-', 'empty') },
      { at: 143.2, line: 13, out: 'True' },
      { at: 147.4, line: 14, watch: bw('-', '-') },
      { at: 148.3, line: 4, watch: bw('-', 'empty') },
      { at: SEE2[0]!, line: 7, watch: bw('{', '{') }, { at: SEE2[1]!, line: 7, watch: bw('[', '{ [') }, { at: SEE2[2]!, line: 7, watch: bw('(', '{ [ (') },
      { at: SEE2[3]!, line: 10, watch: bw(']', '{ [') },
      { at: 155.4, line: 11, watch: bw(']', '{ [') },
      { at: 156.8, line: 14, out: 'False' },
    ],
  },
  {
    from: 162, to: 188, file: 'browser.py',
    code: ['back = ["news", "shoes", "map"]', 'here = "recipe"', '', '# press the back button', 'here = back.pop()', 'print("now on:", here)', '', 'here = back.pop()', 'print("now on:", here)'],
    typing: [{ from: 162.2, to: 165, a: 1, b: 2 }, { from: 168.6, to: 171.2, a: 4, b: 9 }],
    steps: [
      { at: 165.2, line: 1, watch: [['back', '3 pages']] },
      { at: 166.8, line: 2, watch: [['back', '3 pages'], ['here', 'recipe']] },
      { at: 171.6, line: 5, watch: [['back', '2 pages'], ['here', 'map']] },
      { at: 173.4, line: 6, out: 'now on: map' },
      { at: 175.2, line: 8, watch: [['back', '1 page'], ['here', 'shoes']] },
      { at: 177, line: 9, out: 'now on: shoes' },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 24.6, 'How does "undo" know?'],
    [25.4, 69.6, 'Only the top counts'],
    [70.4, 117.6, 'Functions wait in a pile'],
    [118.4, 161.6, 'Do the brackets match?'],
    [162.4, 187.4, 'Your back button'],
  ],
  captions: [
    [4.8, 8.6, 'You paint. The app quietly [p:takes notes].'],
    [8.8, 12.9, 'Each action goes [o:on top] of the pile.'],
    [13.1, 17.2, 'Oops! A big red blob. Press undo...'],
    [17.4, 20.2, 'The [r:newest] note comes off first.'],
    [20.4, 24.6, 'Three good strokes are left. What is this pile?'],
    [25.4, 31.2, 'It is a [t:stack], like a pile of pancakes.'],
    [31.4, 35.8, 'Putting one on top is called [t:push].'],
    [36, 40.4, 'In Python, a list and append are enough.'],
    [40.6, 45.8, 'stack[-1] just [p:looks] at the top. Nothing moves.'],
    [46, 49.2, 'Taking the top one off is called [r:pop].'],
    [49.4, 53.2, 'C went on last, and comes off [r:first].'],
    [53.4, 57.4, 'Then B. Then A, the very first one.'],
    [57.6, 60.4, 'Last in, first out: [o:LIFO] for short.'],
    [60.6, 64.6, 'The bottom one? Not before [r:all the others].'],
    [64.8, 69.6, 'Push and pop never move the rest: [s:O(1)].'],
    [70.4, 76, 'Your programs run on a stack too.'],
    [76.4, 79, 'dinner() starts, and lands on the pile.'],
    [79.2, 81.8, 'It needs cook(), so dinner has to [p:wait].'],
    [82, 86.6, 'cook needs boil. Only [o:the top one] runs.'],
    [86.8, 90.2, 'boil is done and leaves. cook [t:wakes up]...'],
    [90.4, 93.8, '...right where it stopped. Pasta!'],
    [94, 97.4, 'And last of all, dinner can finish.'],
    [97.6, 102.8, 'Python calls this pile the [p:call stack].'],
    [103, 110, 'It is how each function finds its [t:way back].'],
    [110.2, 117.6, 'Never-ending calls? The pile grows [r:too high].'],
    [118.4, 122.8, 'Code editors check brackets as you type.'],
    [123, 128.4, 'Each closing one needs [o:the right partner].'],
    [128.6, 134.8, 'Opening bracket? [t:Push] it and move on.'],
    [135, 137.4, 'Closing one? It must fit [s:the top].'],
    [137.6, 141.8, 'A match! Both are gone. And again...'],
    [142, 146.8, 'Nothing is left over: [s:all matched].'],
    [147, 153.4, 'Now two are swapped. Can you spot it?'],
    [153.6, 156.6, '] comes, but ( is on top. [r:No match]!'],
    [156.8, 161.6, 'One look at the top is all it takes.'],
    [162.4, 168.4, 'Every page you visit goes on a stack.'],
    [168.6, 173.2, 'Press back: the [r:top page] slides away.'],
    [173.4, 179.6, 'Below it waits [t:the one before]. Of course!'],
    [179.8, 183.4, 'Undo, back, calls: always [s:the last first].'],
    [183.6, 187.4, 'Next: items that can live [o:anywhere].'],
  ],
  shots: [
    [0, 0, 0.6, 4.9, 0, -24, 9, 36, 1.17],
    [6, 0, 0.6, 4.9, 0, -14, 12, 36, 1.17],
    [15, 0, 0.6, 4.9, 0, 10, 14, 36, 1.17],
    [24.4, 0, 0.6, 4.6, 0, 22, 12, 36, 1.17],
    [26.8, 1, 0, 3.6, 0, 22, 18, 30, 1.1],
    [40, 1, 0, 3.8, 0, 4, 14, 31, 1.1],
    [50, 1, 0, 3.8, 0, -12, 18, 32, 1.1],
    [60, 1, 0.2, 3.6, 0, 6, 13, 31, 1.1],
    [69.4, 1, 0.8, 3.6, 0, 16, 18, 32, 1.1],
    [71.9, 2, 0.4, 4.3, 0, 22, 15, 35, 1.1],
    [84, 2, 0.4, 4.3, 0, 4, 12, 34, 1.1],
    [96, 2, 0.4, 4.2, 0, -14, 16, 34, 1.1],
    [108, 2, 0.4, 4.2, 0, 8, 19, 34, 1.1],
    [117.4, 2, 0.4, 4.2, 0, 20, 15, 35, 1.1],
    [119.9, 3, -0.4, 4, 0, 18, 16, 38, 1.05],
    [131, 3, -0.4, 4.1, 0, 4, 14, 37, 1.05],
    [141, 3, -0.4, 4.1, 0, -10, 16, 37, 1.05],
    [152, 3, -0.4, 4.1, 0, 6, 15, 37, 1.05],
    [161.4, 3, -0.4, 4, 0, 16, 17, 38, 1.05],
    [163.6, 4, 0.4, 4.4, 0, 24, 13, 35, 1.15],
    [174, 4, 0.4, 4.2, 0, 10, 16, 34, 1.15],
    [188, 4, 0.4, 4, 0, -10, 13, 34, 1.15],
  ],
  build: (ctx) => playBeats(ctx, [painting, pancakes, calls, brackets, browser]),
};
