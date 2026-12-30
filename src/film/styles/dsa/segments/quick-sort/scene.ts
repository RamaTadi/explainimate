import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { bounce, C, clamp, hold, keys, lerp, outBack, seg, smooth, stepAt } from '../../ease';
import { col, pop, type Clay, type Kit, type V3 } from '../../kit';
import { flip, pointer } from '../../pieces';
import type { Program, SegmentScene, Step, Watch } from '../../segment';

const K = new THREE.Color();

/** A clay peg person of a given height with a number on the chest. Origin at the feet. */
function person(k: Kit, h: number, word: string, color: string, size = 1.35) {
  const g = new THREE.Group();
  const body: Clay = k.lathe(`peg${h.toFixed(2)}`, [[0, 0], [0.86, 0.04], [0.92, 0.22], [0.78, h * 0.5], [0.5, h * 0.86], [0.3, h], [0, h + 0.02]], color);
  const head = k.ball(0.58, '#f0c79a');
  head.position.y = h + 0.42;
  for (const x of [-0.2, 0.2]) { const e = k.mesh(k.geo('pegeye', () => new THREE.SphereGeometry(0.075, 8, 6)), C.ink, false); e.position.set(x, 0.06, 0.54); head.add(e); }
  const n = k.tag(word, size, undefined, C.cream);
  n.position.set(0, Math.max(0.85, h * 0.42), 0.8);
  g.add(body, head, n);
  return { g, body, head, h };
}
const paint = (m: Clay, base: string, to: string, p: number) => { m.material.color.copy(col(base)).lerp(col(to), clamp(p)); };

/* ---------- 1 · one person splits the crowd ---------- */
const CROWD = [172, 160, 185, 168, 178, 155, 190], PIV = CROWD[0]!;
const SHORT = CROWD.filter((p) => p < PIV), TALL = CROWD.filter((p) => p > PIV);
function crowd(k: Kit): Beat {
  const g = new THREE.Group(), X = (i: number) => (i - 3) * 2.6;
  const stage = k.box(19.4, 0.6, 4.6, C.deep, 0.24);
  stage.position.set(0, 0.3, 0);
  const flags = [k.tag('shorter', 1.5, C.teal), k.tag('taller', 1.5, C.plum), k.tag('in place!', 1.5, C.sage)] as const;
  flags[0].position.set(X(0.4), 6.2, 0); flags[1].position.set(X(5.6), 8, 0); flags[2].position.set(X(3), 7, 0);
  g.add(stage, ...flags);
  const list = CROWD.map((v, i) => {
    const o = person(k, 1.5 + (v - 150) * 0.075, String(v), C.stone, 1.2);
    g.add(o.g);
    const end = v === PIV ? 3 : v < PIV ? SHORT.indexOf(v) : 4 + TALL.indexOf(v);
    const go = v === PIV ? 12.9 : v < PIV ? 11.2 + SHORT.indexOf(v) * 0.4 : 14 + TALL.indexOf(v) * 0.4;
    return { ...o, v, i, end, go };
  });
  return {
    from: 0, to: 22, g,
    focus: (t) => track(t, [[9, [list[0]!.g.position.x, 3, 1]], [10.8, null], [11.2, [X(1), 2.4, 1]], [13, null], [14, [X(5), 3, 1]], [15.6, null]]),
    update(t) {
      pop(stage, t, 0.2);
      list.forEach((o) => {
        const a = 0.6 + o.i * 0.25, p = smooth(seg(t, o.go, o.go + 1.3)), me = o.v === PIV;
        const pick = me ? smooth(seg(t, 9, 9.6)) : 0, cheer = Math.sin(Math.PI * seg(t, 18.6 + o.end * 0.15, 19.2 + o.end * 0.15));
        o.g.visible = t > a;
        o.g.position.set(lerp(X(o.i), X(o.end), p), lerp(12, 0.6, bounce(seg(t, a, a + 0.75))) + Math.abs(Math.sin(p * Math.PI * 3)) * 0.5 + (me ? hold(t, 9, 12.9, 0.4) * 0.7 : 0) + cheer * 0.5, Math.sin(Math.PI * p) * (o.end < o.i ? 2.2 : -1.6));
        o.g.rotation.set(0, Math.sin(t * 0.9 + o.i) * 0.15, Math.sin(t * 1.7 + o.i * 1.3) * 0.03 + Math.sin(p * Math.PI * 6) * 0.06);
        paint(o.body, C.stone, me ? C.ochre : o.v < PIV ? C.teal : C.plum, me ? pick : smooth(seg(t, o.go - 0.4, o.go)));
      });
      pop(flags[0], t, 12.6, 21.4); pop(flags[1], t, 15.4, 21.4); pop(flags[2], t, 16.6, 21.4);
    },
  };
}

/* ---------- 2 · partition with a wall ---------- */
const NUMS = [4, 7, 2, 8, 1, 5];
interface Look { at: number; v: number; i: number; small: boolean; wall: number }
const LOOKS: Look[] = [], WHERE = new Map<number, [number, number][]>(NUMS.map((v, i) => [v, [[0, i]]]));
const AT = [41, 44.6, 47.4, 51.6, 54.2], FINAL = 59, WALLS: [number, number][] = [[0, 0]];
{
  const a = [...NUMS];
  let wall = 0;
  const swap = (at: number, i: number, j: number) => { if (i !== j) { WHERE.get(a[i]!)!.push([at, j]); WHERE.get(a[j]!)!.push([at, i]); [a[i], a[j]] = [a[j]!, a[i]!]; } };
  AT.forEach((at, i) => {
    const v = a[i]!, small = v < 5;
    if (small) { swap(at + 1.2, i, wall); wall++; WALLS.push([at + 2, wall]); }
    LOOKS.push({ at, v, i, small, wall });
  });
  swap(FINAL, 5, wall);
}
function partition(k: Kit): Beat {
  const g = new THREE.Group(), X = (i: number) => (i - 2.5) * 3;
  const stage = k.box(19.4, 0.6, 4.6, C.deep, 0.24), felt = k.box(1, 0.2, 4, C.teal, 0.08);
  stage.position.y = 0.3;
  g.add(stage, felt);
  const list = NUMS.map((v) => { const o = person(k, 1.3 + v * 0.42, String(v), C.stone, 1.7); g.add(o.g); return { ...o, v }; });
  const wall = new THREE.Group();
  for (const z of [-1.2, 0, 1.2]) { const b = k.box(0.42, 2.4, 0.9, C.rust, 0.15); b.position.set(0, 1.2, z); wall.add(b); }
  const wt = k.tag('wall', 1.3, C.rust);
  wt.position.set(0, -0.35, 3.2);
  wall.add(wt);
  const eye = pointer(k, 'i', C.plum), piv = k.tag('pivot', 1.4, C.ochre), home = k.tag('home for good', 1.4, C.sage);
  g.add(wall, eye.g, piv, home);
  const says = LOOKS.map((e) => { const s = k.tag(e.small ? `${e.v} < 5, go left` : `${e.v} > 5, stay`, 1.45, e.small ? C.teal : C.plum); s.position.set(-4.8, 9, 0); g.add(s); return s; });
  return {
    from: 22, to: 78, g,
    focus: (t) => {
      const i = stepAt(t, AT), e = LOOKS[i];
      if (e && t < 57) { const o = list.find((q) => q.v === e.v)!; return [o.g.position.x, o.g.position.y + 1.6, 1.2]; }
      return track(t, [[33.4, [X(5), 2.6, 1.2]], [35, null], [37, [X(0) - 1.5, 2, 1.6]], [38.8, null], [FINAL, [X(3), 2.6, 1.2]], [61, null], [64, [X(3), 2.6, 1.2]], [66, null]]);
    },
    update(t) {
      stage.position.y = lerp(-1, 0.3, smooth(seg(t, 21, 22.2)));
      const w = keys(t, WALLS, 0.6), wx = X(0) - 1.5 + w * 3;
      felt.visible = w > 0.01;
      felt.scale.x = Math.max(0.01, w * 3);
      felt.position.set(X(0) - 1.5 + (w * 3) / 2, 0.66, 0);
      const cur = LOOKS[stepAt(t, AT)];
      list.forEach((o, n) => {
        const a = 22.6 + n * 0.25, path = WHERE.get(o.v)!, s = keys(t, path, 0.85), me = o.v === 5;
        const mv = path.slice(1).reduce((m, [q]) => m + Math.sin(Math.PI * seg(t, q, q + 0.85)), 0);
        const dir = path.slice(1).some(([q, to], j) => t >= q && t < q + 0.85 && to < path[j]![1]) ? 1 : -1;
        const look = cur?.v === o.v && !me ? hold(t, cur.at, cur.at + 1.4, 0.3) : 0;
        const joy = me ? Math.sin(Math.PI * seg(t, 64, 64.7)) : 0;
        o.g.visible = t > a;
        o.g.position.set(X(s), lerp(13, 0.62, bounce(seg(t, a, a + 0.75))) + look * 0.35 + mv * 0.6 + joy, mv * 2 * dir);
        o.g.rotation.z = Math.sin(t * 1.6 + n * 1.4) * 0.03;
        const seen = LOOKS.find((e) => e.v === o.v);
        if (me) paint(o.body, C.ochre, C.sage, seg(t, 64, 64.6)); else paint(o.body, C.stone, seen!.small ? C.teal : C.plum, smooth(seg(t, seen!.at + 0.5, seen!.at + 1)));
      });
      pop(wall, t, 37, 66);
      wall.position.set(wx, 0.6, 0);
      pop(eye.g, t, 40, 57.6);
      const io = list.find((o) => o.v === (cur?.v ?? 4))!;
      eye.to(keys(t, AT.map((a, i) => [a - 0.4, X(i)] as const), 0.5), io.h + 2.3 + Math.sin(t * 3) * 0.1);
      says.forEach((s, i) => pop(s, t, AT[i]! + 0.3, (AT[i + 1] ?? 57) - 0.2, 0.4));
      const p5 = list[5]!.g.position;
      pop(piv, t, 33.6, 63.6); piv.position.set(p5.x, p5.y + list[5]!.h + 2.1, p5.z);
      pop(home, t, 64.4, 77.4); home.position.set(X(3), list[5]!.h + 3, 0);
    },
  };
}

/* ---------- 3 · pivots on their steps ---------- */
interface Call { at: number; items: number[]; p: number; lo: number; level: number }
const CALLS: Call[] = [], TRIP = new Map<number, { x: [number, number][]; y: [number, number][]; set: number }>();
const LY = (l: number) => 7.6 - l * 2.32, DROP = 107;
{
  let clock = 86;
  NUMS.forEach((v, i) => TRIP.set(v, { x: [[0, i]], y: [[0, LY(0)]], set: 0 }));
  const go = (items: number[], lo: number, level: number) => {
    if (!items.length) return;
    const p = items[items.length - 1]!, low = items.filter((x) => x < p), high = items.filter((x) => x > p);
    CALLS.push({ at: clock, items, p, lo, level });
    const put = (v: number, x: number, l: number) => { const e = TRIP.get(v)!; e.x.push([clock + 0.9, x]); e.y.push([clock + 0.9, LY(l)]); };
    put(p, lo + low.length, level);
    TRIP.get(p)!.set = clock + 0.9;
    low.forEach((v, i) => put(v, lo + i, level + 1));
    high.forEach((v, i) => put(v, lo + low.length + 1 + i, level + 1));
    clock += level ? 3 : 3.6;
    go(low, lo, level + 1);
    go(high, lo + low.length + 1, level + 1);
  };
  go(NUMS, 0, 0);
}
const CALL_AT = CALLS.map((c) => c.at);
function steps(k: Kit): Beat {
  const g = new THREE.Group(), X = (i: number) => (i - 2.5) * 3.1, hues = [C.rust, C.ochre, C.teal, C.plum];
  const floor = k.box(19.4, 0.5, 3.4, C.deep, 0.2);
  floor.position.y = 0.25;
  g.add(floor);
  const balls = NUMS.map((v) => {
    const m = k.ball(0.84 + v * 0.04, C.stone), n = k.tag(String(v), 1.5, undefined, C.cream), o = new THREE.Group();
    const slab = k.box(2.5, 0.42, 2.4, C.deep, 0.16);
    o.add(m, n); g.add(o, slab);
    return { v, m, o, slab, trip: TRIP.get(v)!, r: 0.84 + v * 0.04, level: CALLS.find((c) => c.p === v)!.level, rank: [1, 2, 4, 5, 7, 8].indexOf(v) };
  });
  const crown = k.tag('pivot', 1.4, C.ochre), out = k.tag('sorted!', 1.6, C.sage);
  out.position.set(0, 4.6, 0);
  g.add(crown, out);
  return {
    from: 78, to: 116, g,
    focus: (t) => {
      const c = CALLS[stepAt(t, CALL_AT)];
      if (c && t < CALL_AT[CALL_AT.length - 1]! + 2.6) { const b = balls.find((q) => q.v === c.p)!; return [b.o.position.x, b.o.position.y, 1]; }
      return track(t, [[83.6, [X(0), LY(0), 1]], [85.2, null], [DROP + 1.2, [X(5), 1.4, 1]], [DROP + 3, null]]);
    },
    update(t) {
      floor.position.y = lerp(-1, 0.25, smooth(seg(t, 77, 78.2)));
      const cur = CALLS[stepAt(t, CALL_AT)];
      balls.forEach((b, i) => {
        const a = 78.6 + i * 0.25, s = smooth(seg(t, a, a + 0.8)), fall = DROP + b.level * 0.12, dn = seg(t, fall, fall + 0.9);
        const x = keys(t, b.trip.x, 0.9), y = keys(t, b.trip.y, 0.9), mv = b.trip.x.slice(1).reduce((m, [q]) => m + Math.sin(Math.PI * seg(t, q, q + 0.9)), 0);
        const inCall = cur && cur.items.includes(b.v) && t < DROP ? hold(t, cur.at, cur.at + 1.2, 0.3) : 0, isP = cur?.p === b.v ? 1 : 0;
        const done = seg(t, b.trip.set + 0.6, b.trip.set + 1.1), wave = Math.sin(Math.PI * seg(t, DROP + 2.4 + b.rank * 0.16, DROP + 3 + b.rank * 0.16));
        b.o.visible = s > 0;
        b.o.position.set(X(x), lerp(y, 0.5, bounce(dn)) + b.r + inCall * (0.15 + 0.45 * isP) + wave * 0.6 + Math.sin(t * 1.8 + i) * 0.04, (1 - s) * 14 + mv * 1.4);
        b.o.scale.setScalar(Math.max(0.001, s));
        b.m.material.color.copy(col(C.stone)).lerp(col(C.blush), inCall * 0.8 * (1 - isP)).lerp(col(hues[b.level]!), Math.max(done, isP * inCall)).lerp(col(C.sage), seg(t, DROP + 0.8, DROP + 1.4));
        const sp = outBack(seg(t, b.trip.set + 0.4, b.trip.set + 0.9)) * (1 - smooth(seg(t, DROP - 0.4, DROP)));
        b.slab.visible = sp > 0.01; b.slab.scale.setScalar(Math.max(0.001, sp));
        b.slab.position.set(X(b.rank), LY(b.level) - 0.22, 0);
      });
      const cp = balls.find((q) => q.v === (cur?.p ?? 5))!;
      const since = cur ? t - cur.at : 0;
      crown.visible = !!cur && t < DROP - 0.6;
      const q = outBack(clamp(since / 0.4));
      crown.scale.setScalar(Math.max(0.001, q));
      crown.position.set(cp.o.position.x, cp.o.position.y + cp.r + 0.95, cp.o.position.z);
      pop(out, t, DROP + 1.4, 115.4);
    },
  };
}

/* ---------- 4 · lucky and unlucky towers ---------- */
const RN = 15;
const rowOf = (c: number) => { let z = 0; while (((c + 1) >> z) % 2 === 0) z++; return 3 - z; };
function luck(k: Kit): Beat {
  const g = new THREE.Group(), P = 0.6;
  const tiles = k.mob(k.rounded(P * 0.92, P * 0.92, P * 1.6, 0.12), 2 * RN * RN, true);
  const bases = [-5, 5].map((x) => { const b = k.box(9.8, 0.4, 2, C.deep, 0.16); b.position.set(x, 0.2, 0); g.add(b); return b; });
  const goodT = k.tag('4 rounds', 1.45, C.sage), badT = k.tag('15 rounds', 1.45, C.rust);
  goodT.position.set(-5, 4.4, 0.6); badT.position.set(2.4, 7.6, 0.8);
  const good = k.plaque('O(n log n)', 'usual luck', C.sage), bad = k.plaque('O(n²)', 'worst luck', C.rust);
  good.rotation.y = 0.12; bad.rotation.y = -0.12;
  g.add(tiles.m, goodT, badT, good, bad);
  return {
    from: 116, to: 150, g,
    focus: (t) => track(t, [[137.6, [1.5, 4, 0.8]], [139.4, null], [141.2, [-5, 2, 0.8]], [143, null]]),
    update(t) {
      bases.forEach((b, i) => pop(b, t, 115.4 + i * 0.2));
      let n = 0;
      for (const side of [0, 1]) for (let r = 0; r < RN; r++) for (let c = 0; c < RN; c++, n++) {
        const here = side ? c >= r : r < 4 && rowOf(c) >= r, a = (side ? 124.4 + r * 0.5 : 117 + r * 1.3) + c * 0.04, p = here ? seg(t, a, a + 0.45) : 0;
        const piv = side ? c === r : rowOf(c) === r;
        K.copy(col(piv ? C.ochre : side ? C.rust : r % 2 ? C.sage : C.teal));
        const wave = Math.sin(t * 2 - r * 0.5 - c * 0.3) * 0.06;
        tiles.put(n, (side ? 5 : -5) + (c - 7) * P, 0.72 + r * P + (1 - outBack(p)) * 1.2, wave, p > 0 ? 1 : 0, undefined, K);
      }
      tiles.flush();
      pop(goodT, t, 122, 149.4); pop(badT, t, 132.2, 137);
      good.visible = t > 143; bad.visible = t > 144.6;
      good.position.set(-5, lerp(13, 0, bounce(seg(t, 143, 143.8))), 4.4);
      bad.position.set(5, lerp(14, 0, bounce(seg(t, 144.6, 145.4))), 4.4);
    },
  };
}

/* ---------- 5 · only the top three ---------- */
const SCORES = Array.from({ length: 48 }, (_, i) => (i * 29) % 48);
/** Rounds of quickselect with the last item as pivot: which items are still in the game. */
const ROUNDS: { p: number; keep: number[]; safe: number[] }[] = [];
{
  let a = [...SCORES], left = 3;
  const safe: number[] = [];
  while (left > 0 && a.length) {
    const p = a[a.length - 1]!, big = a.filter((x) => x > p);
    if (big.length >= left) a = big;
    else { safe.push(...big, p); left -= big.length + 1; a = a.filter((x) => x < p); }
    ROUNDS.push({ p, keep: left > 0 ? [...a] : [], safe: [...safe] });
  }
}
const ROUND_AT = ROUNDS.map((_, i) => 160.4 + i * (9 / ROUNDS.length));
function top3(k: Kit): Beat {
  const g = new THREE.Group();
  const floor = k.box(20, 0.4, 9.6, C.deep, 0.2);
  const bodies = k.mob(k.geo('mini', () => new THREE.CylinderGeometry(0.28, 0.6, 1, 14)), 48), heads = k.mob(k.geo('minihead', () => new THREE.SphereGeometry(0.4, 14, 10)), 48);
  g.add(floor, bodies.m, heads.m);
  const left = flip(k, ['48 left', ...ROUNDS.map((r) => `${r.keep.length + r.safe.length} left`), 'top 3!'], 1.6, C.cream), sign = k.block(5.6, 2, 0.8, C.plum);
  left.g.position.z = 0.48; sign.g.add(left.g);
  sign.g.position.set(0, 1, 6.4);
  g.add(sign.g);
  const gone = SCORES.map((v) => { const i = ROUNDS.findIndex((r) => !r.keep.includes(v) && !r.safe.includes(v)); return i < 0 ? Infinity : ROUND_AT[i]!; });
  const wins = [45, 46, 47];
  return {
    from: 150, to: 184, g,
    focus: (t) => track(t, [[156.6, [-8, 2, 3]], [158.4, null], [ROUND_AT[0]!, [0, 2.4, 0]], [ROUND_AT[0]! + 1.8, null], [170.4, [0, 4, 3]], [172.4, null]]),
    update(t) {
      floor.position.y = lerp(-1, 0.1, smooth(seg(t, 149, 150.2)));
      const end = smooth(seg(t, 170, 171.4)), n = stepAt(t, ROUND_AT);
      SCORES.forEach((v, i) => {
        const c = i % 12, r = Math.floor(i / 12), a = 150.2 + c * 0.1 + r * 0.15, p = seg(t, a, a + 0.6), w = wins.indexOf(v);
        const out = smooth(seg(t, gone[i]! + 0.3, gone[i]! + 1.1)), h = 0.7 + v * 0.042;
        const hop = w >= 0 ? end * Math.abs(Math.sin(t * 3 + w)) * 0.35 : 0.08 * Math.max(0, Math.sin(t * 2.4 - c * 0.7 + r));
        const x = lerp((c - 5.5) * 1.62, (w - 1) * 3.4, w >= 0 ? end : 0), z = lerp((r - 1.5) * 2.2, 2, w >= 0 ? end : 0);
        const y = 0.3 + lerp(11, 0, bounce(p)) + hop - out * 4.2, big = w >= 0 ? 1 + end * 0.9 : 1, on = p > 0 && out < 1 ? big : 0;
        const wi = ROUNDS.findIndex((q) => q.safe.includes(v)), won = wi < 0 ? 0 : smooth(seg(t, ROUND_AT[wi]!, ROUND_AT[wi]! + 0.4));
        const isP = n >= 0 && ROUNDS[n]!.p === v ? hold(t, ROUND_AT[n]!, ROUND_AT[n]! + 1.6, 0.3) : 0;
        K.copy(col(C.teal)).lerp(col(C.stone), smooth(seg(t, gone[i]!, gone[i]! + 0.4))).lerp(col(C.ochre), Math.max(isP, won));
        bodies.put(i, x, y + (h * big) / 2, z, on, on ? h * big : 0, K);
        K.copy(col('#f0c79a'));
        heads.put(i, x, y + h * big + 0.28 * big, z, on, undefined, K);
      });
      bodies.flush(); heads.flush();
      pop(sign.g, t, 153, 183.4);
      left.show(t > 170.4 ? 'top 3!' : n < 0 || t < ROUND_AT[n]! + 0.5 ? (n > 0 ? `${ROUNDS[n - 1]!.keep.length + ROUNDS[n - 1]!.safe.length} left` : '48 left') : `${ROUNDS[n]!.keep.length + ROUNDS[n]!.safe.length} left`);
    },
  };
}

/* ---------- the code ---------- */
const pw = (e: Look, wall: number): Watch => [['a[i]', String(e.v)], ['pivot', '5'], ['w', String(wall)]];
const program: Program[] = [
  {
    from: 0, to: 22, file: 'line_up.py',
    code: ['people = [172, 160, 185, 168,', '          178, 155, 190]', '', 'pick = people[0]', 'low = [p for p in people if p<pick]', 'high = [p for p in people if p>pick]', 'print(low, high)'],
    typing: [{ from: 4.9, to: 8.4, a: 1, b: 7 }],
    steps: [
      { at: 9, line: 4, watch: [['pick', '172']] },
      { at: 11.2, line: 5, watch: [['pick', '172'], ['low', '3 people']] },
      { at: 14, line: 6, watch: [['pick', '172'], ['low', '3 people'], ['high', '3 people']] },
      { at: 17, line: 7, out: '[160, 168, 155] [185, 178, 190]' },
    ],
  },
  {
    from: 22, to: 78, file: 'partition.py',
    code: ['def partition(a, lo, hi):', '    pivot = a[hi]', '    w = lo  # the wall', '    for i in range(lo, hi):', '        if a[i] < pivot:', '            a[i], a[w] = a[w], a[i]', '            w += 1', '    a[hi], a[w] = a[w], a[hi]', '    return w', '', 'nums = [4, 7, 2, 8, 1, 5]', 'print(partition(nums, 0, 5))', 'print(nums)'],
    typing: [{ from: 22.3, to: 27.6, a: 1, b: 9 }, { from: 27.8, to: 30.4, a: 11, b: 13 }],
    steps: [
      { at: 31, line: 12, watch: [['nums', '4 7 2 8 1 5']] },
      { at: 33.4, line: 2, watch: [['pivot', '5']] },
      { at: 37, line: 3, watch: [['pivot', '5'], ['w', '0']] },
      ...LOOKS.flatMap((e): Step[] => e.small
        ? [{ at: e.at, line: 5, watch: pw(e, e.wall - 1) }, { at: e.at + 1.2, line: 6, watch: pw(e, e.wall - 1) }, { at: e.at + 2, line: 7, watch: pw(e, e.wall) }]
        : [{ at: e.at, line: 5, watch: pw(e, e.wall) }]),
      { at: FINAL, line: 8, watch: [['pivot', '5'], ['w', '3']] },
      { at: 62, line: 12, out: '3', watch: [['pivot', '5'], ['w', '3']] },
      { at: 64, line: 13, out: '[4, 2, 1, 5, 7, 8]', watch: [['nums', '4 2 1 5 7 8']] },
    ],
  },
  {
    from: 78, to: 116, file: 'quick_sort.py',
    code: ['def qs(a):', '    if len(a) < 2:', '        return a', '    p = a[-1]', '    low = [x for x in a if x < p]', '    high = [x for x in a if x > p]', '    return qs(low) + [p] + qs(high)', '', 'print(qs([4, 7, 2, 8, 1, 5]))'],
    typing: [{ from: 78.3, to: 83, a: 1, b: 9 }],
    steps: [
      { at: 83.6, line: 9, watch: [['a', '4 7 2 8 1 5']] },
      ...CALLS.flatMap((c): Step[] => c.items.length < 2 ? [{ at: c.at, line: 3, watch: [['a', c.items.join(' ')], ['only one', 'done']] }] : [
        { at: c.at, line: 4, watch: [['a', c.items.join(' ')], ['p', String(c.p)]] },
        { at: c.at + 0.9, line: 5 }, { at: c.at + 1.7, line: 6 },
      ]),
      { at: DROP, line: 7, watch: [['pivots', 'all placed']] },
      { at: DROP + 1.6, line: 9, out: '[1, 2, 4, 5, 7, 8]' },
    ],
  },
  {
    from: 116, to: 150, file: 'luck.py',
    code: ['from random import choice, seed', 'seed(7)', 'def look(a, pick):', '    if len(a) < 2:', '        return 0', '    p = pick(a)', '    low = [x for x in a if x < p]', '    high = [x for x in a if x > p]', '    return (len(a) + look(low, pick)', '            + look(high, pick))', '', 'a = list(range(500))', 'print("smallest:", look(a, min))', 'print("random:", look(a, choice))'],
    typing: [{ from: 116.4, to: 122.4, a: 1, b: 10 }, { from: 133.8, to: 136.4, a: 12, b: 14 }],
    steps: [
      { at: 123.4, line: 9, watch: [['each round', 'looks at all']] },
      { at: 137.6, line: 13, out: 'smallest: 125249', watch: [['n', '500'], ['pivot', 'smallest']] },
      { at: 141.2, line: 14, out: 'random: 5115', watch: [['n', '500'], ['pivot', 'random']] },
    ],
  },
  {
    from: 150, to: 184, file: 'top3.py',
    code: ['def top(a, k):', '    if k < 1 or not a:', '        return []', '    p = a[-1]', '    big = [x for x in a if x > p]', '    if len(big) >= k:', '        return top(big, k)', '    low = [x for x in a if x < p]', '    k = k - len(big) - 1', '    return big + [p] + top(low, k)', '', 's = [i*29 % 48 for i in range(48)]', 'print(sorted(top(s, 3)))'],
    typing: [{ from: 150.3, to: 156, a: 1, b: 13 }],
    steps: [
      { at: 156.6, line: 12, watch: [['scores', '48'], ['k', '3']] },
      ...ROUNDS.map((r, i): Step => ({ at: ROUND_AT[i]!, line: 5, watch: [['p', String(r.p)], ['still in', String(r.keep.length + r.safe.length)]] })),
      { at: 170.4, line: 13, out: '[45, 46, 47]', watch: [['scores', '48'], ['k', '3']] },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 21.6, 'Line up by height!'],
    [22.4, 77.6, 'The pivot and the wall'],
    [78.4, 115.6, 'Again, on each side'],
    [116.4, 149.6, 'Good luck, bad luck'],
    [150.4, 171.6, 'Only the top three'],
    [172, 183.2, 'Fast, and in place'],
  ],
  captions: [
    [4.8, 8.4, 'A photo, please! Line up by height.'],
    [8.6, 11, 'Pick [o:one person]. Anyone.'],
    [11.2, 15.4, 'Shorter people go [t:left], taller ones go [p:right].'],
    [15.6, 21.6, 'Not sorted yet. But the picked one is [s:in place]!'],
    [22.4, 27.8, 'That is one round of [o:quick sort]. In detail:'],
    [28, 33, 'Six numbers, all mixed up.'],
    [33.2, 36.6, 'We pick the last one, 5. It is the [o:pivot].'],
    [36.8, 40.6, 'A [r:wall] marks where the small side ends.'],
    [40.8, 44.2, '4 is smaller than 5. The wall moves [t:behind it].'],
    [44.4, 47.2, '7 is bigger. It [p:just stays].'],
    [47.4, 51.4, '2 is smaller: [t:swap] it to the wall.'],
    [51.6, 54, '8 stays too.'],
    [54.2, 58.6, 'And 1 swaps to the small side.'],
    [58.8, 63.6, 'Last move: the pivot steps [o:to the wall].'],
    [63.8, 69.6, 'Left: all smaller. Right: all bigger. 5 is [s:home].'],
    [69.8, 77.6, 'One walk, and no second list. It all happens [s:in place].'],
    [78.4, 85.6, 'And now? Do the same [t:on each side].'],
    [85.8, 89.4, '5 stays on its step. The others go down.'],
    [89.6, 95.4, 'Each group picks [o:its own pivot].'],
    [95.6, 100.8, 'A group of one is done at once.'],
    [101, 106.6, 'The right side does the same.'],
    [106.8, 115.6, 'Now let them drop... and the row is [s:sorted].'],
    [116.4, 121.8, 'Lucky pivots land [s:in the middle].'],
    [122, 126.4, '15 items, and only [s:4 rounds].'],
    [126.6, 132, 'Unlucky ones sit at the edge: [r:one] leaves per round.'],
    [132.2, 137.2, 'So the tower grows and grows: [r:15 rounds].'],
    [137.4, 141, '500 numbers, bad pivots: [r:125249] looks.'],
    [141.2, 144.4, 'Pick at [s:random], and bad luck is rare.'],
    [144.6, 149.6, 'Usually [s:O(n log n)], at worst [r:O(n²)].'],
    [150.4, 156.2, '48 players. You only want the [o:top 3].'],
    [156.4, 160.2, 'Must we sort all of them? No!'],
    [160.4, 166, 'Split, keep the [t:winning side], forget the rest.'],
    [166.2, 170.2, 'And the best ones [o:light up].'],
    [170.4, 175.6, '...and there they are: the [o:top 3].'],
    [175.8, 183.2, 'Next: can we sort without comparing at all?'],
  ],
  shots: [
    [0, 0, 0, 4.2, 0, -22, 10, 36, 1.1],
    [6, 0, 0, 4.2, 0, -8, 13, 36, 1.1],
    [14, 0, 0, 4.4, 0, 8, 14, 37, 1.1],
    [21, 0, 0, 4.4, 0, 18, 11, 37, 1.1],
    [26, 1, 0, 4.3, 0, 18, 14, 37, 1.1],
    [41, 1, 0, 4.5, 0, 2, 13, 37, 1.1],
    [58, 1, 0, 4.5, 0, -14, 15, 37, 1.1],
    [77, 1, 0, 4.4, 0, 8, 12, 37, 1.1],
    [80.4, 2, 0, 5, 0, 16, 10, 39, 1.12],
    [96, 2, 0, 5, 0, -4, 11, 39, 1.12],
    [106, 2, 0, 4.8, 0, -14, 12, 39, 1.12],
    [115, 2, 0, 4, 0, 6, 13, 37, 1.12],
    [120, 3, -0.4, 4.6, 0, 14, 11, 39, 1.12],
    [132, 3, 0, 4.8, 0, -4, 12, 39, 1.12],
    [149, 3, 0, 4.6, 0.6, -14, 14, 39, 1.12],
    [153, 4, 0, 2.6, 0.6, -14, 24, 40],
    [164, 4, 0, 2.4, 0.6, 4, 26, 39],
    [173, 4, 0, 2.9, 1, 12, 18, 35, 1.02],
    [184, 4, 0, 2.9, 1, -8, 16, 35, 1.02],
  ],
  build: (ctx) => playBeats(ctx, [crowd, partition, steps, luck, top3]),
};
