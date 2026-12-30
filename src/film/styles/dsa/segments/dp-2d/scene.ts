import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { bounce, C, hold, lerp, outBack, seg, smooth, stepAt } from '../../ease';
import { arc, col, link, pop, type Kit, type V3 } from '../../kit';
import { edge, flip, grid, grow, node } from '../../pieces';
import type { Program, SegmentScene, Step } from '../../segment';
import { hopAlong } from '../dynamic-programming/props';

/* ---------- 1 · which word did you mean? ---------- */
const WORDS = [{ w: 'road', n: 3, at: 9 }, { w: 'river', n: 1, at: 10.6 }, { w: 'door', n: 3, at: 12.2 }];
function typo(k: Kit): Beat {
  const g = new THREE.Group(), phone = new THREE.Group();
  const shell = k.box(6.6, 9.6, 0.9, C.deep, 0.5), glass = k.box(5.8, 8.2, 0.3, '#f3e2bd', 0.25);
  glass.position.z = 0.42;
  const line = (s: string, y: number, w: number, c: string, x = 0.2) => { const b = k.block(w, 1.35, 0.5, c, s, 1.2, c === C.teal ? C.cream : C.ink); b.g.position.set(x, y, 0.8); phone.add(b.g); return b; };
  phone.add(shell, glass);
  const l0 = line('where?', 2.9, 3.2, C.paper, -1), l1 = line('meet me', 0.9, 4, C.teal, 0.6), l2 = line('at the', -0.7, 3.2, C.teal, 0.2), l3 = line('rod', -2.5, 2.4, C.rust, 0.2);
  l3.mat.color.set(C.rust);
  g.add(phone);
  const cards = WORDS.map((o, i) => {
    const b = k.block(5.2, 1.9, 1.2, C.cream, o.w, 1.75), q = k.tag('meant this?', 1.2, C.plum), n = k.tag(`${o.n} shared`, 1.3, o.n > 2 ? C.sage : C.rust);
    g.add(b.g, n);
    b.g.add(q); q.visible = false;
    return { ...b, tag: n, y: 8 - i * 2.8, i, ...o };
  });
  const tie = k.tag('a tie!', 1.7, C.rust);
  tie.position.set(9.1, 5.2, 1);
  g.add(tie);
  return {
    from: 0, to: 24, g,
    focus: (t) => track(t, [[7.6, [-4.6, 2.6, 1.4]], ...WORDS.map((o, i): [number, V3] => [o.at, [2.6, 8 - i * 2.8, 0.6]]), [14, null]]),
    update(t) {
      phone.position.set(-4.4, lerp(-6, 5.1, outBack(seg(t, 0.3, 1.3))) + Math.sin(t * 1.3) * 0.05, 0);
      phone.rotation.y = 0.2;
      [l0, l1, l2, l3].forEach((l, i) => pop(l.g, t, 1.3 + i * 0.6));
      const wob = hold(t, 4.8, 23, 0.4);
      l3.g.rotation.z = Math.sin(t * 5) * 0.05 * wob;
      cards.forEach((c) => {
        const a = 2.6 + c.i * 0.35, p = smooth(seg(t, a, a + 0.9)), hot = hold(t, c.at, c.at + 1.4, 0.3), good = seg(t, c.at + 0.4, c.at + 0.9);
        c.g.visible = t > a;
        c.g.position.set(3.8 + hot * 0.2, c.y + Math.sin(t * 1.6 + c.i) * 0.06, lerp(16, hot * 0.8, p));
        c.mat.color.copy(col(C.cream)).lerp(col(c.n > 2 ? C.sage : C.stone), good * 0.85);
        pop(c.tag, t, c.at + 0.4, c.n > 2 ? 23.6 : 14.6);
        c.tag.position.set(8.1, c.y + 0.1, 0.8);
      });
      pop(tie, t, 14.6, 23.6);
      tie.rotation.z = Math.sin(t * 3) * 0.06;
    },
  };
}

/* ---------- 2 · the robot on the floor ---------- */
const PR = 3, PC = 4, PATHS = [[1, 1, 1, 1], [1, 2, 3, 4], [1, 3, 6, 10]];
const FILL = [1, 2].flatMap((r) => [1, 2, 3].map((c) => ({ r, c }))).map((o, i) => ({ ...o, at: 54 + (i < 2 ? i * 2.8 : 5.6 + (i - 2) * 2) }));
const WALK_A: [number, number][] = [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3], [2, 3]], WALK_B: [number, number][] = [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2], [2, 3]];
function floor(k: Kit): Beat {
  const g = new THREE.Group(), P = 3.3;
  const f = grid(k, PR, PC, { pitch: P, depth: 0.9 });
  g.add(f.g);
  const at = (r: number, c: number, up = 0): V3 => { const p = f.at(r, c); return [p[0], p[1] + up, p[2]]; };
  const nums = PATHS.map((row, r) => row.map((v, c) => { const o = new THREE.Group(), m = k.text(String(v), 2.3); o.add(m); m.rotation.x = -Math.PI / 2; o.position.set(...at(r, c, 0.02)); g.add(o); return o; }));
  // the robot
  const bot = new THREE.Group(), base = k.box(1.7, 1.1, 1.5, C.teal, 0.35), head = k.box(1.2, 0.85, 1, C.cream, 0.3), ant = k.ball(0.2, C.rust), stick = k.box(0.12, 0.6, 0.12, C.deep, 0.05);
  base.position.y = 0.75; head.position.y = 1.75; stick.position.y = 2.4; ant.position.y = 2.75;
  bot.add(base, head, stick, ant);
  for (const x of [-0.25, 0.25]) { const e = k.mesh(k.geo('beye', () => new THREE.SphereGeometry(0.1, 10, 8)), C.ink, false); e.position.set(x, 1.8, 0.52); bot.add(e); }
  g.add(bot);
  const start = k.tag('start', 1.35, C.teal), goal = k.tag('goal', 1.35, C.rust);
  start.position.set(at(0, 0)[0] - 0.6, 2, at(0, 0)[2] - 2); goal.position.set(at(2, 3)[0] + 0.8, 1.1, at(2, 3)[2] + 2.2);
  g.add(start, goal);
  // arrows from above and from the left, moved to the box being filled
  const from = new THREE.Group();
  const up = k.tube(arc([0, 0.95, -P], [0.35, 1.1, -0.5], 1.7), C.plum, 0.16), left = k.tube(arc([-P, 0.95, 0], [-0.6, 1.1, 0.2], 1.7), C.rust, 0.16);
  from.add(up.mesh, up.tip, left.mesh, left.tip);
  g.add(from);
  const sums = FILL.map((o) => { const s = k.tag(`${PATHS[o.r - 1]![o.c]} + ${PATHS[o.r]![o.c - 1]} = ${PATHS[o.r]![o.c]}`, 1.5, C.teal); g.add(s); return s; });
  const huge = k.tag('18 × 18: 2333606220 routes', 1.4, C.rust), few = k.tag('only 324 boxes to fill', 1.4, C.sage);
  huge.position.set(0, 5.4, -4.6); few.position.set(0, 3.3, -4.6);
  g.add(huge, few);
  const walks = [{ w: WALK_A, at: 30 }, { w: WALK_B, at: 35.6 }];
  return {
    from: 24, to: 82, g,
    focus: (t) => {
      const i = FILL.findIndex((o, n) => t >= o.at && t < (FILL[n + 1]?.at ?? o.at + 2));
      if (i >= 0) return at(FILL[i]!.r, FILL[i]!.c, 0.2);
      return track(t, [[50.4, at(0, 0, 0.2)], [52, null], [68, at(2, 3, 0.2)], [69.6, null]]);
    },
    update(t) {
      const wi = t >= walks[1]!.at - 0.3 ? 1 : 0, wk = walks[wi]!, times = wk.w.slice(1).map((_, i) => wk.at + i * 0.75);
      const ask = hold(t, 41.6, 49.4, 0.5), fi = FILL.findIndex((o, n) => t >= o.at && t < (FILL[n + 1]?.at ?? o.at + 2)), cur = FILL[fi];
      f.render((r, c) => {
        const show = grow(t, 24.4 + (r + c) * 0.14), here = wk.w.findIndex(([a, b]) => a === r && b === c);
        const trod = here >= 0 && t > 29 ? smooth(seg(t, here ? times[here - 1]! + 0.4 : wk.at - 0.2, here ? times[here - 1]! + 0.7 : wk.at)) * (1 - seg(t, walks[wi]!.at + 4.9, walks[wi]!.at + 5.3)) : 0;
        let tint: readonly [string, number] = [wi ? C.plum : C.teal, trod * 0.6], lift = Math.sin(t * 1.5 - c * 0.5 - r * 0.4) * 0.03;
        if (ask > 0) { const d = r === 1 && c === 2 ? C.ochre : r === 0 && c === 2 ? C.plum : r === 1 && c === 1 ? C.rust : C.stone; tint = [d, ask * (d === C.stone ? 0.35 : 0.8)]; }
        const f0 = FILL.find((o) => o.r === r && o.c === c), got = f0 ? seg(t, f0.at + 1, f0.at + 1.3) : seg(t, 50.4 + (r + c) * 0.12, 50.8 + (r + c) * 0.12);
        if (t > 50) tint = [C.ochre, got * 0.75];
        if (cur) { if (cur.r === r && cur.c === c) { tint = [C.teal, 0.7]; lift += 0.2; } else if (cur.c === c && cur.r - 1 === r) tint = [C.plum, 0.75]; else if (cur.r === r && cur.c - 1 === c) tint = [C.rust, 0.75]; }
        if (r === 2 && c === 3 && t > 68) tint = [C.sage, 0.95];
        return { show, base: (r + c) % 2 ? '#f3d9ae' : C.cream, tint, lift };
      });
      nums.forEach((row, r) => row.forEach((o, c) => { const f0 = FILL.find((q) => q.r === r && q.c === c); pop(o, t, f0 ? f0.at + 1 : 50.4 + (r + c) * 0.12); o.position.y = f.at(r, c)[1] + 0.02 + (cur && cur.r === r && cur.c === c ? 0.2 : 0) + Math.sin(t * 1.5 - c * 0.5 - r * 0.4) * 0.03; }));
      hopAlong(bot, t, wk.w.map(([r, c]) => at(r, c)), times, 0.6, 0.7);
      const s = outBack(seg(t, 25.8, 26.5)) * (1 - hold(t, 34.9, 35.7, 0.3)) * (1 - smooth(seg(t, 41, 41.5)));
      bot.visible = s > 0.01; bot.scale.setScalar(Math.max(0.001, s));
      bot.rotation.y = Math.sin(t * 1.7) * 0.15;
      ant.scale.setScalar(1 + 0.2 * Math.sin(t * 6));
      pop(start, t, 26.6, 49.6); pop(goal, t, 27.4, 81.4);
      const tr = cur ? at(cur.r, cur.c) : at(1, 2);
      from.position.set(tr[0], 0.2, tr[2]);
      const u = cur ? t - cur.at : ask > 0 ? (t < 42 ? -1 : t - 42) : -1, out = !cur && t > 48.9;
      up.draw(u >= 0 && !out ? smooth(seg(u, 0.05, 0.7)) : 0); left.draw(u >= 0 && !out ? smooth(seg(u, cur ? 0.3 : 1.6, cur ? 0.95 : 2.3)) : 0);
      sums.forEach((m, i) => { const o = FILL[i]!, p = at(o.r, o.c), e = FILL[i + 1]?.at ?? o.at + 2; pop(m, t, o.at + 0.6, e); m.position.set(p[0] * 0.6 + 0.8, 4.4, p[2] - 0.5); });
      pop(huge, t, 74.6, 81.4); pop(few, t, 77.6, 81.4);
    },
  };
}

/* ---------- 3 · from rod to road ---------- */
const A = 'rod', B = 'road';
const D: number[][] = Array.from({ length: 4 }, (_, i) => Array.from({ length: 5 }, (_, j) => i + j));
interface Cell { i: number; j: number; cut: number; add: number; fix: number; v: number; at: number }
const CELLS: Cell[] = [];
{
  let at = 97;
  for (let i = 1; i <= 3; i++) for (let j = 1; j <= 4; j++) {
    const cut = D[i - 1]![j]! + 1, add = D[i]![j - 1]! + 1, fix = D[i - 1]![j - 1]! + (A[i - 1] === B[j - 1] ? 0 : 1);
    D[i]![j] = Math.min(cut, add, fix);
    CELLS.push({ i, j, cut, add, fix, v: D[i]![j]!, at });
    at += CELLS.length < 3 ? 3.2 : 1.7;
  }
}
const C_AT = CELLS.map((c) => c.at), C_END = C_AT[11]! + 1.7;
const BACK: [number, number][] = [[0, 0], [1, 1], [2, 2], [2, 3], [3, 4]];
function edits(k: Kit): Beat {
  const g = new THREE.Group(), P = 1.95;
  const w = grid(k, 4, 5, { pitch: P, standing: true, depth: 1 }), W = new THREE.Group();
  W.add(w.g); W.position.set(2.2, 0, 0); g.add(W);
  const vals = D.map((row, i) => row.map((v, j) => { const f = flip(k, [String(i + j), String(v)], 1.7); f.g.position.set(...w.at(i, j)); W.add(f.g); return f; }));
  const heads = [...B].map((s, n) => { const b = k.block(1.6, 1.5, 1, C.plum, s, 1.6, C.cream), p = w.at(0, n + 1); b.g.position.set(p[0], p[1] + 1.95, 0); W.add(b.g); return b; });
  const sides = [...A].map((s, n) => { const b = k.block(1.6, 1.5, 1, C.rust, s, 1.6, C.cream), p = w.at(n + 1, 0); b.g.position.set(p[0] - 2.05, p[1], 0); W.add(b.g); return b; });
  const arrows = new THREE.Group();
  const front = (a: V3, b: V3) => new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 2.2), new THREE.Vector3(...b));
  const cut = k.tube(front([0, P - 0.3, 0.7], [0.1, 0.75, 0.8]), C.rust, 0.13), add = k.tube(front([-P + 0.3, 0, 0.7], [-0.75, -0.1, 0.8]), C.teal, 0.13), fix = k.tube(front([-P + 0.3, P - 0.3, 0.7], [-0.6, 0.6, 0.8]), C.plum, 0.13);
  for (const a of [cut, add, fix]) arrows.add(a.mesh, a.tip);
  W.add(arrows);
  const key = [['cut a letter', C.rust], ['add a letter', C.teal], ['swap, or keep', C.plum]].map(([s, c], i) => { const m = k.tag(s!, 1.15, c); m.position.set(-7.5, 7.2 - i * 1.9, 0.6); g.add(m); return m; });
  const does = ['keep r', 'keep o', 'add a', 'keep d'].map((s, i) => { const m = k.tag(s, 1.35, i === 2 ? C.rust : C.sage); m.position.set(-6.8, 6.4 - i * 1.7, 0.6); g.add(m); return m; });
  return {
    from: 82, to: 140, g,
    focus: (t) => {
      const i = stepAt(t, C_AT), off = (p: V3): V3 => [p[0] + 2.2, p[1], p[2]];
      if (i >= 0 && t < C_END) return off(w.at(CELLS[i]!.i, CELLS[i]!.j));
      return track(t, [[88.4, off(w.at(0, 0))], [90.4, off(w.at(0, 2))], [92, null], [C_END, off(w.at(3, 4))], [C_END + 1.6, null]]);
    },
    update(t) {
      const n = stepAt(t, C_AT), cur = t < C_END ? CELLS[n] : undefined, tr = t > C_END + 1.8;
      const step = (i: number) => C_END + 2 + i * 1.6;
      w.render((i, j) => {
        const show = grow(t, 82.6 + (i + j) * 0.12), c = CELLS.find((q) => q.i === i && q.j === j), edgeCell = i === 0 || j === 0;
        let tint: readonly [string, number] = edgeCell ? [C.ochre, 0.75 * seg(t, 90.4 + (i + j) * 0.18, 90.8 + (i + j) * 0.18)] : [C.stone, 0.55], lift = Math.sin(t * 1.5 - j * 0.5 + i * 0.4) * 0.03;
        if (c && t > c.at + 0.9) tint = [C.ochre, 0.75];
        if (cur) {
          if (cur.i === i && cur.j === j) { tint = [C.sage, 0.85]; lift += 0.25; }
          else if (cur.i - 1 === i && cur.j === j) tint = [C.rust, 0.6]; else if (cur.i === i && cur.j - 1 === j) tint = [C.teal, 0.6]; else if (cur.i - 1 === i && cur.j - 1 === j) tint = [C.plum, 0.6];
        }
        const b = BACK.findIndex(([x, y]) => x === i && y === j);
        if (tr) { const q = b >= 0 ? smooth(seg(t, step(b - 1), step(b - 1) + 0.4)) : 0; tint = b >= 0 ? [C.sage, 0.75 + q * 0.2] : [C.stone, 0.55 * seg(t, C_END + 1.8, C_END + 2.4)]; if (b >= 0) { tint = q > 0.02 ? [b === 3 ? C.rust : C.sage, 0.3 + q * 0.6] : [C.ochre, 0.75]; lift += q * 0.4; } }
        vals[i]![j]!.g.position.z = w.at(i, j)[2] + lift;
        vals[i]![j]!.g.visible = show > 0.9;
        vals[i]![j]!.show(String(edgeCell || (c && t > c.at + 0.9) ? D[i]![j] : i + j));
        return { show, tint, lift };
      });
      heads.forEach((b, i) => { pop(b.g, t, 85.6 + i * 0.15); const hit = Math.max(cur && cur.j === i + 1 ? 1 : 0, tr && i === 2 ? smooth(seg(t, step(2), step(2) + 0.4)) : 0); b.mat.color.copy(col(C.plum)).lerp(col(tr ? C.rust : C.ochre), hit * 0.75); b.g.rotation.y = Math.sin(t * 1.3 + i) * 0.06; });
      sides.forEach((b, i) => { pop(b.g, t, 84.6 + i * 0.15); b.mat.color.copy(col(C.rust)).lerp(col(C.ochre), cur && cur.i === i + 1 ? 0.75 : 0); b.g.rotation.y = Math.sin(t * 1.3 + i) * 0.06; });
      if (cur) { const p = w.at(cur.i, cur.j); arrows.position.set(p[0], p[1], 0.1); }
      const u = cur ? t - cur.at : -1, e = cur ? (C_AT[n + 1] ?? C_END) - cur.at : 0;
      [fix, cut, add].forEach((a, i) => a.draw(u >= 0 && u < e - 0.12 ? smooth(seg(u, i * 0.12, 0.6 + i * 0.12)) : 0));
      key.forEach((m, i) => pop(m, t, 93.2 + i * 0.8, C_END + 0.6));
      does.forEach((m, i) => pop(m, t, step(i) + 0.1, 139.4));
    },
  };
}

/* ---------- 4 · what changed between two lists ---------- */
const OLD = ['milk', 'eggs', 'tea'], NEW = ['milk', 'tea', 'jam'];
const L: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
OLD.forEach((a, i) => NEW.forEach((b, j) => { L[i + 1]![j + 1] = a === b ? L[i]![j]! + 1 : Math.max(L[i]![j + 1]!, L[i + 1]![j]!); }));
const L_AT = Array.from({ length: 9 }, (_, n) => 149.6 + n * 1.05);
function versions(k: Kit): Beat {
  const g = new THREE.Group(), P = 1.75, Y = 1.2;
  const w = grid(k, 4, 4, { pitch: P, standing: true, depth: 0.9 }), W = new THREE.Group();
  W.add(w.g); W.position.set(0, Y, -0.6); g.add(W);
  const stand = k.box(8, 1.1, 2, C.deep, 0.25); stand.position.set(0, 0.55, -0.6); g.add(stand);
  const vals = L.map((row, i) => row.map((v, j) => { const m = new THREE.Group(); m.add(k.text(String(v), 1.55)); m.position.set(...w.at(i, j)); W.add(m); return m; }));
  const page = (x: number, list: string[], title: string, c: string) => {
    const p = k.box(4.9, 8, 0.4, C.paper, 0.2), h = k.tag(title, 1.4, c); p.position.set(x, 4.2, 0); h.position.set(x, 8.9, 0.3); g.add(p, h);
    return { p, h, lines: list.map((s, i) => { const b = k.block(4.1, 1.7, 0.6, C.cream, s, 1.5), m = k.tag('', 1, undefined); b.g.position.set(x, 6.5 - i * 2.2, 0.5); g.add(b.g, m); return b; }) };
  };
  const o = page(-7, OLD, 'old', C.plum), n = page(7, NEW, 'new', C.teal);
  const minus = k.tag('-', 1.7, C.rust), plus = k.tag('+', 1.7, C.sage);
  minus.position.set(-9, 4.7, 1.6); plus.position.set(9, 2.5, 1.6); g.add(minus, plus);
  return {
    from: 140, to: 172, g,
    focus: (t) => { const i = stepAt(t, L_AT); if (i >= 0 && t < 159.2) { const p = w.at(Math.floor(i / 3) + 1, (i % 3) + 1); return [p[0], p[1] + Y, 0.2]; } return track(t, [[144.8, [-5, 6.4, 0.8]], [146, [5, 6.4, 0.8]], [147.4, [0, 5, 0.2]], [149, null], [160, [w.at(3, 3)[0], w.at(3, 3)[1] + Y, 0.2]], [161.6, null]]); },
    update(t) {
      const now = stepAt(t, L_AT), ci = t < 159.2 && now >= 0 ? Math.floor(now / 3) : -1, cj = now % 3;
      stand.position.y = lerp(-1.4, 0.55, smooth(seg(t, 139.6, 140.6)));
      w.render((i, j) => {
        const show = grow(t, 141 + (i + j) * 0.1), a = i && j ? L_AT[(i - 1) * 3 + j - 1]! : 147.4, on = t > a + 0.35, match = i && j && OLD[i - 1] === NEW[j - 1], cur = ci >= 0 && ci === i - 1 && cj === j - 1;
        pop(vals[i]![j]!, t, a + 0.3, Infinity, 0.4);
        const lift = (cur ? 0.25 : 0) + Math.sin(t * 1.5 - j * 0.5 + i * 0.4) * 0.03;
        vals[i]![j]!.position.z = w.at(i, j)[2] + lift;
        const last = i === 3 && j === 3 && t > 160;
        return { show, tint: last ? [C.sage, 0.95] : cur ? [match ? C.sage : C.teal, 0.8] : on && match ? [C.sage, 0.65] : on ? [C.ochre, 0.55] : [C.stone, 0.45], lift };
      });
      const mark = seg(t, 163, 163.6);
      const paint = (list: typeof o.lines, words: string[], gone: string, c: string, x: number, active: number, d: number) => list.forEach((b, i) => {
        pop(b.g, t, 141.2 + i * 0.25 + (d > 0 ? 0.4 : 0));
        const hot = active === i ? 1 : 0;
        b.g.position.set(x - d * hot * 0.4, 6.5 - i * 2.2 + Math.sin(t * 1.4 + i + d) * 0.03, 0.5 + hot * 0.4);
        b.mat.color.copy(col(C.cream)).lerp(col(C.ochre), hot * 0.6).lerp(col(words[i] === gone ? c : C.stone), mark * (words[i] === gone ? 0.85 : 0.25));
      });
      paint(o.lines, OLD, 'eggs', C.rust, -7, ci, -1); paint(n.lines, NEW, 'jam', C.sage, 7, ci >= 0 ? cj : -1, 1);
      for (const q of [o, n]) { pop(q.p, t, 140.4); pop(q.h, t, 141, 171.4); }
      pop(minus, t, 163.4, 171.4); pop(plus, t, 165.4, 171.4);
    },
  };
}

/* ---------- 5 · lining up DNA ---------- */
const S1 = 'GAT-ACA', S2 = 'GATTACA', BASE: Record<string, string> = { G: C.teal, A: C.ochre, T: C.plum, C: C.blush, '-': C.rust };
const PAIR_AT = [...S1].map((_, i) => 179.4 + i * 0.75);
function dna(k: Kit): Beat {
  const g = new THREE.Group(), X = (i: number) => (i - 3) * 2.55;
  const make = (s: string) => [...s].map((c) => { const n = node(k, c, BASE[c], 1, c === 'A' || c === 'C' ? C.ink : C.cream); g.add(n.g); return n; });
  const a = make(S1), b = make(S2), rods = a.map(() => { const e = edge(k, C.cream, 0.18); g.add(e); return e; });
  const N = 44, helix = k.mob(k.geo('hb', () => new THREE.SphereGeometry(0.42, 16, 12)), N * 2);
  g.add(helix.m);
  const K = new THREE.Color(), verdict = k.plaque('O(r×c)', 'one step per box', C.sage);
  g.add(verdict);
  const gap = k.tag('one letter lost', 1.4, C.rust);
  g.add(gap);
  return {
    from: 172, to: 198, g,
    focus: (t) => { const i = stepAt(t, PAIR_AT); return i >= 0 && t < 185 ? [X(i), 3, 2.6] : track(t, [[177, [X(0), 4.2, 2.6]], [178.2, [X(0), 1.8, 2.6]], [179.4, null]]); },
    update(t) {
      const grow1 = seg(t, 172, 174.4);
      for (let i = 0; i < N; i++) for (const s of [0, 1]) {
        const x = (i / (N - 1) - 0.5) * 20, th = i * 0.42 + t * 0.7 + s * Math.PI, on = grow1 * N > i ? 1 : 0;
        helix.put(i * 2 + s, x, 7.9 + Math.sin(th) * 1.5, -2 + Math.cos(th) * 1.5, on, undefined, K.copy(col([C.teal, C.ochre, C.plum, C.blush][(i + s) % 4]!)));
      }
      helix.flush();
      a.forEach((n, i) => {
        const m = b[i]!, u = PAIR_AT[i]!, hit = seg(t, u, u + 0.4), bad = S1[i] !== S2[i], hop1 = 0.35 * Math.sin(Math.PI * seg(t, u, u + 0.6));
        pop(n.g, t, 174.6 + i * 0.12); pop(m.g, t, 175.2 + i * 0.12);
        n.g.position.set(X(i), 4.3 + hop1 + Math.sin(t * 1.6 + i) * 0.05, 2); m.g.position.set(X(i), 1.3 - Math.min(0.15, hop1) + Math.sin(t * 1.6 + i + 1) * 0.05, 2);
        link(rods[i]!, n.g.position, m.g.position, smooth(hit));
        rods[i]!.material.color.copy(col(bad ? C.rust : C.sage));
        rods[i]!.scale.x = rods[i]!.scale.z = bad ? 0.5 : 1.3;
        n.mat.emissiveIntensity = bad ? 0.3 * hit * (0.6 + 0.4 * Math.sin(t * 4)) : 0;
      });
      pop(gap, t, 185.8, 190); gap.position.set(X(3), 6.1, 2.4);
      verdict.visible = t > 190.2;
      verdict.position.set(0, lerp(15, 5.4, bounce(seg(t, 190.2, 191))), 0);
    },
  };
}


const str = String;
const program: Program[] = [
  {
    from: 0, to: 24, file: 'guess.py',
    code: ['typed = "rod"', 'words = ["road", "river", "door"]', '', '# count the letters they share', 'for w in words:', '    same = set(typed) & set(w)', '    print(w, len(same))'],
    typing: [{ from: 4.9, to: 7.4, a: 1, b: 7 }],
    steps: [{ at: 7.6, line: 1, watch: [['typed', 'rod']] }, ...WORDS.map((o): Step => ({ at: o.at, line: 7, out: `${o.w} ${o.n}`, watch: [['w', o.w], ['shared', str(o.n)]] }))],
  },
  {
    from: 24, to: 82, file: 'routes.py',
    code: ['# a floor: 3 rows, 4 columns', 'grid = [[1] * 4 for _ in range(3)]', '', 'for r in range(1, 3):', '    for c in range(1, 4):', '        up = grid[r - 1][c]', '        left = grid[r][c - 1]', '        grid[r][c] = up + left', '', 'print(grid[2][3], "routes")', '', '# a floor of 18 by 18', 'from math import comb', 'print(comb(34, 17), "routes")'],
    typing: [{ from: 28, to: 30.4, a: 1, b: 2 }, { from: 45.4, to: 50, a: 4, b: 10 }, { from: 71.6, to: 74, a: 12, b: 14 }],
    steps: [
      { at: 50.4, line: 2, watch: [['rows', '3'], ['columns', '4']] },
      ...FILL.flatMap((o): Step[] => [
        { at: o.at, line: 6, watch: [['r, c', `${o.r}, ${o.c}`], ['up', str(PATHS[o.r - 1]![o.c])], ['left', str(PATHS[o.r]![o.c - 1])]] },
        { at: o.at + 1, line: 8, watch: [['r, c', `${o.r}, ${o.c}`], ['grid[r][c]', str(PATHS[o.r]![o.c])]] },
      ]),
      { at: 68, line: 10, out: '10 routes', watch: [['grid[2][3]', '10']] },
      { at: 74.6, line: 14, out: '2333606220 routes', watch: [['boxes', '18 × 18 = 324']] },
    ],
  },
  {
    from: 82, to: 140, file: 'edits.py',
    code: ['a, b = "rod", "road"', 'd = [[i + j for j in range(5)]', '     for i in range(4)]', '', 'for i in range(1, 4):', '    for j in range(1, 5):', '        cut = d[i - 1][j] + 1', '        add = d[i][j - 1] + 1', '        fix = d[i - 1][j - 1]', '        if a[i - 1] != b[j - 1]:', '            fix += 1', '        d[i][j] = min(cut, add, fix)', '', 'print(d[3][4], "edit")'],
    typing: [{ from: 82.2, to: 88.2, a: 1, b: 14 }],
    steps: [
      { at: 88.4, line: 1, watch: [['a', 'rod'], ['b', 'road']] },
      { at: 90.4, line: 2, watch: [['rows', '4'], ['columns', '5']] },
      ...CELLS.flatMap((c, n): Step[] => [
        { at: c.at, line: n < 2 ? 7 : 9, watch: [['cut', str(c.cut)], ['add', str(c.add)], ['fix', str(c.fix)]] },
        { at: c.at + 0.9, line: 12, watch: [['cut', str(c.cut)], ['add', str(c.add)], ['fix', str(c.fix)], ['d', str(c.v)]] },
      ]),
      { at: C_END, line: 14, out: '1 edit', watch: [['rod to road', '1']] },
    ],
  },
  {
    from: 140, to: 172, file: 'compare.py',
    code: ['old = ["milk", "eggs", "tea"]', 'new = ["milk", "tea", "jam"]', 's = [[0] * 4 for _ in range(4)]', '', 'for i in range(3):', '    for j in range(3):', '        if old[i] == new[j]:', '            n = s[i][j] + 1', '        else:', '            n = max(s[i][j + 1],', '                    s[i + 1][j])', '        s[i + 1][j + 1] = n', '', 'print(s[3][3], "lines stayed")'],
    typing: [{ from: 140.2, to: 144.6, a: 1, b: 14 }],
    steps: [
      { at: 144.8, line: 1, watch: [['old', '3 lines']] },
      { at: 146, line: 2, watch: [['old', '3 lines'], ['new', '3 lines']] },
      { at: 147.4, line: 3, watch: [['old', '3 lines'], ['new', '3 lines']] },
      ...L_AT.map((a, n): Step => { const i = Math.floor(n / 3), j = n % 3; return { at: a, line: OLD[i] === NEW[j] ? 8 : 10, watch: [['old', OLD[i]!], ['new', NEW[j]!], ['n', str(L[i + 1]![j + 1])]] }; }),
      { at: 160, line: 14, out: '2 lines stayed', watch: [['stayed', 'milk, tea']] },
    ],
  },
  {
    from: 172, to: 198, file: 'dna.py',
    code: ['a = "GAT-ACA"', 'b = "GATTACA"', '', 'same = 0', 'for x, y in zip(a, b):', '    same += x == y', '', 'print(same, "of 7 match")'],
    typing: [{ from: 174, to: 176.8, a: 1, b: 8 }],
    steps: [
      { at: 177, line: 1, watch: [['same', '0']] }, { at: 178.2, line: 2, watch: [['same', '0']] },
      ...PAIR_AT.map((a, i): Step => ({ at: a, line: 6, watch: [['x', S1[i]!], ['y', S2[i]!], ['same', str([...S1].slice(0, i + 1).filter((c, n) => c === S2[n]).length)]] })),
      { at: 185, line: 8, out: '6 of 7 match', watch: [['same', '6']] },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 23.6, 'What did you mean?'],
    [24.4, 51.8, 'How many routes?'],
    [52.2, 81.6, 'Fill the grid'],
    [82.4, C_END - 0.2, 'From rod to road'],
    [C_END, 139.6, 'Read the path back'],
    [140.4, 171.6, 'What changed?'],
    [172.4, 197.4, 'The same grid for DNA'],
  ],
  captions: [
    [4.8, 8.8, 'Meet me at the [r:rod]? Surely you meant [s:road].'],
    [9, 13.8, 'How can a phone tell? Count shared letters?'],
    [14, 18.6, '"road" and "door" both share three. [r:A tie!]'],
    [18.8, 23.6, 'The order matters. For that we need [o:a grid].'],
    [24.4, 29.6, 'An easy grid first: a [t:robot] on a tiled floor.'],
    [29.8, 35.2, 'It may only go [t:right] or [t:down].'],
    [35.4, 41, 'Here is another route. How many are there?'],
    [41.2, 45.2, 'Into a tile you come from [p:above] or...'],
    [45.4, 50.2, '...from the [r:left]. So we add those two.'],
    [50.4, 53.8, 'Along the edges there is just [o:1 way].'],
    [54, 59.4, '[p:Above] plus [r:left]: that is every step.'],
    [59.6, 63.4, 'Row by row, both numbers are always ready.'],
    [63.6, 67.8, 'The last corner holds the answer.'],
    [68, 74.4, '[s:10 routes], and we never walked them all.'],
    [74.6, 81.6, 'A bigger floor: [r:2 billion routes], [s:324 boxes].'],
    [82.4, 88.2, 'Back to our words: [r:rod] down, [p:road] across.'],
    [88.4, 93, 'Each box counts edits. The [o:edges] just count up.'],
    [93.2, 96.8, 'Three neighbours, three kinds of [r:edit].'],
    [97, 100, 'r meets r. The same letter costs [s:nothing].'],
    [100.2, 105, 'Different? Take the [s:smallest] neighbour, add 1.'],
    [105.2, 110.4, 'Each box needs only up, left and diagonal.'],
    [110.6, C_END - 0.2, 'Watch the zeros run down the [p:diagonal].'],
    [C_END, C_END + 3, 'Last box: [s:1 edit] turns rod into road.'],
    [C_END + 3.2, C_END + 8.2, 'The path tells us which: keep, keep, [r:add a].'],
    [C_END + 8.4, 139.6, 'door needs 3 edits, so [s:road] is the better guess.'],
    [140.4, 144.6, 'Two versions of a shopping list. What changed?'],
    [144.8, 149.4, 'Old lines go down the grid, new lines across.'],
    [149.6, 154.6, 'Lines [s:match]? Take the diagonal, plus 1.'],
    [154.8, 159.8, 'If not, keep the bigger neighbour.'],
    [160, 163.2, '[s:2 lines] stayed: milk and tea.'],
    [163.4, 167.4, 'So eggs were [r:removed] and jam was [s:added].'],
    [167.6, 171.6, 'Tools that compare files work much like this.'],
    [172.4, 178, 'DNA is a very long word made of [o:4 letters].'],
    [178.2, 184.8, 'Scientists line up two strands and compare.'],
    [185, 189.8, 'Six match. [r:One letter] went missing.'],
    [190, 193.6, 'The cost: one step per box, [s:O(r × c)].'],
    [193.8, 197.4, 'Next: the tiny [p:switches] under every number.'],
  ],
  shots: [
    [0, 0, -1, 4.9, 0, 18, 11, 38, 1.17],
    [5, 0, 0.6, 4.9, 0, 6, 12, 38, 1.17],
    [15, 0, 0.8, 4.9, 0, -8, 12, 38, 1.17],
    [23, 0, 0.8, 4.9, 0, -14, 11, 38, 1.17],
    [26, 1, 0, 0.8, 0.2, 16, 36, 34, 1.12],
    [38, 1, 0, 0.8, 0.2, -6, 38, 34, 1.12],
    [50, 1, 0, 1, 0, 6, 40, 34, 1.12],
    [62, 1, 0, 1, 0, -8, 40, 34, 1.12],
    [73, 1, 0, 1.6, -0.6, 4, 34, 36, 1.12],
    [81, 1, 0, 1.6, -0.6, 14, 34, 36, 1.12],
    [84, 2, -0.8, 4.7, 0, 14, 11, 38, 1.17],
    [95, 2, -0.8, 4.7, 0, -3, 11, 37, 1.17],
    [108, 2, -0.8, 4.7, 0, 9, 12, 37, 1.17],
    [122, 2, -0.8, 4.7, 0, -8, 11, 37, 1.17],
    [139, 2, -0.8, 4.7, 0, 10, 12, 38, 1.17],
    [143, 3, 0, 4.7, 0, 12, 11, 39, 1.12],
    [156, 3, 0, 4.7, 0, -7, 12, 39, 1.12],
    [171, 3, 0, 4.7, 0, 9, 11, 39, 1.12],
    [174, 4, 0, 4.8, 0, 16, 11, 38, 1.12],
    [186, 4, 0, 4.8, 0, -6, 12, 38, 1.12],
    [198, 4, 0, 4.8, 0, 10, 11, 38, 1.12],
  ],
  build: (ctx) => playBeats(ctx, [typo, floor, edits, versions, dna]),
};
