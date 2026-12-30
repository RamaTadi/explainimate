import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { bounce, C, clamp, hold, lerp, outBack, seg, smooth, stepAt } from '../../ease';
import { arc, col, hop, pop, type Kit, type V3 } from '../../kit';
import { flip, row } from '../../pieces';
import type { Program, SegmentScene, Step } from '../../segment';
import { board } from '../dynamic-programming/props';

const COIN: Record<number, { c: string; r: number; ink: string }> = { 1: { c: C.rust, r: 0.78, ink: C.cream }, 3: { c: C.sage, r: 0.98, ink: C.ink }, 4: { c: C.ochre, r: 1.15, ink: C.ink } };
/** A clay coin standing on its edge, number to the front. Origin is its centre. */
function coin(k: Kit, v: number, scale = 1) {
  const { c, r, ink } = COIN[v]!, g = new THREE.Group(), R = r * scale;
  const m = k.mesh(k.geo(`coin${R}`, () => new THREE.CylinderGeometry(R, R, 0.42, 40).rotateX(Math.PI / 2)), c);
  const rim = k.mesh(k.geo(`rim${R}`, () => new THREE.TorusGeometry(R * 0.86, 0.07, 8, 40)), c, false);
  rim.position.z = 0.21;
  const n = k.text(String(v), R * 1.75, ink);
  n.position.z = 0.27;
  g.add(m, rim, n);
  return { g, mat: m.material, r: R };
}

/* ---------- 1 · the change machine ---------- */
const OUT = [{ v: 4, at: 9.6, x: 0.6 }, { v: 1, at: 11.4, x: 3 }, { v: 1, at: 13.2, x: 5 }], GOOD = [{ v: 3, at: 18.4, x: 0.8 }, { v: 3, at: 19.4, x: 3.4 }];
function machine(k: Kit): Beat {
  const g = new THREE.Group();
  const M = new THREE.Group(), body = k.box(5, 8.4, 3.4, C.teal, 0.4), face = k.box(3.9, 2, 0.4, C.deep, 0.2), hole = k.box(2.6, 1.2, 0.4, C.ink, 0.2);
  body.position.y = 4.2; face.position.set(0, 6.4, 1.7); hole.position.set(0, 2.2, 1.7);
  const say = flip(k, ['pay 6', 'pay 2', 'pay 1', 'done'], 1.5, C.cream);
  say.g.position.set(0, 6.4, 1.97);
  const knobs = [1, 3, 4].map((v, i) => { const c = coin(k, v, 0.62); c.g.position.set((i - 1) * 1.45, 4.3, 1.9); M.add(c.g); return c; });
  M.add(body, face, hole, say.g);
  M.position.set(-6.2, 0, -0.6);
  const top = k.box(9.8, 0.7, 2.6, C.deep, 0.2), low = k.box(9.8, 0.7, 2.6, C.cream, 0.2);
  g.add(M, top, low);
  const legs = [-1.4, 7.4].map((x) => { const l = k.box(0.45, 4.2, 0.45, C.deep, 0.15); l.position.set(x, 2, -2); g.add(l); return l; });
  const make = (o: { v: number; at: number; x: number }, y: number, z: number) => { const c = coin(k, o.v); g.add(c.g); return { ...o, ...c, to: [o.x, y + c.r, z] as V3 }; };
  const a = OUT.map((o) => make(o, 4.75, -2)), b = GOOD.map((o) => make(o, 0.95, 2.6));
  const three = k.tag('3 coins', 1.5, C.rust), two = k.tag('2 coins', 1.5, C.sage);
  three.position.set(3, 8.4, -2); two.position.set(6.6, 2.1, 3);
  g.add(three, two);
  return {
    from: 0, to: 26, g,
    focus: (t) => track(t, [[7.8, [-6.2, 6.6, 1.6]], [9, null], ...a.map((o): [number, V3] => [o.at, [-6.2, 2.4, 1.8]]), [15, [3, 6, -1.4]], [16.4, null], [19.4, [2.2, 2, 3]], [21, null]]),
    update(t) {
      M.position.y = lerp(-9, 0, outBack(seg(t, 0.3, 1.3)));
      M.rotation.y = 0.24 + Math.sin(t * 1.1) * 0.03;
      say.show(t < 9.7 ? 'pay 6' : t < 11.5 ? 'pay 2' : t < 13.3 ? 'pay 1' : t < 17 ? 'done' : t < 19.9 ? 'pay 6' : 'done');
      knobs.forEach((c, i) => { c.g.rotation.y = Math.sin(t * 1.4 - i * 0.7) * 0.35; const on = [...a, ...b].reduce((m, o) => Math.max(m, o.v === [1, 3, 4][i] ? hold(t, o.at - 0.4, o.at + 0.6, 0.25) : 0), 0); c.g.scale.setScalar(1 + on * 0.3); });
      top.position.set(3, lerp(-2, 4.4, smooth(seg(t, 1.4, 2.4))), -2);
      legs.forEach((l) => { l.position.y = top.position.y - 2.4; });
      low.position.set(3, lerp(-1.5, 0.6, smooth(seg(t, 16.6, 17.6))), 2.6);
      [...a, ...b].forEach((c) => {
        const p = smooth(seg(t, c.at, c.at + 1));
        c.g.visible = t > c.at;
        hop(c.g, [-5.4, 2.4, 1.9], c.to, p, 1.6);
        c.g.rotation.z = (1 - p) * 5;
        c.g.rotation.y = p >= 1 ? Math.sin(t * 1.3 + c.x) * 0.16 : 0;
        c.g.scale.setScalar(lerp(0.4, 1, p));
      });
      pop(three, t, 15, 25.6); pop(two, t, 20.4, 25.6);
    },
  };
}

/* ---------- 2 · which coin goes last? ---------- */
const LAST = [{ v: 1, left: 5, pay: [4, 1], at: 38 }, { v: 3, left: 3, pay: [3], at: 41.4 }, { v: 4, left: 2, pay: [1, 1], at: 44.8 }];
function lastCoin(k: Kit): Beat {
  const g = new THREE.Group();
  const goal = k.block(5, 1.9, 1.6, C.teal, 'pay 6', 1.7, C.cream);
  g.add(goal.g);
  const cols = LAST.map((o, i) => {
    const x = (i - 1) * 6.4;
    const tb = k.tube(new THREE.QuadraticBezierCurve3(new THREE.Vector3((i - 1) * 1.8, 8.2, 0), new THREE.Vector3(x * 0.95, 7.8, 0), new THREE.Vector3(x, 5.2, 0)), C.plum, 0.14);
    const c = coin(k, o.v, 0.95), left = k.block(4.6, 1.6, 1.5, C.cream, `${o.left} left`, 1.4), small = o.pay.map((v) => coin(k, v, 0.72)), n = k.tag(`${o.pay.length} coin${o.pay.length > 1 ? 's' : ''}`, 1.4, i === 1 ? C.sage : C.rust);
    g.add(tb.mesh, tb.tip, c.g, left.g, n, ...small.map((s) => s.g));
    return { ...o, x, tb, c, leftB: left, small, n };
  });
  const sum = k.tag('1 + 1 = 2', 1.6, C.sage);
  sum.position.set(6.6, 9.4, 0.5);
  g.add(sum);
  return {
    from: 26, to: 62, g,
    focus: (t) => track(t, [[27, null], ...LAST.map((o, i): [number, V3] => [o.at, [(i - 1) * 6.4, 3.4, 1]]), [48.4, [0, 3.6, 1]], [50, null], [51, [1.4, 9.2, 1]], [53, null]]),
    update(t) {
      goal.g.visible = t > 26.2;
      goal.g.position.set(0, lerp(16, 9.2, bounce(seg(t, 26.2, 27))) + Math.sin(t * 1.8) * 0.06, 0);
      const win = smooth(seg(t, 48.4, 49.2));
      goal.mat.color.copy(col(C.teal)).lerp(col(C.sage), seg(t, 51, 51.6));
      cols.forEach((o, i) => {
        const a = 30.2 + i * 1.1;
        o.tb.draw(smooth(seg(t, a, a + 0.9)));
        pop(o.c.g, t, a + 0.3);
        o.c.g.position.set(o.x + (i === 1 ? 1.5 : i ? 1.35 : -1.35), 6.9 + Math.sin(t * 1.6 + i) * 0.08, 0.6);
        o.c.g.rotation.y = Math.sin(t * 1.4 + i) * 0.25;
        pop(o.leftB.g, t, 34 + i * 0.7);
        const best = i === 1 ? win : 0;
        o.leftB.g.position.set(o.x, 4 + best * 0.3, 0);
        o.leftB.mat.color.copy(col(C.cream)).lerp(col(i === 1 ? C.sage : C.stone), win * 0.85);
        o.small.forEach((s, j) => {
          const b = o.at + 0.2 + j * 0.35, q = seg(t, b, b + 0.8);
          s.g.visible = q > 0;
          s.g.position.set(o.x + (j - (o.small.length - 1) / 2) * 1.75, s.r + 0.05 + (1 - q) * 0.6, lerp(16, 1.2, smooth(q)));
          s.g.rotation.z = (1 - smooth(q)) * 6;
        });
        pop(o.n, t, o.at + 1.2, 61.6);
        o.n.position.set(o.x + (i === 2 ? -0.2 : 0), 2.35 + best * 0.1, 1.8);
      });
      pop(sum, t, 51.4, 61.6);
    },
  };
}

/* ---------- 3 · fill the row of amounts ---------- */
const COINS = [1, 3, 4], BEST = [0, 99, 99, 99, 99, 99, 99];
const TRY: { a: number; c: number; src: number; now: number; at: number }[] = [];
{
  let at = 72;
  for (let a = 1; a <= 6; a++) for (const c of COINS) if (c <= a) {
    const n = BEST[a - c]! + 1;
    BEST[a] = Math.min(BEST[a]!, n);
    TRY.push({ a, c, src: n, now: BEST[a]!, at });
    at += TRY.length <= 4 ? 2.4 : 1.7;
  }
}
const TRY_AT = TRY.map((o) => o.at), DONE = TRY_AT[TRY_AT.length - 1]! + 1.9;
const PAY: number[][] = [[], [1], [1, 1], [3], [4], [4, 1], [3, 3]];
function table(k: Kit): Beat {
  const g = new THREE.Group();
  const line = row(k, BEST.map(() => ''), { color: C.cream });
  const { X } = line, vals = BEST.map((v, i) => { const f = flip(k, i ? ['99', '2', '1'] : ['0'], 1.9, C.ink, 1.7); f.g.position.z = 1.07; line.cells[i]!.g.add(f.g); return f; });
  g.add(line.g);
  const arrows = COINS.map((c) => { const o = new THREE.Group(), tb = k.tube(arc([-c * 2.2, 3.7, 0], [0, 3.95, 0], 1.3 + c * 0.55), COIN[c]!.c, 0.15), m = coin(k, c, 0.8); m.g.position.set(-c * 1.1, 5.05 + c * 0.42, 0.4); o.add(tb.mesh, tb.tip, m.g); g.add(o); return { c, o, tb, m }; });
  const pay = PAY.map((p, a) => p.map((v, j) => { const c = coin(k, v, 0.62); g.add(c.g); return { ...c, a, j, n: p.length }; })).flat();
  const amount = k.tag('amount to pay', 1.4, C.plum), few = k.tag('fewest coins', 1.4, C.teal), none = k.tag('99 = nothing yet', 1.4, C.rust);
  amount.position.set(0, 0.6, 5.6); few.position.set(0, 5.4, 0); none.position.set(0, 5.4, 0);
  const verdict = k.plaque('O(n×c)', 'n boxes, c coins', C.sage);
  verdict.rotation.y = -0.1;
  const work = k.tag('6 boxes, 3 coins: 18 looks at most', 1.35, C.plum);
  work.position.set(0.6, 8.5, 0);
  g.add(amount, few, none, verdict, work);
  const firstAt = PAY.map((_, a) => { const l = TRY.filter((o) => o.a === a && o.now === BEST[a]); return a ? l[0]!.at : 0; });
  return {
    from: 62, to: 116, g,
    focus: (t) => { const i = stepAt(t, TRY_AT); return i >= 0 && t < DONE ? (t < TRY_AT[i]! + 0.8 ? [X(TRY[i]!.a - TRY[i]!.c), 3.2, 1] : [X(TRY[i]!.a), 3.2, 1]) : track(t, [[67.4, [X(0), 3.2, 1]], [69, null], [DONE, [X(0), 3.2, 1]], [DONE + 1.9, [X(6), 3.2, 1]], [DONE + 3.4, null]]); },
    update(t) {
      const i = stepAt(t, TRY_AT), cur = t < DONE ? TRY[i] : undefined, done = seg(t, DONE, DONE + 0.5);
      line.render(t, 63.6, {
        lift: (n) => (cur?.a === n ? 0.25 : 0) + Math.sin(t * 1.6 - n * 0.5) * 0.03 + (n === 6 ? hold(t, DONE + 1.9, 115, 0.4) * 0.4 : 0),
        tint: (n) => {
          if (n === 6 && t > DONE + 1.9) return [C.sage, 0.9];
          if (cur?.a === n) return [C.teal, 0.8];
          if (cur && cur.a - cur.c === n) return [COIN[cur.c]!.c, 0.7];
          return n === 0 || t > (TRY.filter((o) => o.a === n).pop()?.at ?? 0) + 1 ? [C.ochre, 0.75 + done * 0.1] : [C.stone, 0.6];
        },
      });
      vals.forEach((v, n) => {
        const last = TRY.filter((o) => o.a === n && t >= o.at + 0.9).pop();
        v.show(n === 0 ? '0' : last ? String(last.now) : '99');
        v.g.scale.setScalar(1 + (last ? 0.25 * Math.sin(Math.PI * seg(t, last.at + 0.9, last.at + 1.4)) : 0));
      });
      arrows.forEach((r) => {
        const on = cur?.c === r.c, end = i + 1 < TRY.length ? TRY_AT[i + 1]! : DONE;
        r.o.position.x = on ? X(cur!.a) : 0;
        r.tb.draw(on ? smooth(seg(t, cur!.at, cur!.at + 0.75)) * (t > end - 0.12 ? 0 : 1) : 0);
        if (on) pop(r.m.g, t, cur!.at + 0.1, end, 0.4); else r.m.g.visible = false;
        r.m.g.rotation.y = Math.sin(t * 2) * 0.2;
      });
      pay.forEach((c) => {
        const q = smooth(seg(t, firstAt[c.a]! + 1 + c.j * 0.2, firstAt[c.a]! + 1.7 + c.j * 0.2));
        c.g.visible = q > 0.01;
        c.g.position.set(X(c.a) + (c.j - (c.n - 1) / 2) * 0.72, c.r + 0.06, lerp(14, 4 + c.j * 0.3, q));
        c.g.rotation.z = (1 - q) * 5 + Math.sin(t * 1.5 + c.a) * 0.06;
      });
      pop(amount, t, 65.8, 70.6); pop(few, t, 67.4, 69.3); pop(none, t, 69.4, 71.6);
      verdict.visible = t > 106.4;
      verdict.position.set(X(1), lerp(13, 3.2, bounce(seg(t, 106.4, 107.2))), -1.8);
      pop(work, t, 103.8, 115.6);
    },
  };
}

/* ---------- 4 · take it or skip it ---------- */
const GEMS = [6, 2, 1, 7, 4], TOP = [6, 6, 7, 13, 13], TURN = [132, 137, 142];
function chests(k: Kit): Beat {
  const g = new THREE.Group(), P = 3.75, X = (i: number) => (i - 2) * P, BZ = 5.2, UPY = 1.7;
  const box = GEMS.map((v, i) => {
    const o = new THREE.Group(), b = k.box(2.9, 1.9, 2.2, C.ochre, 0.18), lid = new THREE.Group(), l = k.box(3, 0.8, 2.3, C.rust, 0.3), lock = k.box(0.6, 0.6, 0.2, C.deep, 0.08);
    b.position.y = 0.95; l.position.set(0, 0.35, 1.1); lock.position.set(0, 0, 2.3); lid.position.set(0, 1.9, -1.1);
    lid.add(l, lock);
    const n = k.text(String(v), 1.7); n.position.set(0, 0.85, 1.17);
    const gem = k.mesh(k.geo('gem', () => new THREE.OctahedronGeometry(0.75)), C.teal, true, 0.25);
    o.add(b, lid, n, gem);
    o.position.x = X(i);
    g.add(o);
    return { o, b, l, lid, gem };
  });
  const shelf = k.box(5 * P + 0.2, 0.9, 2.2, C.deep, 0.25), plinth = k.box(5 * P + 0.4, UPY, 3, C.cream, 0.25);
  g.add(shelf, plinth);
  const tiles = TOP.map((v, i) => { const b = k.block(2.3, 1.6, 1.5, C.teal, String(v), 1.55, C.cream); b.g.position.set(X(i), 1.7, BZ); g.add(b.g); return b; });
  const lab = k.tag('best so far', 1.3, C.teal);
  lab.position.set(X(3.5), 1.9, BZ + 0.4);
  const mk = (n: number, c: string, h: number) => { const o = new THREE.Group(), tb = k.tube(arc([-n * P + 0.3, 2.7, BZ], [-0.2, 2.85, BZ], h), c, 0.14); o.add(tb.mesh, tb.tip); g.add(o); return { o, tb }; };
  const take = mk(2, C.rust, 2.2), skip = mk(1, C.plum, 1.1);
  const says = TURN.map((_, j) => { const i = j + 2, a = k.tag(`take: ${TOP[i - 2]} + ${GEMS[i]} = ${TOP[i - 2]! + GEMS[i]!}`, 1.4, C.rust), b = k.tag(`skip: ${TOP[i - 1]}`, 1.4, C.plum); a.position.set(-3.6, 8.7, 0); b.position.set(4.6, 8.7, 0); g.add(a, b); return { a, b }; });
  const total = board(k, 5.6, 1.9, C.sage, ['6 gems', '13 gems'], 1.6, C.ink);
  g.add(total.g);
  return {
    from: 116, to: 158, g,
    focus: (t) => {
      const j = stepAt(t, TURN);
      if (j >= 0 && t < 147) { const u = t - TURN[j]!, i = j + 2; return u < 1.5 ? [X(i - 2), 2, BZ + 0.8] : u < 3 ? [X(i - 1), 2, BZ + 0.8] : u < 4.6 ? [X(i), 2, BZ + 0.8] : null; }
      return track(t, [[120, [X(0), 3, 1.4]], [122, null], [128.4, [X(0), 2, BZ + 0.8]], [130, null], [147.4, [X(4), 2, BZ + 0.8]], [149, null]]);
    },
    update(t) {
      const j = stepAt(t, TURN), i = j + 2, u = j >= 0 ? t - TURN[j]! : -1;
      const demo = hold(t, 122.4, 127.4, 0.5), end = t > 149.4;
      box.forEach((b, n) => {
        const s = outBack(seg(t, 116.3 + n * 0.25, 117 + n * 0.25));
        b.o.visible = s > 0.01; b.o.scale.setScalar(Math.max(0.001, s));
        const open = Math.max(n === 1 ? demo : 0, end && n === 0 ? smooth(seg(t, 149.6, 150.4)) : 0, end && n === 3 ? smooth(seg(t, 150.8, 151.6)) : 0);
        const lock = Math.max(n === 0 || n === 2 ? hold(t, 123.6, 127.4, 0.3) : 0, end && n !== 0 && n !== 3 ? smooth(seg(t, n === 1 ? 150 : 151.2, n === 1 ? 150.5 : 151.7)) : 0);
        const look = u >= 0 && u < 4.6 && i === n && t < 147 ? 1 : 0;
        b.o.rotation.z = Math.sin(t * 34) * 0.03 * hold(t, 123.6, 124.6, 0.2) * (n === 0 || n === 2 ? 1 : 0);
        b.o.position.y = UPY + look * 0.3 * smooth(clamp(u * 2)) + Math.sin(t * 1.5 + n) * 0.02;
        b.lid.rotation.x = -open * 1.25;
        b.b.material.color.copy(col(C.ochre)).lerp(col(C.stone), lock * 0.8);
        b.l.material.color.copy(col(C.rust)).lerp(col(C.stone), lock * 0.8);
        b.gem.visible = open > 0.05;
        b.gem.scale.setScalar(Math.max(0.001, open));
        b.gem.position.set(0, 1.6 + open * 1.9 + Math.sin(t * 2.4 + n) * 0.1, 0);
        b.gem.rotation.y = t * 1.6;
      });
      plinth.position.set(0, lerp(-1.4, UPY / 2, smooth(seg(t, 114.8, 115.9))), 0);
      shelf.position.set(0, lerp(-1, 0.45, smooth(seg(t, 127.2, 128.2))), BZ);
      tiles.forEach((b, n) => {
        const a = n < 2 ? 128.4 + n * 0.5 : TURN[n - 2]! + 3;
        pop(b.g, t, a);
        const src = u >= 0 && t < 147 && ((n === i - 2 && u < 3) || (n === i - 1 && u > 1.4 && u < 3)) ? 1 : 0;
        b.g.position.y = 1.7 + src * 0.25 + Math.sin(t * 1.6 + n) * 0.02;
        b.mat.color.copy(col(C.teal)).lerp(col(C.sage), n === 4 ? seg(t, 147.4, 148) : 0);
      });
      pop(lab, t, 129.4, 131.8);
      const x = j >= 0 ? X(i) : 0;
      take.o.position.x = skip.o.position.x = x;
      take.tb.draw(u >= 0 && u < 4.4 && t < 147 ? smooth(seg(u, 0, 0.9)) : 0);
      skip.tb.draw(u >= 1.5 && u < 4.4 && t < 147 ? smooth(seg(u, 1.5, 2.2)) : 0);
      says.forEach((s, n) => {
        const a = TURN[n]!, w = n === 2 ? 'b' : 'a';
        pop(s.a, t, a + 0.4, a + (w === 'a' ? 4.7 : 3.6)); pop(s.b, t, a + 1.8, a + (w === 'b' ? 4.7 : 3.6));
      });
      total.show(t < 150.9 ? '6 gems' : '13 gems');
      total.g.visible = t > 149.7;
      total.g.position.set(0, lerp(15, 9, bounce(seg(t, 149.7, 150.4))) + Math.sin(t * 2) * 0.06, -0.6);
    },
  };
}

/* ---------- 5 · now here, or no where? ---------- */
const TEXT = 'nowhere', HIT = [{ w: 'no', at: 0, end: 2, t: 166 }, { w: 'now', at: 0, end: 3, t: 169 }, { w: 'here', at: 3, end: 7, t: 172.4 }, { w: 'where', at: 2, end: 7, t: 175.4 }];
function letters(k: Kit): Beat {
  const g = new THREE.Group(), P = 2.3, X = (i: number) => (i - 3) * P, E = (e: number) => (e - 3.5) * P;
  const blocks = [...TEXT].map((s) => { const b = k.block(2.1, 2.5, 1.9, C.ochre, s, 2.3); g.add(b.g); return b; });
  const stones = Array.from({ length: 8 }, (_, e) => {
    const o = new THREE.Group(), b = k.ball(0.85, C.stone), f = flip(k, e === 7 ? ['0', '1', '2'] : ['0', '1'], 1.5, C.ink);
    b.scale.set(1, 0.95, 0.6); f.g.position.z = 0.62;
    o.add(b, f.g); g.add(o);
    return { o, b, f };
  });
  const jumps = HIT.map((h, i) => { const tb = k.tube(arc([E(h.at), 2, 3.4], [E(h.end) - (i === 3 ? 0.3 : 0), 2.1, 3.4], 1.6 + (h.end - h.at) * 0.28), [C.teal, C.plum, C.plum, C.teal][i]!, 0.13); g.add(tb.mesh, tb.tip); return tb; });
  const a = k.tag('now here', 1.7, C.plum), b = k.tag('no where', 1.7, C.teal);
  g.add(a, b);
  a.position.set(0, 8.9, 0); b.position.set(0, 8.9, 0);
  return {
    from: 158, to: 194, g,
    focus: (t) => { const i = stepAt(t, HIT.map((h) => h.t)); return i >= 0 && t < 178 ? [E(HIT[i]!.end), 1.1, 4] : track(t, [[162.6, [X(0), 6, 1]], [164.4, [E(0), 1.1, 4]], [166, null], [178.4, [E(7), 1.1, 4]], [180, null]]); },
    update(t) {
      const cyc = t < 180.4 ? -1 : Math.floor((t - 180.4) / 3) % 2, cu = t < 180.4 ? 0 : hold((t - 180.4) % 3, 0, 3, 0.6);
      blocks.forEach((o, i) => {
        const s = 158.4 + i * 0.18, hit = HIT.reduce((m, h) => m + (i >= h.at && i < h.end ? hold(t, h.t, h.t + 2.6, 0.35) : 0), 0), cut = cyc === 0 ? 3 : 2;
        const gap = cyc >= 0 ? cu * (i < cut ? -0.75 : 0.75) : 0;
        o.g.visible = t > s;
        o.g.position.set(X(i) + gap, lerp(14, 5.4, bounce(seg(t, s, s + 0.8))) + hit * 0.45 + Math.sin(t * 1.7 - i * 0.5) * 0.06, 0);
        o.mat.color.copy(col(C.ochre)).lerp(col(C.sage), clamp(hit) * 0.85);
        if (cyc >= 0) o.mat.color.lerp(col(i < cut ? C.blush : '#7fc0b4'), cu * 0.9);
      });
      stones.forEach((s, e) => {
        pop(s.o, t, 164.4 + e * 0.12);
        const v = e === 0 ? 1 : HIT.filter((h) => h.end === e && t >= h.t + 0.9).length;
        s.o.position.set(E(e), 0.95, 3.4);
        s.f.show(String(v));
        const last = HIT.filter((h) => h.end === e && t >= h.t + 0.9).pop();
        s.o.position.y += last ? 0.5 * Math.sin(Math.PI * seg(t, last.t + 0.9, last.t + 1.5)) : 0;
        s.b.material.color.copy(col(C.cream)).lerp(col(C.sage), v ? 0.9 : 0);
      });
      jumps.forEach((j, i) => j.draw(t > HIT[i]!.t + 2.6 ? 0 : smooth(seg(t, HIT[i]!.t + 0.1, HIT[i]!.t + 0.9))));
      const show = (o: THREE.Object3D, w: number) => { const p = cyc === w ? cu : 0; o.visible = p > 0.02; o.scale.setScalar(Math.max(0.001, p)); };
      show(a, 0); show(b, 1);
    },
  };
}

const program: Program[] = [
  {
    from: 0, to: 26, file: 'change.py',
    code: ['coins = [4, 3, 1]', 'left = 6', 'used = []', '', '# greedy: biggest coin first', 'for c in coins:', '    while left >= c:', '        left -= c', '        used.append(c)', 'print(used)', 'print(3 + 3, "with 2 coins")'],
    typing: [{ from: 4.9, to: 7.6, a: 1, b: 10 }, { from: 17, to: 18.2, a: 11, b: 11 }],
    steps: [
      { at: 7.8, line: 2, watch: [['left', '6'], ['used', '0']] },
      { at: 9.6, line: 8, watch: [['c', '4'], ['left', '2'], ['used', '1']] },
      { at: 11.4, line: 8, watch: [['c', '1'], ['left', '1'], ['used', '2']] },
      { at: 13.2, line: 8, watch: [['c', '1'], ['left', '0'], ['used', '3']] },
      { at: 15, line: 10, out: '[4, 1, 1]', watch: [['left', '0'], ['used', '3']] },
      { at: 19.4, line: 11, out: '6 with 2 coins', watch: [['greedy', '3'], ['better', '2']] },
    ],
  },
  {
    from: 26, to: 62, file: 'last_coin.py',
    code: ['# pay 6: which coin goes last?', '# a 1 leaves 5, paid as 4 + 1', 'pay_5 = 2', '# a 3 leaves 3, paid as 3', 'pay_3 = 1', '# a 4 leaves 2, paid as 1 + 1', 'pay_2 = 2', '', 'best = min(pay_5, pay_3, pay_2)', 'print(best + 1, "coins")'],
    typing: [{ from: 30.2, to: 36, a: 1, b: 7 }, { from: 46.6, to: 48.2, a: 9, b: 10 }],
    steps: [
      { at: 38, line: 3, watch: [['pay_5', '2']] },
      { at: 41.4, line: 5, watch: [['pay_5', '2'], ['pay_3', '1']] },
      { at: 44.8, line: 7, watch: [['pay_5', '2'], ['pay_3', '1'], ['pay_2', '2']] },
      { at: 48.4, line: 9, watch: [['best', '1']] },
      { at: 51, line: 10, out: '2 coins', watch: [['best', '1'], ['pay 6', '2']] },
    ],
  },
  {
    from: 62, to: 116, file: 'fewest.py',
    code: ['coins = [1, 3, 4]', 'best = [0] + [99] * 6', '', 'for a in range(1, 7):', '    for c in coins:', '        if c > a:', '            continue', '        new = best[a - c] + 1', '        best[a] = min(best[a], new)', '', 'print(best)', 'print(best[6], "coins")'],
    typing: [{ from: 62.2, to: 66.4, a: 1, b: 12 }],
    steps: [
      { at: 67.4, line: 2, watch: [['best[0]', '0'], ['others', '99']] },
      ...TRY.flatMap((o): Step[] => [
        { at: o.at, line: 8, watch: [['a', String(o.a)], ['c', String(o.c)], ['new', String(o.src)]] },
        { at: o.at + 0.85, line: 9, watch: [['a', String(o.a)], ['c', String(o.c)], [`best[${o.a}]`, String(o.now)]] },
      ]),
      { at: DONE, line: 11, out: `[${BEST.join(', ')}]`, watch: [['best[5]', '2'], ['best[6]', '2']] },
      { at: DONE + 1.9, line: 12, out: '2 coins', watch: [['best[6]', '2']] },
    ],
  },
  {
    from: 116, to: 158, file: 'chests.py',
    code: ['# open one: its neighbours lock', 'gems = [6, 2, 1, 7, 4]', 'best = [6, 6]', '', 'for i in range(2, 5):', '    take = best[i - 2] + gems[i]', '    skip = best[i - 1]', '    best.append(max(take, skip))', '', 'print(best)', 'print(best[-1], "gems")'],
    typing: [{ from: 116.2, to: 119.8, a: 1, b: 11 }],
    steps: [
      { at: 120, line: 2, watch: [['chests', '5']] },
      { at: 128.4, line: 3, watch: [['best[0]', '6'], ['best[1]', '6']] },
      ...TURN.flatMap((a, j): Step[] => {
        const i = j + 2, tk = TOP[i - 2]! + GEMS[i]!;
        return [{ at: a, line: 6, watch: [['i', String(i)], ['take', String(tk)]] }, { at: a + 1.5, line: 7, watch: [['i', String(i)], ['take', String(tk)], ['skip', String(TOP[i - 1]!)]] }, { at: a + 3, line: 8, watch: [['take', String(tk)], ['skip', String(TOP[i - 1]!)], [`best[${i}]`, String(TOP[i]!)]] }];
      }),
      { at: 147.4, line: 10, out: `[${TOP.join(', ')}]`, watch: [['best[4]', '13']] },
      { at: 149.4, line: 11, out: '13 gems', watch: [['open', '0 and 3'], ['gems', '6 + 7']] },
    ],
  },
  {
    from: 158, to: 194, file: 'no_spaces.py',
    code: ['text = "nowhere"', 'words = "no now here where".split()', 'ways = [1] + [0] * 7', '', 'for end in range(1, 8):', '    for w in words:', '        at = end - len(w)', '        if text[:end].endswith(w):', '            ways[end] += ways[at]', '', 'print(ways[7], "ways to read it")'],
    typing: [{ from: 158.2, to: 162.4, a: 1, b: 11 }],
    steps: [
      { at: 162.6, line: 2, watch: [['words', '4']] },
      { at: 164.4, line: 3, watch: [['words', '4'], ['ways[0]', '1']] },
      ...HIT.map((h, i): Step => ({ at: h.t, line: 9, watch: [['w', h.w], ['at', String(h.at)], [`ways[${h.end}]`, i === 3 ? '2' : '1']] })),
      { at: 178.4, line: 11, out: '2 ways to read it', watch: [['ways[7]', '2']] },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 25.6, 'The fewest coins'],
    [26.4, 61.6, 'Which coin goes last?'],
    [62.4, 103.4, 'Fill the row, left to right'],
    [103.8, 115.6, 'What does it cost?'],
    [116.4, 157.6, 'Take it or skip it?'],
    [158.4, 193.4, 'Words without spaces'],
  ],
  captions: [
    [4.8, 9.4, 'A machine must give back 6. Coins: 1, 3 and 4.'],
    [9.6, 14.8, 'It grabs the [o:biggest coin] that fits, each time.'],
    [15, 18.2, '4 + 1 + 1. That is [r:3 coins].'],
    [18.4, 21.4, 'But 3 + 3 needs only [s:2 coins]!'],
    [21.6, 25.6, 'Grabbing the biggest can miss the best.'],
    [26.4, 30, 'So let us ask a cleverer question.'],
    [30.2, 33.8, 'The last coin must be a [r:1], a [s:3] or a [o:4].'],
    [34, 37.8, 'Take it away, and a [p:smaller sum] is left.'],
    [38, 41.2, '5 left? 4 + 1 pays it: 2 coins.'],
    [41.4, 44.6, '3 left? [s:One coin] does it.'],
    [44.8, 48.2, '2 left? That takes 1 + 1.'],
    [48.4, 52.8, 'Pick the [s:smallest], then add the last coin.'],
    [53, 57.2, 'This rule is called a [p:recurrence]:'],
    [57.4, 61.6, 'a big answer made from smaller answers.'],
    [62.4, 67, 'Now one box for [p:every amount], from 0 to 6.'],
    [67.2, 71.8, 'Paying 0 takes 0 coins. The rest: not known yet.'],
    [72, 76.6, 'Pay 1: look back 1 box, then [r:add 1 coin].'],
    [76.8, 81.4, 'Pay 3: two coins fit, so we try [t:both].'],
    [81.6, 86.6, 'Pay 4: three tries. Keep the [s:smallest].'],
    [86.8, 91.6, 'Pay 5: all the answers it needs are ready.'],
    [91.8, DONE - 0.1, 'Pay 6: look back 1, 3 and 4 boxes.'],
    [DONE, 103.4, '3 + 3 it is: [s:2 coins]. Greedy missed that.'],
    [103.8, 109.4, 'Each box tries each coin once. That is all.'],
    [109.6, 115.6, 'n boxes times c coins: [s:O(n × c)].'],
    [116.4, 121.8, 'New puzzle: a game with 5 [o:treasure chests].'],
    [122, 127.4, 'Open one, and its neighbours [r:lock forever].'],
    [127.6, 131.8, 'So note the [t:best result so far] at each chest.'],
    [132, 136.8, '[r:Take] it: its gems plus the best from 2 back.'],
    [137, 141.8, '[p:Skip] it: keep the best from 1 back.'],
    [142, 146.8, 'This time skipping wins. 13 beats 11.'],
    [147, 151.4, 'The row ends with the answer: [s:13 gems].'],
    [151.6, 157.6, 'Two choices for each chest, and one tidy row.'],
    [158.4, 163, 'Can you read this? A computer sees no spaces.'],
    [163.2, 165.8, 'Count the ways to reach [p:each gap].'],
    [166, 172.2, '"no" ends here. "now" ends one letter later.'],
    [172.4, 178.2, '"here" and "where" both reach the end.'],
    [178.4, 183.2, '[s:2 ways]: "now here" or "no where"!'],
    [183.4, 188, 'Hashtags are split into words like this.'],
    [188.2, 193.4, 'Next: when one row is not enough, use [o:a grid].'],
  ],
  shots: [
    [0, 0, -0.6, 4.2, 0, 20, 13, 38, 1.12],
    [5, 0, 0, 4.2, 0, 8, 13, 37, 1.12],
    [16, 0, 0, 4.2, 0, -8, 15, 37, 1.12],
    [25, 0, 0, 4.2, 0, -16, 13, 37, 1.12],
    [28, 1, 0, 4.9, 0, 14, 12, 38, 1.17],
    [40, 1, 0, 4.9, 0, -4, 13, 38, 1.17],
    [50, 1, 0, 4.9, 0, -12, 12, 38, 1.17],
    [61, 1, 0, 4.9, 0, 8, 12, 38, 1.17],
    [65, 2, 0, 3.8, 0.8, 16, 19, 37, 1.1],
    [76, 2, 0, 4, 0.8, 2, 17, 37, 1.1],
    [90, 2, 0, 4, 0.8, -9, 18, 37, 1.1],
    [101, 2, 0, 4, 0.8, 4, 17, 37, 1.1],
    [106, 2, 0, 3.9, 0.6, 12, 16, 37, 1.1],
    [115, 2, 0, 3.9, 0.6, -4, 15, 37, 1.1],
    [118, 3, 0, 3.8, 1.4, 14, 18, 38, 1.1],
    [132, 3, 0, 4.3, 1.4, -2, 17, 38, 1.1],
    [147, 3, 0, 4.4, 1.4, -10, 16, 38, 1.1],
    [157, 3, 0, 4.4, 1.4, 8, 16, 38, 1.1],
    [161, 4, 0, 4.3, 0.6, 14, 13, 37, 1.1],
    [172, 4, 0, 4.4, 0.6, -4, 14, 37, 1.1],
    [183, 4, 0, 4.5, 0.6, -10, 12, 38, 1.1],
    [194, 4, 0, 4.5, 0.6, 8, 13, 38, 1.1],
  ],
  build: (ctx) => playBeats(ctx, [machine, lastCoin, table, chests, letters]),
};
