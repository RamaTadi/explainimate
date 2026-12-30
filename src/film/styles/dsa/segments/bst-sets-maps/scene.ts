import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { bounce, C, clamp, hold, keys, lerp, outBack, rnd, seg, smooth, stepAt } from '../../ease';
import { col, hop, link, pop, type Kit, type V3 } from '../../kit';
import { edge, flip, node, pointer } from '../../pieces';
import type { Program, SegmentScene, Step, Watch } from '../../segment';

const HOURS = [8, 9, 10, 12, 14, 15, 18];
/** Tree shape by position in sorted order: depth and parent. */
const DEPTH = [2, 1, 2, 0, 2, 1, 2], PARENT = [1, 3, 1, -1, 5, 3, 5];
const ix = (h: number) => HOURS.indexOf(h);

/* ---------- 1 · the phone calendar ---------- */
const ARRIVE = [12, 9, 15, 8, 10, 14, 18];
const EVENT: Record<number, string> = { 8: 'gym', 9: 'bank', 10: 'call', 12: 'lunch', 14: 'class', 15: 'dentist', 18: 'film' };
const DAY: Record<number, [number, number][]> = {
  12: [[8.2, 0], [14, 1], [21.4, 2]], 9: [[9.3, 1], [14, 0]], 15: [[10.4, 2], [21.4, 3]], 10: [[19.8, 3], [21.4, 1]],
};
function phone(k: Kit): Beat {
  const g = new THREE.Group();
  const slab = k.box(9.4, 11.2, 1, C.deep, 0.5), screen = k.box(8.5, 10.2, 0.5, C.paper, 0.3);
  screen.position.z = 0.42;
  slab.add(screen);
  const Y = (s: number) => 9.6 - s * 1.38;
  const rows = ARRIVE.map((h, i) => {
    const light = h === 9 || h === 12 || h === 10 || h === 18;
    const b = k.block(7.7, 1.22, 0.8, [C.ochre, C.sage, C.teal, C.rust, C.blush, C.plum, C.ochre][i]!, `${h}:00 ${EVENT[h]}`, 1.15, light ? C.ink : C.cream);
    g.add(b.g);
    const a = 0.6 + i * 0.46;
    // place among the events that have already arrived, at each arrival
    const intro = ARRIVE.flatMap((_, j) => (j < i ? [] : [[0.6 + j * 0.46, ARRIVE.slice(0, j + 1).filter((o) => o < h).length] as [number, number]]));
    return { ...b, h, a, intro, day: DAY[h] };
  });
  const jumble = k.tag('order of adding', 1.35, C.rust), neat = k.tag('order of time', 1.35, C.sage), again = k.tag('sort again?!', 1.4, C.rust);
  jumble.position.set(5.4, 3.6, 2.4); neat.position.set(5.4, 3.6, 2.4); again.position.set(5.4, 2.4, 2.4);
  g.add(slab, jumble, neat, again);
  return {
    from: 0, to: 26, g,
    focus: (t) => track(t, [[7.2, [-3.6, 6, 1]], [8.2, [-3.6, Y(0), 1.4]], [9.3, [-3.6, Y(1), 1.4]], [10.4, [-3.6, Y(2), 1.4]], [11.8, null], [14, [-3.6, Y(0), 1.4]], [16, null], [19.8, [-3.6, Y(3), 1.4]], [21.4, [-3.6, Y(1), 1.4]], [23, null]]),
    update(t) {
      slab.position.set(0, lerp(-6, 5.65, smooth(seg(t, -1.2, 0.5))), 0);
      rows.forEach((r, i) => {
        const first = t < 7.4 + i * 0.05, a = first ? r.a : (r.day?.[0]![0] ?? Infinity);
        const p = smooth(seg(t, a, a + 0.6)), out = first ? smooth(seg(t, 6.7 + i * 0.05, 7.4 + i * 0.05)) : 0;
        r.g.visible = p > 0 && out < 1;
        const path = first ? r.intro : r.day ?? [[0, 0]];
        const slot = keys(t, path, 0.55), y = Y(slot);
        // rows that change places swing past each other instead of through each other
        const mv = path.slice(1).reduce((m, [b, v], n) => (v === path[n]![1] ? m : m + Math.sin(Math.PI * seg(t, b, b + 0.55))), 0);
        r.g.position.set(out * 14, y + Math.sin(t * 1.7 + i) * 0.03, 1.1 + (1 - p) * 12 + mv * (0.5 + (r.h % 3) * 0.5));
        r.g.rotation.z = (1 - p) * 0.25;
      });
      pop(jumble, t, 12, 13.8);
      pop(neat, t, 15, 18);
      pop(again, t, 22.2, 25.6);
    },
  };
}

/* ---------- 2 · a set in a tree, then read in order ---------- */
/** [key, console line, comparisons at, lands at] */
const ADDS: { h: number; at: number; cmp: number[]; land: number; path: number[] }[] = [
  { h: 12, at: 30.8, cmp: [], land: 32.2, path: [] },
  { h: 9, at: 34.4, cmp: [35.6], land: 37, path: [12] },
  { h: 15, at: 39, cmp: [40.2], land: 41.6, path: [12] },
  { h: 8, at: 43.4, cmp: [44.3, 45.2], land: 46.1, path: [12, 9] },
  { h: 10, at: 47.4, cmp: [48.3, 49.2], land: 50.1, path: [12, 9] },
  { h: 18, at: 51.4, cmp: [52.3, 53.2], land: 54.1, path: [12, 15] },
  { h: 14, at: 55.6, cmp: [57, 58.8], land: 60.6, path: [12, 15] },
  { h: 9, at: 63.4, cmp: [64.8, 66.4], land: 68.4, path: [12, 9] },
];
const TAKE = HOURS.map((_, i) => 80.4 + i * 1.25);
function setTree(k: Kit): Beat {
  const g = new THREE.Group();
  const at = HOURS.map((_, i) => new THREE.Vector3((i - 3) * 2.45, 8.7 - DEPTH[i]! * 2.6, -1));
  const born = HOURS.map((h) => ADDS.find((a) => a.h === h)!.land);
  const rods = PARENT.map((p) => { const r = edge(k); if (p >= 0) g.add(r); return r; });
  const nodes = HOURS.map((h) => { const n = node(k, String(h), C.teal, 1.12); g.add(n.g); return n; });
  const now = at.map((p) => p.clone());
  const keysIn = ADDS.map((a) => { const n = node(k, String(a.h), C.ochre, 0.95, C.ink); g.add(n.g); return n; });
  const says = [...new Set(ADDS.flatMap((a) => a.path.map((p) => `${a.h} ${a.h < p ? '<' : a.h > p ? '>' : '='} ${p}`)))];
  const board = k.block(4.6, 2, 1, C.plum), say = flip(k, says, 1.75, C.cream, 4);
  say.g.position.z = 0.58;
  board.g.add(say.g);
  const twice = k.tag('already here', 1.4, C.rust), looks = k.tag('at most 3 looks', 1.4, C.sage);
  twice.position.set(at[1]!.x, 1.6, 1); looks.position.set(5.2, 8.9, 0);
  const shelf = k.box(18.2, 0.7, 2.5, C.deep, 0.25);
  const drops = HOURS.map((h) => { const b = k.block(2.05, 1.7, 1.7, C.sage, String(h), 1.6); g.add(b.g); return b; });
  const hand = pointer(k, 'n', C.rust);
  g.add(board.g, twice, looks, shelf, hand.g);
  const enter: V3 = [0, 12.4, 1.6];
  return {
    from: 26, to: 100, g,
    focus: (t) => {
      const i = stepAt(t, TAKE);
      if (i >= 0 && t < 89.4) return [at[i]!.x, at[i]!.y, 0.4];
      const a = ADDS[stepAt(t, ADDS.map((x) => x.at))];
      if (!a || t > 70) return null;
      const c = stepAt(t, a.cmp);
      if (t >= a.land && t < a.land + 1.2) { const p = at[ix(a.h)]!; return [p.x, p.y, 0.4]; }
      if (c >= 0 && t < a.land) { const p = at[ix(a.path[c]!)]!; return [p.x, p.y, 0.4]; }
      return null;
    },
    update(t) {
      const taken = stepAt(t, TAKE);
      const cur = ADDS[stepAt(t, ADDS.map((x) => x.at))];
      const ci = cur && t < cur.land ? stepAt(t, cur.cmp) : -1, look = ci >= 0 ? cur!.path[ci]! : -1;
      nodes.forEach((n, i) => {
        const p = outBack(seg(t, born[i]!, born[i]! + 0.5));
        now[i]!.copy(at[i]!).y += Math.sin(t * 1.5 + i) * 0.05;
        n.g.visible = p > 0;
        n.g.position.copy(now[i]!);
        n.g.scale.setScalar(Math.max(0.001, p) * (1 + (HOURS[i] === look ? 0.12 : 0)));
        const lit = HOURS[i] === look ? smooth(seg(t, cur!.cmp[ci]!, cur!.cmp[ci]! + 0.25)) : 0;
        n.mat.color.copy(col(C.teal)).lerp(col(C.plum), lit).lerp(col(C.rust), i === 1 ? hold(t, 66.6, 69.6, 0.3) : 0).lerp(col(C.sage), t > TAKE[i]! ? 0.8 * smooth(seg(t, TAKE[i]!, TAKE[i]! + 0.3)) : 0);
      });
      rods.forEach((r, i) => { const p = PARENT[i]!; if (p >= 0) link(r, now[p]!, now[i]!, smooth(seg(t, born[i]! - 0.35, born[i]! + 0.15))); });
      ADDS.forEach((a, n) => {
        const o = keysIn[n]!, dupe = n === 7, end = dupe ? 67.4 : a.land;
        o.g.visible = t > a.at + 0.1 && t < end + 0.3;
        const pts: [number, V3][] = [[a.at + 0.1, enter], ...a.cmp.map((c, j): [number, V3] => { const p = at[ix(a.path[j]!)]!; return [c, [p.x + (a.h < a.path[j]! ? -0.4 : 0.4), p.y + 2.25, p.z + 0.9]]; })];
        if (!dupe) pts.push([a.land - 0.4, [at[ix(a.h)]!.x, at[ix(a.h)]!.y, 0]]);
        const ax = (j: 0 | 1 | 2) => keys(t, pts.map(([s, p]) => [s - (s === a.at + 0.1 ? 0 : 0.35), p[j]] as const), 0.55);
        o.g.position.set(ax(0), ax(1) + Math.sin(t * 3) * 0.06, ax(2));
        o.g.scale.setScalar(Math.max(0.001, outBack(seg(t, a.at + 0.1, a.at + 0.55)) * (1 - smooth(seg(t, end - 0.1, end + 0.3)))));
      });
      const showBoard = ci >= 0;
      board.g.visible = t > 35.4 && t < 70;
      board.g.position.set(-6.2, lerp(15, 9.1, bounce(seg(t, 35.4, 36))) + 7 * smooth(seg(t, 69, 69.8)), -1);
      board.g.scale.setScalar(1 + 0.05 * (showBoard ? Math.sin(Math.PI * seg(t, cur!.cmp[ci]!, cur!.cmp[ci]! + 0.3)) : 0));
      const last = ADDS.flatMap((a) => a.cmp.map((c, j) => ({ c, s: `${a.h} ${a.h < a.path[j]! ? '<' : a.h > a.path[j]! ? '>' : '='} ${a.path[j]}` }))).filter((e) => e.c <= t).pop();
      say.show(last?.s ?? '');
      pop(twice, t, 66.8, 69.8);
      pop(looks, t, 70.4, 75.6);
      shelf.position.set(0, lerp(-1, 0.36, smooth(seg(t, 77, 78.2))), 4.4);
      shelf.visible = t > 77;
      drops.forEach((d, i) => {
        const a = TAKE[i]! + 0.25, p = seg(t, a, a + 0.7);
        d.g.visible = p > 0;
        d.g.position.set(at[i]!.x, lerp(at[i]!.y, 1.58, bounce(p)) + (p >= 1 ? 0.25 * Math.max(0, Math.sin(t * 2.4 - i * 0.7)) * hold(t, 90, 99.6) : 0), lerp(0.4, 4.4, smooth(clamp(p * 1.6))));
      });
      pop(hand.g, t, 79.4, 89.6);
      const n = Math.max(0, taken);
      hand.to(keys(t, TAKE.map((a, i) => [a - 0.3, at[i]!.x] as const), 0.5), keys(t, TAKE.map((a, i) => [a - 0.3, at[i]!.y + 1.3] as const), 0.5) + (n ? 0.4 * Math.sin(Math.PI * seg(t, TAKE[n]! - 0.3, TAKE[n]! + 0.2)) : 0), -0.4);
    },
  };
}

/* ---------- 3 · a map: values, next event, range ---------- */
const SEEK = [{ h: 12, at: 127.4, fit: false }, { h: 15, at: 129.6, fit: true }, { h: 14, at: 132.4, fit: true }];
const RANGE: { h: number; at: number; take?: boolean }[] = [
  { h: 12, at: 145.4 }, { h: 9, at: 146.8 }, { h: 10, at: 148.6, take: true }, { h: 12, at: 150.2, take: true }, { h: 15, at: 151.8 }, { h: 14, at: 153.2, take: true },
];
function mapTree(k: Kit): Beat {
  const g = new THREE.Group();
  const at = HOURS.map((_, i) => new THREE.Vector3((i - 3) * 2.62, 9 - DEPTH[i]! * 2.95, -1));
  const rods = PARENT.map((p) => { const r = edge(k, C.cream, 0.16); if (p >= 0) g.add(r); return r; });
  const cards = HOURS.map((h, i) => {
    const b = k.block(2.45, 1.35, 1.1, C.plum, String(h), 1.4, C.cream);
    const note = k.box(2.45, 1.1, 0.9, C.paper, 0.2);
    note.position.set(0, -1.14, 0);
    const word = flip(k, h === 10 ? ['call', 'nap'] : [EVENT[h]!], 1.02, C.ink, 2.2);
    word.g.position.set(0, -1.14, 0.52);
    b.g.add(note, word.g);
    g.add(b.g);
    word.show(EVENT[h]!);
    return { ...b, note, word, i };
  });
  // the day as a line on the table, hour marks under their nodes
  const line = k.box(18.6, 0.5, 1.9, C.deep, 0.2);
  const marks = HOURS.map((h, i) => { const m = k.block(1.7, 0.6, 1.4, C.ochre), s = k.text(String(h), 1.25); s.rotation.x = -0.9; s.position.set(0, 0.5, 0.35); m.g.add(s); m.g.position.set(at[i]!.x, 0.85, 4.2); g.add(m.g); return m; });
  const ask = pointer(k, '13', C.rust);
  const floor = k.tag('floor: 12', 1.3, C.teal), ceil = k.tag('ceiling: 14', 1.3, C.sage);
  floor.position.set(at[3]!.x - 4.1, at[3]!.y + 0.4, 1); ceil.position.set(at[4]!.x + 0.4, at[4]!.y + 1.85, 1);
  const same = k.tag('key stays, value new', 1.35, C.ochre), best = k.tag('best so far', 1.3, C.sage);
  same.position.set(-2.8, 0.6, 2);
  const skips = [0, 6].map((i) => { const s = k.tag('skipped', 1.25, C.stone); s.position.set(at[i]!.x + (i ? -0.5 : 0.5), at[i]!.y + 1.7, 1); g.add(s); return s; });
  const eye = pointer(k, 'n', C.teal);
  g.add(line, ask.g, floor, ceil, same, best, eye.g);
  const PUT = [{ h: 12, at: 111.4 }, { h: 9, at: 112.6 }, { h: 10, at: 113.8 }];
  return {
    from: 100, to: 162, g,
    focus: (t) => {
      const spot = (h: number): V3 => [at[ix(h)]!.x, at[ix(h)]!.y, 0];
      const p = PUT[stepAt(t, PUT.map((x) => x.at))], s = SEEK[stepAt(t, SEEK.map((x) => x.at))], r = RANGE[stepAt(t, RANGE.map((x) => x.at))];
      if (r) return t < 155 ? spot(r.h) : null;
      if (s) return t < 134.8 ? spot(s.h) : t >= 136 && t < 138 ? spot(14) : null;
      return p && t < 115.6 ? spot(p.h) : null;
    },
    update(t) {
      const put = PUT[stepAt(t, PUT.map((x) => x.at))], seek = SEEK[stepAt(t, SEEK.map((x) => x.at))], rg = RANGE[stepAt(t, RANGE.map((x) => x.at))];
      const flipped = seg(t, 114, 114.6);
      cards.forEach((c, i) => {
        const h = HOURS[i]!, p = outBack(seg(t, 98.9 + i * 0.12, 99.6 + i * 0.12)), v = smooth(seg(t, 101.4 + i * 0.2, 102 + i * 0.2));
        c.g.visible = p > 0;
        c.g.scale.setScalar(Math.max(0.001, p));
        const me = (put?.h === h && t < 115.6) || (seek?.h === h && t < 134.8) || (rg?.h === h && t < 154.6);
        const got = RANGE.find((r) => r.take && r.h === h), taken = got ? smooth(seg(t, got.at, got.at + 0.4)) : 0;
        const chosen = h === 14 ? hold(t, 132.6, 142, 0.4) : h === 15 ? hold(t, 129.9, 132.6, 0.3) : 0;
        const off = (h === 8 ? hold(t, 147.4, 161.6) : h === 18 ? hold(t, 152.6, 161.6) : 0) + (t > 127.6 && t < 141 && [8, 9, 10].includes(h) ? hold(t, 127.8, 137, 0.4) * 0.7 : 0);
        c.g.position.copy(at[i]!);
        c.g.position.y += Math.sin(t * 1.5 + i) * 0.05 + taken * 0.25;
        c.g.position.z += (me ? 0.5 : 0) + taken * 0.5;
        c.mat.color.copy(col(C.plum)).lerp(col(C.teal), me ? 1 : 0).lerp(col(C.sage), Math.max(chosen, taken)).lerp(col(C.stone), off);
        c.note.scale.y = c.word.g.scale.y = Math.max(0.001, v) * (h === 10 ? Math.max(0.05, Math.abs(Math.cos(Math.PI * flipped))) : 1);
        c.note.position.y = -0.6 - 0.54 * v;
        c.note.material.color.copy(col(C.paper)).lerp(col(C.ochre), h === 10 ? hold(t, 114.3, 119) * 0.8 : 0).lerp(col(C.stone), off * 0.7);
        if (h === 10) c.word.show(flipped > 0.5 ? 'nap' : 'call');
      });
      const ps = cards.map((c) => c.g.position);
      rods.forEach((r, i) => { const p = PARENT[i]!; if (p >= 0) link(r, ps[p]!, ps[i]!, smooth(seg(t, 99.2 + i * 0.12, 100 + i * 0.12))); });
      line.position.set(0, lerp(-1, 0.28, smooth(seg(t, 117, 118))), 4.2);
      line.visible = t > 117;
      const band = smooth(seg(t, 143.6, 144.6));
      marks.forEach((m, i) => {
        pop(m.g, t, 117.8 + i * 0.12);
        const inside = i >= 2 && i <= 4;
        m.g.position.y = 0.85 + (inside ? 0.5 * band : 0) + 0.12 * Math.max(0, Math.sin(t * 2.2 - i * 0.8));
        m.mat.color.copy(col(C.ochre)).lerp(col(C.sage), inside ? band : 0).lerp(col(C.stone), inside ? 0 : band * 0.8);
      });
      pop(ask.g, t, 125.4, 142);
      ask.g.scale.multiplyScalar(0.72);
      ask.to((at[3]!.x + at[4]!.x) / 2, 1.2 + Math.sin(t * 3) * 0.1, 5.4);
      pop(floor, t, 138.6, 142); pop(ceil, t, 136.6, 142);
      pop(same, t, 114.8, 117.4);
      pop(best, t, 130.2, 135.6);
      best.position.set(keys(t, [[0, at[5]!.x + 1.9], [132.6, at[4]!.x + 2.2]], 0.6), keys(t, [[0, at[5]!.y + 1.7], [132.6, at[4]!.y + 1.75]], 0.6), 1.5);
      skips.forEach((s, n) => pop(s, t, n ? 153 : 147.6, 161));
      const trail = t < 120 ? PUT : t < 140 ? SEEK : RANGE;
      const [a, b] = t < 120 ? [110.6, 115.8] : t < 140 ? [126.6, 135] : [144.8, 155];
      pop(eye.g, t, a, b);
      eye.g.scale.multiplyScalar(0.72);
      eye.to(keys(t, trail.map((e) => [e.at - 0.3, at[ix(e.h)]!.x - 0.7] as const), 0.5), keys(t, trail.map((e) => [e.at - 0.3, at[ix(e.h)]!.y + 0.95] as const), 0.5), 0.3);
    },
  };
}

/* ---------- 4 · hash wall or ordered podium ---------- */
const TOP = [950, 880, 720, 610, 410], JUMBLE = [720, 880, 610, 950, 410];
const PEG: [number, number][] = [[0, 1], [1, 0], [1, 2], [2, 0], [2, 1]];
function compare(k: Kit): Beat {
  const g = new THREE.Group();
  const cols = [C.rust, C.ochre, C.teal, C.plum, C.sage];
  const wall = k.box(7.4, 7.2, 0.8, C.deep, 0.4);
  const holes = k.mob(k.rounded(2, 2, 0.4, 0.2), 9);
  const px = (c: number) => -5.2 + (c - 1) * 2.25, py = (r: number) => 6.2 - r * 2.2;
  const balls = JUMBLE.map((s) => { const o = new THREE.Group(), w = k.text(String(s), 1.25, [880, 410].includes(s) ? C.ink : C.cream, 1.7); w.position.z = 1.12; o.add(k.ball(0.98, cols[TOP.indexOf(s)]!), w); g.add(o); return { g: o }; });
  const bars = TOP.map((s, i) => { const b = k.block(1.75, 6.4 - i * 1.05, 1.7, cols[i]!, String(s), 1.25, [880, 410].includes(s) ? C.ink : C.cream); g.add(b.g); return { ...b, h: 6.4 - i * 1.05 }; });
  const hero = k.block(1.75, 5.6, 1.7, C.blush, '900', 1.25);
  const crown = k.lathe('crown', [[0.75, 0], [0.8, 0.5], [0.95, 1], [0.7, 0.75], [0, 0.55]], '#ffd77a');
  const a = k.tag('O(1), no order', 1.6, C.teal), b = k.tag('O(log n), in order', 1.6, C.sage);
  a.position.set(-5.2, 8.6, 0.6); b.position.set(5.4, 8.2, 0.6);
  const left = k.tag('hash set', 1.45, C.teal), right = k.tag('ordered', 1.45, C.sage);
  left.position.set(-5.2, 8.6, 0.6); right.position.set(6.1, 7.7, 0.6);
  g.add(wall, holes.m, hero.g, crown, a, b, left, right);
  const K = new THREE.Color();
  return {
    from: 162, to: 194, g,
    focus: (t) => track(t, [[165.6, [px(1), py(0), 1]], [167.4, [px(2), py(1), 1.6]], [169.6, null], [174.4, [1.2, 5.6, 1]], [176.6, null]]),
    update(t) {
      wall.position.set(-5.2, lerp(-5, 4, smooth(seg(t, 160.8, 162))), -0.6);
      for (let i = 0; i < 9; i++) holes.put(i, px(i % 3), py(Math.floor(i / 3)) + wall.position.y - 4, -0.2, 1, undefined, K.copy(col(C.sand)));
      holes.flush();
      balls.forEach((n, i) => {
        const s = 165.7 + i * 0.22, [r, c] = PEG[i]!, p = seg(t, s, s + 0.7), found = i === 2 ? hold(t, 167.4, 170, 0.3) : 0;
        n.g.visible = p > 0;
        hop(n.g, [px(rnd(i) > 0.5 ? 0 : 2), 0.6, 9], [px(c), py(r), 0.7], smooth(p), 2);
        n.g.position.z += found * 1.1 + Math.sin(t * 1.8 + i) * 0.05;
        n.g.scale.setScalar(1 + found * 0.18);
      });
      const make = smooth(seg(t, 183, 183.8));
      bars.forEach((o, i) => {
        const s = 174.4 + i * 0.28, p = outBack(seg(t, s, s + 0.6)), x = 1.1 + i * 1.95 + (i ? make * 1.95 : 0) - make * 0.9;
        o.g.visible = p > 0;
        o.g.scale.set(1, Math.max(0.001, p), 1);
        o.g.position.set(x, (o.h / 2) * p, 0.2);
      });
      const land = smooth(seg(t, 183.2, 184.2));
      hero.g.visible = t > 181.8;
      hero.g.position.set(1.1 + 1.95 - 0.9, 2.8 + Math.sin(Math.PI * land) * 0.6, lerp(12, 0.2, land));
      crown.visible = t > 176.4;
      crown.position.set(1.1 - make * 0.9, lerp(12, 6.4, bounce(seg(t, 176.4, 177.1))), 0.2);
      crown.rotation.y = t * 0.6;
      pop(left, t, 163, 178.4); pop(right, t, 175.6, 178.4);
      pop(a, t, 178.6); pop(b, t, 180);
    },
  };
}

const NODE_ADD = ['class Node:', '    def __init__(self, key):', '        self.key = key', '        self.left = None', '        self.right = None', '', 'def add(n, key):', '    if n is None:', '        return Node(key)', '    if key < n.key:', '        n.left = add(n.left, key)', '    if key > n.key:', '        n.right = add(n.right, key)', '    return n'];
const size = (n: number, more?: [string, string]): Watch => [['in the set', String(n)], ...(more ? [more] : [])];
const program: Program[] = [
  {
    from: 0, to: 26, file: 'my_day.py',
    code: ['# events arrive in any order', 'day = {}', 'day[12] = "lunch"', 'day[9] = "bank"', 'day[15] = "dentist"', 'print(list(day))', '', '# to see them by time: sort', 'print(sorted(day))', '', '# one more event? sort again', 'day[10] = "call"', 'print(sorted(day))'],
    typing: [{ from: 4.9, to: 7, a: 1, b: 6 }, { from: 12.6, to: 13.8, a: 8, b: 9 }, { from: 18, to: 19.4, a: 11, b: 13 }],
    steps: [
      { at: 7.2, line: 2, watch: [['events', '0']] },
      { at: 8.2, line: 3, watch: [['events', '1']] },
      { at: 9.3, line: 4, watch: [['events', '2']] },
      { at: 10.4, line: 5, watch: [['events', '3']] },
      { at: 11.6, line: 6, out: '[12, 9, 15]', watch: [['events', '3']] },
      { at: 14, line: 9, out: '[9, 12, 15]', watch: [['events', '3'], ['sorts', '1']] },
      { at: 19.8, line: 12, watch: [['events', '4'], ['sorts', '1']] },
      { at: 21.4, line: 13, out: '[9, 10, 12, 15]', watch: [['events', '4'], ['sorts', '2']] },
    ],
  },
  {
    from: 26, to: 74, file: 'tree_set.py', code: NODE_ADD,
    typing: [{ from: 26.2, to: 30.2, a: 1, b: 14 }],
    steps: ADDS.flatMap((a, n): Step[] => [
      { at: a.at, line: 0, in: n ? `busy = add(busy, ${a.h})` : 'busy = add(None, 12)', watch: size(n, ['key', String(a.h)]) },
      ...a.cmp.map((c, j): Step => { const p = a.path[j]!; return { at: c, line: a.h < p ? 11 : a.h > p ? 13 : 14, watch: size(n, ['at node', String(p)]) }; }),
      ...(n < 7 ? [{ at: a.land, line: 9, watch: size(n + 1, ['key', String(a.h)]) }] : []),
    ]),
  },
  {
    from: 74, to: 100, file: 'in_order.py',
    code: ['def in_order(n):', '    if n is None:', '        return []', '    return (in_order(n.left)', '            + [n.key]', '            + in_order(n.right))', '', 'print(in_order(busy))'],
    typing: [{ from: 74.2, to: 76.8, a: 1, b: 8 }],
    steps: [
      { at: 77, line: 8, watch: [['collected', '0']] },
      { at: 78.6, line: 4, watch: [['collected', '0'], ['go', 'left']] },
      ...TAKE.map((a, i): Step => ({ at: a, line: 5, watch: [['n.key', String(HOURS[i])], ['collected', String(i + 1)]] })),
      { at: 89.6, line: 8, out: '[8, 9, 10, 12, 14, 15, 18]', watch: [['collected', '7'], ['sorts', '0']] },
    ],
  },
  {
    from: 100, to: 120, file: 'tree_map.py',
    code: ['# a map: each key has a value', '# (Node now also stores a value)', 'def put(n, k, v):', '    if n is None:', '        return Node(k, v)', '    if k == n.key:', '        n.value = v', '    elif k < n.key:', '        n.left = put(n.left, k, v)', '    else:', '        n.right = put(n.right, k, v)', '    return n'],
    typing: [{ from: 100.2, to: 104.6, a: 1, b: 12 }],
    steps: [
      { at: 109.6, line: 0, in: 'day = put(day, 10, "nap")', watch: [['k', '10'], ['v', 'nap']] },
      { at: 111.4, line: 9, watch: [['k', '10'], ['n.key', '12']] },
      { at: 112.6, line: 11, watch: [['k', '10'], ['n.key', '9']] },
      { at: 113.8, line: 7, watch: [['n.key', '10'], ['n.value', 'nap']] },
    ],
  },
  {
    from: 120, to: 140, file: 'next_event.py',
    code: ['def next_after(n, hour):', '    best = None', '    while n:', '        if n.key >= hour:', '            best = n', '            n = n.left', '        else:', '            n = n.right', '    return best', '', 'e = next_after(day, 13)', 'print(e.key, e.value)'],
    typing: [{ from: 120.2, to: 123.8, a: 1, b: 12 }],
    steps: [
      { at: 125.2, line: 11, watch: [['hour', '13']] },
      { at: 126.2, line: 2, watch: [['hour', '13'], ['best', 'None']] },
      { at: 127.4, line: 8, watch: [['hour', '13'], ['n.key', '12'], ['best', 'None']] },
      { at: 129.6, line: 5, watch: [['hour', '13'], ['n.key', '15'], ['best', '15']] },
      { at: 131, line: 6, watch: [['hour', '13'], ['n.key', '15'], ['best', '15']] },
      { at: 132.4, line: 5, watch: [['hour', '13'], ['n.key', '14'], ['best', '14']] },
      { at: 133.8, line: 6, watch: [['hour', '13'], ['n', 'None'], ['best', '14']] },
      { at: 135, line: 9, watch: [['hour', '13'], ['best', '14']] },
      { at: 136.2, line: 12, out: '14 class', watch: [['hour', '13'], ['best', '14']] },
    ],
  },
  {
    from: 140, to: 162, file: 'between.py',
    code: ['def span(n, lo, hi):', '    if n is None:', '        return []', '    out = []', '    if n.key > lo:', '        out += span(n.left, lo, hi)', '    if lo <= n.key <= hi:', '        out += [n.key]', '    if n.key < hi:', '        out += span(n.right, lo, hi)', '    return out', '', 'print(span(day, 10, 14))'],
    typing: [{ from: 140.2, to: 143.8, a: 1, b: 13 }],
    steps: [
      { at: 144, line: 13, watch: [['lo', '10'], ['hi', '14']] },
      { at: 145.4, line: 6, watch: [['lo', '10'], ['hi', '14'], ['n.key', '12']] },
      { at: 146.8, line: 10, watch: [['lo', '10'], ['hi', '14'], ['n.key', '9']] },
      { at: 148.6, line: 8, watch: [['lo', '10'], ['hi', '14'], ['n.key', '10']] },
      { at: 150.2, line: 8, watch: [['lo', '10'], ['hi', '14'], ['n.key', '12']] },
      { at: 151.8, line: 6, watch: [['lo', '10'], ['hi', '14'], ['n.key', '15']] },
      { at: 153.2, line: 8, watch: [['lo', '10'], ['hi', '14'], ['n.key', '14']] },
      { at: 155.2, line: 13, out: '[10, 12, 14]', watch: [['looked at', '5 of 7'], ['skipped', '8, 18']] },
    ],
  },
  {
    from: 162, to: 194, file: 'leaderboard.py',
    code: ['# a built-in set uses hashing', 'scores = {720, 950, 410, 610, 880}', 'print(610 in scores)', 'print(scores)', '', '# a leaderboard needs order', 'top = sorted(scores, reverse=True)', 'print(top[:3])'],
    typing: [{ from: 162.2, to: 164.8, a: 1, b: 4 }, { from: 171.8, to: 174, a: 6, b: 8 }],
    steps: [
      { at: 165.6, line: 2, watch: [['scores', '5']] },
      { at: 167.4, line: 3, out: 'True', watch: [['scores', '5'], ['looks', '1']] },
      { at: 169.6, line: 4, out: '{720, 880, 610, 950, 410}', watch: [['scores', '5'], ['order', 'none']] },
      { at: 174.4, line: 7, watch: [['scores', '5'], ['order', 'high to low']] },
      { at: 176.6, line: 8, out: '[950, 880, 720]', watch: [['first', '950']] },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 25.6, 'A day that stays in order'],
    [26.4, 73.6, 'A set that lives in a tree'],
    [74.4, 99.6, 'Reading it in order'],
    [100.4, 119.6, 'A map: key and value'],
    [120.4, 139.6, 'What comes next?'],
    [140.4, 161.6, 'Everything in between'],
    [162.4, 193.4, 'Hash or tree?'],
  ],
  captions: [
    [4.8, 8, 'Your calendar is always in order. How?'],
    [8.2, 13.4, 'You add events [r:in any order] you like.'],
    [13.8, 17.8, 'A list can be [s:sorted] afterwards. That works.'],
    [18, 21.2, 'But then one more event arrives...'],
    [21.4, 25.6, 'Sort everything [r:again]? Can it stay in order?'],
    [26.4, 30.4, 'Meet the [t:tree set]: no doubles, always in order.'],
    [30.8, 34.2, 'We store busy hours. The first is the [t:root].'],
    [34.4, 38.8, '9 is smaller than 12, so it goes [p:left].'],
    [39, 43.2, '15 is bigger, so it goes [p:right].'],
    [43.4, 50.8, 'Each new hour just follows the signs down.'],
    [51, 55.4, 'Smaller: left. Bigger: right. Every time.'],
    [55.6, 58.6, 'Now 14. Bigger than 12: go right.'],
    [58.8, 63, 'Smaller than 15: go left. [s:That place is free.]'],
    [63.4, 66.2, 'What if we add 9 a second time?'],
    [66.4, 70, 'It meets itself. A set [r:keeps only one].'],
    [70.2, 73.8, 'A million keys? Only [s:about 20 looks].'],
    [74.2, 78.4, 'And the order? Go [p:left] as far as you can.'],
    [78.6, 83.8, 'Take the node, then visit its [p:right] side.'],
    [84, 89.4, 'Watch: they [s:fall straight down] in order.'],
    [89.6, 95, '8 to 18, sorted. And [s:nobody sorted anything].'],
    [95.2, 99.6, 'The order was inside the tree all along.'],
    [100.4, 105, 'Let every key [o:carry a note]: now it is a map.'],
    [105.2, 109.4, 'Key: the hour. Value: what happens then.'],
    [109.6, 113.6, 'The call at 10 becomes a nap. Walk to key 10...'],
    [113.8, 119.6, '...and swap the [o:value]. The key stays put.'],
    [120.4, 125, 'It is 1 pm. What is your [t:next event]?'],
    [125.2, 129.4, 'Nothing is at 13. And 12 is [r:too early]: go right.'],
    [129.6, 132.2, '15 fits! Remember it. Try [p:earlier]...'],
    [132.4, 136, '14 fits even better. Nothing closer.'],
    [136.2, 139.6, 'Next up is the [s:ceiling]. Just before: the [t:floor].'],
    [140.4, 145.2, 'And all events [s:from 10 to 14]?'],
    [145.4, 148.4, '9 is too early, so [r:skip all] to its left.'],
    [148.6, 151.6, '10 fits. 12 fits.'],
    [151.8, 155, '15 is too late: [r:skip all] to its right.'],
    [155.2, 161.6, 'A price slider in a shop works just like this.'],
    [162.4, 167.2, 'A [t:hash set] throws keys into numbered places.'],
    [167.4, 171.6, 'Finding one is [t:one jump], but the order is lost.'],
    [171.8, 178.4, 'A leaderboard must know who is [o:on top].'],
    [178.6, 182.6, 'So pick: fastest to find, or [s:always in order].'],
    [182.8, 187.4, 'New score 900? It slides into [s:second place].'],
    [187.6, 193.4, 'Next: trees that help you escape [r:a maze].'],
  ],
  shots: [
    [0, 0, 0, 5.4, 0, -22, 8, 37, 1.17],
    [4.4, 0, 0.4, 5.3, 0, -14, 10, 37, 1.17],
    [13, 0, 0.6, 5.3, 0, 8, 12, 36, 1.17],
    [25, 0, 0.4, 5.3, 0, 20, 10, 37, 1.17],
    [29, 1, 0, 6, 0, 14, 10, 37, 1.17],
    [40, 1, 0, 5.8, 0, -8, 13, 36, 1.17],
    [55, 1, 0, 5.8, 0, 12, 11, 36, 1.17],
    [68, 1, 0, 5.6, 0, -10, 13, 37, 1.17],
    [78, 1, 0, 5.2, 1, 4, 16, 38, 1.17],
    [90, 1, 0, 5, 1, -12, 20, 38, 1.17],
    [99, 1, 0, 5, 1, 10, 17, 38, 1.17],
    [102, 2, 0, 5.7, 0, 16, 9, 37, 1.08],
    [112, 2, -0.4, 5.6, 0, -4, 11, 36, 1.08],
    [122, 2, 0, 5, 0.8, 8, 16, 39, 1.08],
    [134, 2, 0.4, 4.9, 0.8, -8, 17, 39, 1.08],
    [146, 2, 0, 4.9, 0.8, 8, 18, 39, 1.08],
    [161, 2, 0, 4.9, 0.8, -8, 16, 39, 1.08],
    [164, 3, -4.4, 4.4, 0, -16, 10, 33, 1.1],
    [171.5, 3, -3.6, 4.6, 0, -4, 12, 34, 1.1],
    [175, 3, 0.4, 4.6, 0, 6, 12, 38, 1.1],
    [184, 3, 0.4, 4.2, 0.6, 14, 14, 39, 1.1],
    [194, 3, 0.4, 4.4, 0.6, -6, 12, 39, 1.1],
  ],
  build: (ctx) => playBeats(ctx, [phone, setTree, mapTree, compare]),
};
