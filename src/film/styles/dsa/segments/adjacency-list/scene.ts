import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { bounce, C, clamp, hold, keys, lerp, outBack, seg, smooth, stepAt } from '../../ease';
import { col, hop, pop, type Kit, type V3 } from '../../kit';
import { flip, grid, type Tint } from '../../pieces';
import type { Program, SegmentScene, Step } from '../../segment';
import { rods, v3 } from '../intro-graphs/lib';

const NAMES = [...'ABCDEF'];
const EDGES: [string, string][] = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['C', 'E'], ['E', 'F'], ['D', 'F']];
const LINE = [C.rust, C.teal, C.rust, C.ochre, C.teal, C.teal, C.rust];
/** The adjacency list, in the order the program builds it. */
const GRAPH: Record<string, string[]> = Object.fromEntries(NAMES.map((n) => [n, [] as string[]]));
EDGES.forEach(([a, b]) => { GRAPH[a]!.push(b); GRAPH[b]!.push(a); });
const no = (n: string) => NAMES.indexOf(n);

/* ---------- the metro map, used by three beats ---------- */
const SPOT: Record<string, [number, number]> = { A: [-7.2, 0.4], B: [-3.4, -3], C: [-3, 3], D: [1.6, -2.4], E: [2.6, 3.2], F: [7.2, 0] };
interface MapLook { station?: (n: string) => Tint & { 2?: number }; rail?: (i: number) => Tint; size?: (n: string) => number }
function metro(k: Kit) {
  const g = new THREE.Group(), lines = rods(k, EDGES.length, 0.26), K = new THREE.Color();
  const at = (n: string, y = 0.55): V3 => [SPOT[n]![0], y, SPOT[n]![1]];
  const ends = EDGES.map(([a, b]) => [v3(...at(a, 0.3)), v3(...at(b, 0.3))] as const);
  const stops = NAMES.map((n) => {
    const disc = k.lathe('station', [[1.25, 0], [1.3, 0.25], [1.15, 0.55], [0, 0.6]], C.cream), name = k.tag(n, 1.75);
    name.position.set(0, 0.75, 0.75);
    const o = new THREE.Group();
    o.add(disc, name);
    o.position.set(...at(n, 0));
    g.add(o);
    return { n, o, disc };
  });
  g.add(lines.m);
  return {
    g, at,
    render(t: number, from: number, look: MapLook = {}) {
      stops.forEach((s, i) => {
        const [hex, amt] = look.station?.(s.n) ?? [C.cream, 0];
        pop(s.o, t, from + i * 0.18);
        s.o.scale.multiplyScalar((look.size?.(s.n) ?? 1) * (1 + 0.02 * Math.sin(t * 2 + i)));
        s.disc.material.color.copy(col(C.cream)).lerp(col(hex), amt);
      });
      EDGES.forEach((_, i) => {
        const [hex, amt] = look.rail?.(i) ?? [LINE[i]!, 0];
        lines.put(i, ends[i]![0], ends[i]![1], smooth(seg(t, from + 0.8 + i * 0.25, from + 1.6 + i * 0.25)), K.copy(col(LINE[i]!)).lerp(col(hex), amt), 1);
      });
      lines.flush();
    },
  };
}
/** A little metro train. Origin on the rail. */
function train(k: Kit, color: string = C.plum) {
  const g = new THREE.Group(), body = k.box(2.1, 1, 0.95, color, 0.3), stripe = k.box(2.14, 0.16, 1, C.cream, 0.05);
  body.position.y = 0.85; stripe.position.y = 0.5;
  const panes = [-0.62, 0, 0.62].flatMap((x) => [1, -1].map((s) => { const w = k.box(0.42, 0.38, 0.06, '#ffe3a0', 0.03); w.position.set(x, 1.02, 0.49 * s); return w; }));
  g.add(body, stripe, ...panes);
  return g;
}
/** Moves the train along stations; p counts stations passed. */
function ride(o: THREE.Object3D, pts: V3[], p: number) {
  const i = Math.min(pts.length - 2, Math.max(0, Math.floor(p))), u = smooth(clamp(p - i)), a = pts[i]!, b = pts[i + 1]!;
  o.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u));
  o.rotation.y = -Math.atan2(b[2] - a[2], b[0] - a[0]);
}

/* ---------- 1 · the map, and a list of tracks ---------- */
const SCAN = EDGES.map((_, i) => 16.8 + i * 0.95);
function city(k: Kit): Beat {
  const g = new THREE.Group(), map = metro(k), t1 = train(k, C.plum), ask = k.tag('next to C?', 1.5, C.plum);
  // the edge list: seven tickets standing behind the map
  const cards = EDGES.map(([a, b], i) => { const c = k.block(2.3, 1.5, 0.5, C.cream, `${a} - ${b}`, 1.35), foot = k.box(1.2, 0.3, 0.9, LINE[i]!, 0.1); foot.position.y = -0.8; c.g.add(foot); g.add(c.g); return c; });
  const x = (i: number) => (i - 3) * 2.55;
  ask.position.set(map.at('C')[0] - 2.4, 0.6, 7.2);
  map.g.position.z = 1.4;
  g.add(map.g, t1, ask);
  const LOOP = ['A', 'B', 'D', 'F', 'E', 'C', 'A'].map((n) => { const p = map.at(n, 0.35); return [p[0], p[1], p[2] + 1.4] as V3; });
  return {
    from: 0, to: 28, g,
    focus: (t) => {
      const i = stepAt(t, SCAN);
      if (i >= 0 && t < 23.4) return [x(i), 2.2, -5];
      return track(t, [[8.4, [x(0), 2.2, -5]], [10, null], [15.4, [map.at('C')[0], 1.2, 4.4]], [16.6, null], [23.8, [map.at('C')[0], 1.2, 4.4]], [25.4, null]]);
    },
    update(t) {
      const i = t < 23.6 ? stepAt(t, SCAN) : -1, ans = hold(t, 23.8, 27.8, 0.4);
      map.render(t, 0.5, {
        station: (n) => (n === 'C' ? [C.plum, hold(t, 15.4, 27.8, 0.4) * 0.75] : [C.sage, GRAPH.C!.includes(n) ? ans : 0]),
        size: (n) => 1 + (n === 'C' ? 0.12 : GRAPH.C!.includes(n) ? 0.15 * ans : 0),
      });
      cards.forEach((c, n) => {
        const p = smooth(seg(t, 5.2 + n * 0.35, 6.2 + n * 0.35)), hit = EDGES[n]!.includes('C'), on = i === n ? hold(t, SCAN[n]!, SCAN[n]! + 0.95, 0.2) : 0, kept = hit && t > SCAN[n]! ? 1 - smooth(seg(t, 27, 27.8)) : 0;
        c.g.visible = p > 0;
        c.g.position.set(x(n), lerp(-2, 1.7, p) + on * 0.5 + Math.sin(t * 1.6 + n) * 0.03, -5 + on * 0.6);
        c.mat.color.copy(col(C.cream)).lerp(col(hit ? C.sage : C.rust), Math.max(on * (hit ? 1 : 0.55), kept * 0.85));
      });
      pop(t1, t, 2.8);
      ride(t1, LOOP, ((t * 0.62) % 6 + 6) % 6);
      pop(ask, t, 15.4, 23.6);
    },
  };
}

/* ---------- 2 · the adjacency matrix ---------- */
const FILL = EDGES.map((_, i) => 38.4 + i * 1.6);
function matrix(k: Kit): Beat {
  const g = new THREE.Group(), PIT = 1.5, f = grid(k, 6, 6, { pitch: PIT, standing: true, depth: 0.8 }), X0 = -1;
  f.g.position.x = X0;
  g.add(f.g);
  const at = (r: number, c: number): V3 => { const p = f.at(r, c); return [p[0] + X0, p[1], p[2]]; };
  const heads = NAMES.flatMap((n, i) => {
    const row = k.block(1.2, 1.2, 0.6, C.plum, n, 1.35, C.cream), c = k.block(1.2, 1.2, 0.6, C.teal, n, 1.35, C.cream), p = at(i, 0), q = at(0, i);
    row.g.position.set(p[0] - 1.75, p[1], 0.2); c.g.position.set(q[0], q[1] + 1.55, 0.2);
    g.add(row.g, c.g);
    return [{ ...row, i, side: 0 }, { ...c, i, side: 1 }];
  });
  const cells = NAMES.flatMap((_, r) => NAMES.map((__, c) => { const w = flip(k, ['0', '1'], 1.3); w.g.position.set(...at(r, c)); g.add(w.g); return { r, c, w }; }));
  const when = (r: number, c: number) => { const e = EDGES.findIndex(([a, b]) => (no(a) === r && no(b) === c) || (no(b) === r && no(a) === c)); return e < 0 ? Infinity : FILL[e]! + (no(EDGES[e]![0]) === r ? 0.1 : 0.55); };
  const yes = k.tag('A, B: joined', 1.4, C.sage), nope = k.tag('A, D: no track', 1.4, C.rust), mirror = k.tag('a mirror', 1.4, C.plum);
  yes.position.set(6.6, at(1, 0)[1], 1); nope.position.set(6.6, at(1, 0)[1], 1); mirror.position.set(6, at(4, 4)[1], 1);
  const verdict = k.plaque('O(1)', 'one look', C.sage);
  g.add(yes, nope, mirror, verdict);
  return {
    from: 28, to: 64, g,
    focus: (t) => {
      const i = stepAt(t, FILL);
      if (i >= 0 && t < 49.4) return at(no(EDGES[i]![0]), no(EDGES[i]![1]));
      return track(t, [[33, at(0, 0)], [34.6, null], [51.4, at(0, 1)], [53, null], [57.6, at(3, 3)], [59.4, null]]);
    },
    update(t) {
      const e = t < 49.6 ? stepAt(t, FILL) : -1, now = e >= 0 ? EDGES[e]! : null, waste = hold(t, 57.6, 63.6, 0.5), mir = hold(t, 47.6, 50.6, 0.5);
      const y = hold(t, 51.4, 53.8, 0.35), nn = hold(t, 53.8, 56.8, 0.35);
      const show = (r: number, c: number) => outBack(seg(t, 33 + (r + c) * 0.1, 33.5 + (r + c) * 0.1));
      f.render((r, c) => {
        const a = when(r, c), on = smooth(seg(t, a, a + 0.35)), look = r === 0 && c === 1 ? y : r === 0 && c === 3 ? nn : 0, one = a < Infinity;
        const lift = Math.sin(t * 1.5 - c * 0.5 + r * 0.4) * 0.04 + 0.7 * Math.sin(Math.PI * on) + look * 0.7 + (one ? 0 : waste * 0.12 * Math.sin(t * 3 + r + c)) + (r === c ? mir * 0.35 : 0);
        return { show: show(r, c), base: C.cream, tint: one && on > 0 ? [LINE[EDGES.findIndex((x) => x.includes(NAMES[r]!) && x.includes(NAMES[c]!))]!, on * 0.8] : r === c && mir ? [C.plum, mir * 0.55] : [look ? C.rust : C.stone, Math.max(look * 0.6, one ? 0 : waste * 0.75)], lift };
      });
      cells.forEach(({ r, c, w }) => {
        const a = when(r, c), on = smooth(seg(t, a, a + 0.35)), look = r === 0 && c === 1 ? y : r === 0 && c === 3 ? nn : 0;
        w.g.visible = show(r, c) > 0.9;
        w.show(t > a + 0.12 ? '1' : '0');
        w.g.position.z = at(r, c)[2] + Math.sin(t * 1.5 - c * 0.5 + r * 0.4) * 0.04 + 0.7 * Math.sin(Math.PI * on) + look * 0.7 + (a < Infinity ? 0 : waste * 0.12 * Math.sin(t * 3 + r + c)) + (r === c ? mir * 0.35 : 0) + 0.02;
      });
      heads.forEach((h) => {
        pop(h.g, t, 28.6 + h.i * 0.15 + h.side * 0.7);
        const on = now && now.includes(NAMES[h.i]!) ? hold(t, FILL[e]!, FILL[e]! + 1.55, 0.25) : 0, look = (h.side ? (h.i === 1 ? y : h.i === 3 ? nn : 0) : h.i === 0 ? Math.max(y, nn) : 0);
        h.g.scale.multiplyScalar(1 + 0.22 * Math.max(on, look));
        h.mat.color.copy(col(h.side ? C.teal : C.plum)).lerp(col(C.rust), Math.max(on, look) * 0.8);
      });
      pop(yes, t, 51.5, 53.9); pop(nope, t, 54, 56.8); pop(mirror, t, 47.8, 50.6);
      verdict.visible = t > 55.4;
      verdict.position.set(6.5, lerp(13, 0, bounce(seg(t, 55.4, 56.2))), 2.4);
      verdict.rotation.y = -0.14;
      verdict.scale.setScalar(0.82);
    },
  };
}

/* ---------- 3 · everyone keeps their own list ---------- */
const BUILD = EDGES.map((_, i) => 73.6 + i * 2.7);
function lists(k: Kit): Beat {
  const g = new THREE.Group(), PIT = 1.56, KX = -7.4, y = (i: number) => 1 + (5 - i) * PIT, x = (j: number) => KX + 2.35 + j * 1.75;
  const rails = k.mob(k.rounded(8, 0.26, 1.7, 0.1), 6), K = new THREE.Color();
  g.add(rails.m);
  const keys = NAMES.map((n) => { const b = k.block(1.5, 1.3, 1.4, C.plum, n, 1.4, C.cream); g.add(b.g); return b; });
  const map = metro(k);
  map.g.scale.setScalar(0.47); map.g.rotation.x = 0.95; map.g.position.set(5.6, 4.7, 0.2);
  g.add(map.g);
  map.g.updateMatrix();
  const P = new THREE.Vector3(), on = (n: string): V3 => { P.set(...map.at(n)).applyMatrix4(map.g.matrix); return [P.x, P.y, P.z]; };
  const seat = new Map<string, number>(NAMES.map((n) => [n, 0]));
  // each edge puts b on a's shelf, then a on b's shelf
  const drops = EDGES.flatMap(([a, b], e) => ([[a, b, 0.1], [b, a, 1.3]] as const).map(([own, what, dt]) => {
    const j = seat.get(own)!; seat.set(own, j + 1);
    const c = k.block(1.5, 1.2, 1.3, LINE[e]!, what, 1.35, LINE[e] === C.ochre ? C.ink : C.cream);
    g.add(c.g);
    return { own, j, at: BUILD[e]! + dt, from: on(what), ...c };
  }));
  const edge = flip(k, EDGES.map(([a, b]) => `${a} - ${b}`), 1.7, C.cream), sign = k.block(4.2, 1.9, 0.8, C.deep);
  edge.g.position.z = 0.46;
  sign.g.add(edge.g);
  const cs = k.tag('next to C', 1.15, C.sage), ph = new THREE.Group(), shell = k.box(3.4, 6, 0.5, C.ink, 0.4), glass = k.box(3, 5.3, 0.2, C.paper, 0.2);
  glass.position.z = 0.24;
  ph.add(shell, glass);
  const people = [C.rust, C.teal, C.ochre, C.sage].map((c, i) => { const r = new THREE.Group(), b = k.ball(0.36, c), l = k.box(1.5, 0.3, 0.1, C.stone, 0.05); b.scale.z = 0.4; b.position.x = -0.9; l.position.x = 0.45; r.add(b, l); r.position.set(0, 1.8 - i * 1.2, 0.42); ph.add(r); return r; });
  cs.position.set(x(2) + 3.1, y(2), 1.2);
  g.add(sign.g, cs, ph);
  return {
    from: 64, to: 108, g,
    focus: (t) => {
      const i = stepAt(t, drops.map((d) => d.at));
      if (i >= 0 && t < 92.4) return [x(drops[i]!.j), y(no(drops[i]!.own)), 0.9];
      return track(t, [[67, [KX, y(0), 0.8]], [68.6, null], [96.4, [x(1), y(2), 0.9]], [98.4, null], [101, [x(1), y(4), 0.9]], [102.6, null]]);
    },
    update(t) {
      const e = stepAt(t, BUILD), live = e >= 0 && t < BUILD[6]! + 2.7, askC = hold(t, 96.4, 100.6, 0.4), all = hold(t, 101, 104.2, 0.4);
      NAMES.forEach((_, i) => { const p = smooth(seg(t, 65 + i * 0.14, 65.8 + i * 0.14)); rails.put(i, KX + 3.2 + (1 - p) * -6, y(i) - 0.75, 0, p, undefined, K.copy(col(C.deep))); });
      rails.flush();
      keys.forEach((b, i) => {
        pop(b.g, t, 67 + i * 0.18);
        const now = live && drops.some((d) => d.own === NAMES[i] && t >= d.at && t < d.at + 1.2) ? 1 : 0;
        b.g.position.set(KX, y(i) + Math.sin(t * 1.5 + i) * 0.02, 0.1 + (i === 2 ? askC * 0.8 : 0));
        b.g.scale.multiplyScalar(1 + 0.1 * now);
        b.mat.color.copy(col(C.plum)).lerp(col(C.rust), i === 2 ? askC : now * 0.7);
      });
      drops.forEach((d, n) => {
        const p = smooth(seg(t, d.at, d.at + 0.85)), i = no(d.own), to: V3 = [x(d.j), y(i), 0.1], count = all * clamp(1 - Math.abs((t - 101.2) * 7 - n) / 1.6);
        d.g.visible = t > d.at;
        hop(d.g, d.from, to, p, 1.2);
        d.g.position.z += Math.sin(Math.PI * p) * 2 + (d.own === 'C' ? askC * 0.8 : 0) + count * 0.6;
        d.g.position.y += p >= 1 ? Math.sin(t * 1.5 + i) * 0.02 : 0;
        d.g.scale.setScalar(lerp(0.5, 1, p));
      });
      const gone = smooth(seg(t, 103.4, 104.4));
      map.g.position.set(5.6 + gone * 14, 4.7, 0.2);
      map.render(t, 65.4, {
        station: (n) => [C.rust, live && EDGES[e]!.includes(n) ? 0.8 * hold(t, BUILD[e]!, BUILD[e]! + 2.7, 0.3) : 0],
        rail: (i) => (live && i !== e ? [C.stone, 0.6] : [LINE[i]!, 0]),
        size: (n) => (live && EDGES[e]!.includes(n) ? 1.2 : 1),
      });
      edge.show(e >= 0 ? `${EDGES[e]![0]} - ${EDGES[e]![1]}` : 'A - B');
      pop(sign.g, t, 73.2, 93);
      sign.g.position.set(5.6, 8.7 + Math.sin(t * 1.6) * 0.05, 0.4);
      pop(cs, t, 96.8, 100.6);
      const pin = smooth(seg(t, 103.8, 105));
      ph.visible = pin > 0;
      ph.position.set(lerp(18, 5.2, pin), 4.6 + Math.sin(t * 1.7) * 0.1, 1.4);
      ph.rotation.set(0, -0.25 + Math.sin(t * 0.9) * 0.05, 0.05);
      people.forEach((r, i) => pop(r, t, 104.8 + i * 0.25));
    },
  };
}

/* ---------- 4 · which one grows faster ---------- */
const SIZE = [{ at: 113.4, n: 6 }, { at: 117.6, n: 12 }, { at: 121.8, n: 24 }];
function size(k: Kit): Beat {
  const g = new THREE.Group(), N = 24, P = 0.47, MX = -4.2, LX = 5.6, K = new THREE.Color();
  const mob = k.mob(k.rounded(0.42, 0.42, 0.42, 0.07), N * N + N * 4);
  g.add(mob.m);
  const link = (n: number, r: number, c: number) => { const d = (((c - r) % n) + n) % n; return d === 1 || d === n - 1 || d === n / 2 - 1 || d === n / 2 + 1; };
  const a = k.tag('matrix', 1.45, C.rust), b = k.tag('lists', 1.45, C.sage);
  const nums = [flip(k, ['36', '144', '576'], 1.9, C.cream), flip(k, ['24', '48', '96'], 1.9, C.cream)], boards = [k.block(3.8, 2.1, 0.8, C.rust), k.block(3.2, 2.1, 0.8, '#76935a')];
  boards.forEach((o, i) => { nums[i]!.g.position.z = 0.46; o.g.add(nums[i]!.g); g.add(o.g); });
  const big = k.plaque('O(n²)', 'every pair', C.rust), small = k.plaque('O(n + e)', 'only real links', C.sage);
  a.position.set(MX, 0.5, 7.4); b.position.set(LX, 0.5, 7.4);
  g.add(a, b, big, small);
  return {
    from: 108, to: 142, g,
    focus: (t) => track(t, [[113.4, [MX, 1, 0]], [115, null], [117.6, [MX, 1, 0]], [119.2, null], [121.8, [MX, 1, 0]], [123.6, null], [131.4, [MX, 1, 0]], [133, null]]),
    update(t) {
      const s = Math.max(0, stepAt(t, SIZE.map((x) => x.at))), n = t < 110 ? 0 : t < SIZE[0]!.at ? 6 : SIZE[s]!.n, start = t < SIZE[0]!.at ? 109.4 : SIZE[s]!.at, old = s ? SIZE[s - 1]!.n : 0;
      const wob = t > 125.6 ? 1 : 0;
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        const inside = r < n && c < n, isOld = r < old && c < old, d = Math.max(r, c) - old, first = s === 0 ? (r + c) * 0.08 : d * 0.09;
        const show = !inside ? 0 : isOld ? 1 : outBack(seg(t, (s === 0 ? 109.4 : start) + first, (s === 0 ? 109.4 : start) + first + 0.5)), one = n > 0 && link(n, r, c);
        const wave = Math.sin(t * 2.2 - Math.hypot(r - 11.5, c - 11.5) * 0.7) * 0.12 * wob;
        const off = (n - 1) / 2;
        mob.put(r * N + c, MX + (c - off) * P, 0.25 + wave + (one ? 0.16 : 0), (r - off) * P, show, undefined, K.copy(col(C.cream)).lerp(col(one ? C.rust : C.stone), one ? 0.9 : 0.35));
      }
      for (let r = 0; r < N; r++) for (let c = 0; c < 4; c++) {
        const off = (n - 1) / 2, isOld = r < old, show = r >= n ? 0 : isOld ? 1 : outBack(seg(t, (s === 0 ? 110 : start) + (r - old) * 0.09, (s === 0 ? 110 : start) + (r - old) * 0.09 + 0.5));
        mob.put(N * N + r * 4 + c, LX + (c - 1.5) * P, 0.41 + 0.05 * Math.sin(t * 2.2 - r * 0.5) * wob, (r - off) * P, show, undefined, K.copy(col(C.sage)));
      }
      mob.flush();
      pop(a, t, 110.6, 125.4); pop(b, t, 111, 125.4);
      a.position.z = b.position.z = keys(t, SIZE.map((x) => [x.at, (x.n * P) / 2 + 1.7] as const), 1);
      const fly = smooth(seg(t, 131.4, 132.4));
      boards.forEach((o, i) => {
        o.g.visible = t > SIZE[0]!.at && fly < 1;
        o.g.position.set(i ? LX : MX, lerp(13, 2.6, bounce(seg(t, SIZE[0]!.at, SIZE[0]!.at + 0.8))) + Math.sin(t * 1.6 + i) * 0.05 + fly * 10, -6.4);
        o.g.scale.setScalar(1 + 0.14 * Math.sin(Math.PI * seg(t, start + 0.4, start + 1.2)));
        nums[i]!.show(String(i ? n * 4 || 24 : n * n || 36));
      });
      [big, small].forEach((o, i) => {
        const at = 131.6 + i * 1.6;
        o.visible = t > at;
        o.position.set(i ? 4.6 : -4, lerp(13, 0, bounce(seg(t, at, at + 0.8))), 5.6);
        o.rotation.y = (i ? -0.1 : 0.1) + Math.sin(t * 0.8 + i) * 0.03;
      });
    },
  };
}

/* ---------- 5 · BFS over the lists ---------- */
interface Ev { kind: 'pop' | 'look'; at: string; n: string; j: number; fresh: boolean; t: number; stops: number; queue: string }
const BFS: Ev[] = (() => {
  const out: Ev[] = [], stops: Record<string, number> = { A: 0 }, q = ['A'];
  let t = 153;
  while (q.length) {
    const at = q.shift()!;
    out.push({ kind: 'pop', at, n: at, j: -1, fresh: false, t, stops: stops[at]!, queue: q.join(' ') || 'empty' });
    t += 1;
    GRAPH[at]!.forEach((n, j) => {
      const fresh = stops[n] === undefined;
      if (fresh) { stops[n] = stops[at]! + 1; q.push(n); }
      out.push({ kind: 'look', at, n, j, fresh, t, stops: stops[n]!, queue: q.join(' ') || 'empty' });
      t += fresh ? 1.4 : 0.95;
    });
  }
  return out;
})();
const DONE = BFS[BFS.length - 1]!.t + 1;
const FOUND: Record<string, { t: number; d: number }> = Object.fromEntries([['A', { t: 150.2, d: 0 }], ...BFS.filter((e) => e.fresh).map((e) => [e.n, { t: e.t, d: e.stops }] as const)]);
const HUE = [C.rust, C.ochre, C.sage, C.teal];
function route(k: Kit): Beat {
  const g = new THREE.Group(), map = metro(k), cab = train(k, C.plum), Z = -1.8;
  map.g.position.z = Z;
  const counts = NAMES.map((n) => { const o = k.tag(String(FOUND[n]!.d), 1.35, HUE[FOUND[n]!.d]!), p = map.at(n); o.position.set(p[0] + 1.5, 2.7, p[2] + Z); g.add(o); return { n, o }; });
  // the list being read, on a shelf in front
  const shelf = k.box(9.6, 0.5, 2, C.deep, 0.2), key = k.block(1.8, 1.6, 1.5, C.plum), kw = flip(k, NAMES, 1.6, C.cream);
  kw.g.position.z = 0.82; key.g.add(kw.g);
  const slots = [0, 1, 2].map(() => { const b = k.block(1.8, 1.6, 1.5, C.cream), w = flip(k, NAMES, 1.6); w.g.position.z = 0.82; b.g.add(w.g); g.add(b.g); return { ...b, w }; });
  const three = k.tag('3 stops', 1.7, C.teal), SX = (j: number) => -1.2 + j * 2.2, FZ = 6;
  three.position.set(0, 0.9, 6);
  g.add(map.g, cab, shelf, key.g, three);
  const spot = (n: string, y = 1): V3 => { const p = map.at(n, y); return [p[0], p[1], p[2] + Z]; };
  const PATH = ['A', 'B', 'D', 'F'].map((n) => spot(n, 0.35)), RAILS = [0, 2, 6];
  return {
    from: 142, to: 194, g,
    focus: (t) => {
      const i = stepAt(t, BFS.map((e) => e.t));
      if (i >= 0 && t < DONE) { const e = BFS[i]!; return e.kind === 'pop' ? spot(e.at) : e.fresh ? spot(e.n) : [SX(e.j), 1.8, FZ + 0.8]; }
      return track(t, [[149.2, spot('A')], [152, null], [DONE + 0.4, spot('F')], [DONE + 2, null]]);
    },
    update(t) {
      const i = stepAt(t, BFS.map((e) => e.t)), e = i >= 0 && t < DONE ? BFS[i]! : null, trip = hold(t, DONE + 0.4, 193, 0.5), rip = t > 186.4 ? 1 : 0;
      map.render(t, 141.2, {
        station: (n) => [HUE[FOUND[n]!.d]!, smooth(seg(t, FOUND[n]!.t + 0.1, FOUND[n]!.t + 0.5)) * 0.85],
        size: (n) => 1 + (e?.at === n ? 0.16 : 0) + 0.3 * Math.sin(Math.PI * seg(t, FOUND[n]!.t, FOUND[n]!.t + 0.7)) + rip * 0.12 * Math.max(0, Math.sin(t * 3 - FOUND[n]!.d * 1.2)),
        rail: (r) => (trip && !RAILS.includes(r) ? [C.stone, trip * 0.7] : e?.kind === 'look' && EDGES[r]!.includes(e.at) && EDGES[r]!.includes(e.n) ? ['#ffe3a0', 0.7 * Math.sin(Math.PI * seg(t, e.t, e.t + 0.95))] : [LINE[r]!, 0]),
      });
      counts.forEach((c) => pop(c.o, t, FOUND[c.n]!.t + 0.25));
      const inn = smooth(seg(t, 151, 152.2)) * (1 - smooth(seg(t, DONE + 0.2, DONE + 1.2)));
      shelf.position.set(-0.6, lerp(-1, 0.25, inn), FZ);
      shelf.visible = inn > 0.01;
      const cur = e ?? BFS[0]!, born = BFS.filter((x) => x.kind === 'pop' && x.t <= Math.max(t, 153)).pop()!.t, flipIn = e ? outBack(seg(t, born, born + 0.4)) : 0, y = 1.3;
      kw.show(cur.at);
      key.g.visible = flipIn > 0.02;
      key.g.scale.setScalar(Math.max(0.001, flipIn));
      key.g.position.set(-4, y, FZ);
      slots.forEach((s, j) => {
        const n = GRAPH[cur.at]![j], p = n && e ? outBack(seg(t, born + 0.15 + j * 0.12, born + 0.55 + j * 0.12)) : 0, me = BFS.find((x) => x.kind === 'look' && x.at === cur.at && x.j === j);
        s.g.visible = p > 0.02;
        s.g.scale.setScalar(Math.max(0.001, p));
        if (!n || !me) return;
        s.w.show(n);
        const on = smooth(seg(t, me.t, me.t + 0.25));
        s.g.position.set(SX(j), y + 0.5 * Math.sin(Math.PI * seg(t, me.t, me.t + 0.6)), FZ);
        s.mat.color.copy(col(C.cream)).lerp(col(me.fresh ? HUE[me.stops]! : C.stone), on * 0.85);
      });
      pop(cab, t, 143.6);
      const go = clamp((t - DONE - 1.4) / 5.4) * 3;
      ride(cab, PATH, go);

      cab.position.y += 0.42;
      pop(three, t, DONE + 1.3, 190);
    },
  };
}

const program: Program[] = [
  {
    from: 0, to: 28, file: 'tracks.py',
    code: ['# each track joins two stations', 'edges = [("A", "B"), ("A", "C"),', '         ("B", "D"), ("C", "D"),', '         ("C", "E"), ("E", "F"),', '         ("D", "F")]', '', 'def near(x):', '    found = []', '    for a, b in edges:', '        if a == x: found.append(b)', '        if b == x: found.append(a)', '    return found', '', 'print(near("C"))'],
    typing: [{ from: 4.9, to: 8.2, a: 1, b: 5 }, { from: 11.4, to: 15.2, a: 7, b: 14 }],
    steps: [
      { at: 8.4, line: 2, watch: [['stations', '6'], ['tracks', '7']] },
      { at: 15.4, line: 14, watch: [['x', 'C']] },
      ...EDGES.map(([a, b], i): Step => ({ at: SCAN[i]!, line: a === 'C' ? 10 : b === 'C' ? 11 : 9, watch: [['a, b', `${a}, ${b}`], ['checked', String(i + 1)], ['found', EDGES.slice(0, i + 1).filter((e) => e.includes('C')).map(([p, q]) => (p === 'C' ? q : p)).join(' ') || '-']] })),
      { at: 23.8, line: 14, out: "['A', 'D', 'E']", watch: [['checked', '7'], ['found', 'A D E']] },
    ],
  },
  {
    from: 28, to: 64, file: 'matrix.py',
    code: ['names = "ABCDEF"', 'm = [[0] * 6 for _ in names]', '', 'for a, b in edges:', '    i = names.index(a)', '    j = names.index(b)', '    m[i][j] = 1', '    m[j][i] = 1', '', 'print(m[0][1], m[0][3])', 'print(sum(map(sum, m)), "of 36")'],
    typing: [{ from: 28.2, to: 32.8, a: 1, b: 8 }, { from: 49.6, to: 51.2, a: 10, b: 11 }],
    steps: [
      { at: 33, line: 2, watch: [['rows', '6'], ['columns', '6']] },
      { at: 37, line: 4, watch: [['a', 'A'], ['b', 'B']] },
      ...EDGES.flatMap(([a, b], i): Step[] => [
        { at: FILL[i]!, line: 7, watch: [['a, b', `${a}, ${b}`], ['i', String(no(a))], ['j', String(no(b))]] },
        { at: FILL[i]! + 0.8, line: 8 },
      ]),
      { at: 51.4, line: 10, out: '1 0', watch: [['m[0][1]', '1'], ['m[0][3]', '0']] },
      { at: 57.6, line: 11, out: '14 of 36', watch: [['boxes', '36'], ['used', '14']] },
    ],
  },
  {
    from: 64, to: 108, file: 'lists.py',
    code: ['graph = {name: [] for name in names}', '', 'for a, b in edges:', '    graph[a].append(b)', '    graph[b].append(a)', '', 'print(graph["C"])', 'used = sum(map(len, graph.values()))', 'print(used, "boxes")'],
    typing: [{ from: 64.2, to: 66.8, a: 1, b: 1 }, { from: 69.4, to: 72.2, a: 3, b: 5 }, { from: 93.4, to: 96.2, a: 7, b: 9 }],
    steps: [
      { at: 67, line: 1, watch: [['keys', '6'], ['lists', 'empty']] },
      ...EDGES.flatMap(([a, b], i): Step[] => {
        const so = (n: string, m: number) => EDGES.slice(0, m).filter((e) => e.includes(n)).map(([p, q]) => (p === n ? q : p)).join(' ');
        return [
          { at: BUILD[i]!, line: 4, watch: [['a, b', `${a}, ${b}`], [`graph[${a}]`, so(a, i + 1)]] },
          { at: BUILD[i]! + 1.2, line: 5, watch: [['a, b', `${a}, ${b}`], [`graph[${b}]`, so(b, i + 1)]] },
        ];
      }),
      { at: 96.4, line: 7, out: "['A', 'D', 'E']", watch: [['looked at', '1 list']] },
      { at: 101, line: 9, out: '14 boxes', watch: [['matrix', '36'], ['lists', '14']] },
    ],
  },
  {
    from: 108, to: 142, file: 'size.py',
    code: ['# everyone has 4 friends', 'for n in [6, 12, 24]:', '    print(n, n * n, n * 4)', '', '# a real social network', 'people = 1_000_000', 'friends = 200', 'matrix = people * people', 'lists = people * friends', 'print(matrix // lists, "times more")'],
    typing: [{ from: 108.2, to: 110.2, a: 1, b: 3 }, { from: 125.4, to: 129, a: 5, b: 10 }],
    steps: [
      ...SIZE.map((s): Step => ({ at: s.at, line: 3, out: `${s.n} ${s.n * s.n} ${s.n * 4}`, watch: [['n', String(s.n)], ['matrix', String(s.n * s.n)], ['lists', String(s.n * 4)]] })),
      { at: 129.2, line: 8, watch: [['matrix', '1 trillion']] },
      { at: 130.2, line: 9, watch: [['matrix', '1 trillion'], ['lists', '200 million']] },
      { at: 131.4, line: 10, out: '5000 times more', watch: [['matrix', '1 trillion'], ['lists', '200 million']] },
    ],
  },
  {
    from: 142, to: 194, file: 'stops.py',
    code: ['from collections import deque', '', 'stops = {"A": 0}', 'queue = deque(["A"])', 'while queue:', '    at = queue.popleft()', '    for n in graph[at]:', '        if n not in stops:', '            stops[n] = stops[at] + 1', '            queue.append(n)', '', 'print(stops["F"], "stops")'],
    typing: [{ from: 142.2, to: 149, a: 1, b: 12 }],
    steps: [
      { at: 149.2, line: 3, watch: [['stops[A]', '0']] },
      { at: 151, line: 4, watch: [['queue', 'A'], ['stops[A]', '0']] },
      ...BFS.map((e): Step => (e.kind === 'pop'
        ? { at: e.t, line: 6, watch: [['at', e.at], ['queue', e.queue]] }
        : { at: e.t, line: e.fresh ? 9 : 8, watch: [['at', e.at], ['n', e.fresh ? `${e.n}: ${e.stops}` : `${e.n}: seen`], ['queue', e.queue]] })),
      { at: DONE + 0.4, line: 12, out: '3 stops', watch: [['stops[F]', '3'], ['queue', 'empty']] },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 27.6, 'A map in memory'],
    [28.4, 63.6, 'Way 1: a yes-or-no table'],
    [64.4, 107.6, 'Way 2: everyone has a list'],
    [108.4, 141.6, 'Which one grows faster?'],
    [142.4, 193.4, 'How many stops to F?'],
  ],
  captions: [
    [4.8, 8.2, 'A metro map: [t:stations] and [r:tracks].'],
    [8.4, 11.2, 'Simplest idea: write down [o:every track].'],
    [11.4, 15.2, 'But a travel app keeps asking one question:'],
    [15.4, 19.4, 'which stations are [p:next to C]?'],
    [19.6, 23.6, 'To know, it must read [r:the whole list].'],
    [23.8, 27.6, '3 answers, 7 checks. We can do better!'],
    [28.4, 32.8, 'Give each station [p:a row] and [t:a column].'],
    [33, 38, 'To begin with, every box says [r:0]: no track.'],
    [38.2, 43, 'Then each track puts in a [s:1]. Twice!'],
    [43.2, 47.4, 'Because A to B is also [o:B to A].'],
    [47.6, 51.2, 'So the table is a [p:mirror] along its middle.'],
    [51.4, 55.2, 'A and B? A and D? [s:One look] is enough.'],
    [55.4, 59.2, 'The question costs O(1), but look at the space:'],
    [59.4, 63.6, '36 boxes, and [r:22 of them] only say no.'],
    [64.4, 68.8, 'So let us store [s:only the real neighbours].'],
    [69, 73.4, 'Six stations, six [p:empty lists].'],
    [73.6, 78.8, 'Track A - B: A writes down B, B writes down A.'],
    [79, 85, 'Go through all the tracks, [o:one by one].'],
    [85.2, 92.4, 'Each list grows only as long as it must.'],
    [92.6, 96.2, 'This is called an [t:adjacency list].'],
    [96.4, 100.6, 'Next to C? The answer is [s:right there].'],
    [100.8, 103.6, '14 boxes instead of 36.'],
    [103.8, 107.6, 'Your [p:contacts] are a list like this!'],
    [108.4, 113.2, '6 people, 4 friends each. [r:Matrix] or [s:lists]?'],
    [113.4, 117.4, '36 boxes against 24. Not a big deal.'],
    [117.6, 121.6, 'Twice the people: [r:4 times] the matrix!'],
    [121.8, 125.4, 'Again. The lists only [s:double].'],
    [125.6, 131.2, 'Now a million people, with 200 friends each...'],
    [131.4, 135.6, 'The matrix is [r:5000 times bigger].'],
    [135.8, 141.6, 'Lists store n people and e links, no empties.'],
    [142.4, 148.8, 'Back to the metro. How far is it from A to F?'],
    [149, 152.8, 'We know this one: BFS, [p:ring by ring].'],
    [153, 157.4, 'Take A, and simply [o:read its list].'],
    [157.6, 162.6, 'B and C are 1 stop away. Now read theirs.'],
    [162.8, 166.4, 'Seen already? [r:Skip it].'],
    [166.6, 170.2, 'Each list is read only [s:once].'],
    [170.4, 174.8, 'So the work is nodes plus edges: [s:O(n + e)].'],
    [175, 179, 'From A to F it is [t:3 stops].'],
    [179.2, 184, 'We searched in rings, so [s:no way has fewer].'],
    [184.2, 188.4, 'Maps, friends, web pages: [p:lists of neighbours].'],
    [188.6, 193.4, 'Next: how to never do the [r:same work] twice.'],
  ],
  shots: [
    [0, 0, 0, 1.2, 0.4, -24, 30, 36, 1.1],
    [4.4, 0, 0, 1.3, 0, -14, 28, 38, 1.1],
    [15, 0, 0, 1.3, 0, 4, 26, 37, 1.1],
    [27, 0, 0, 1.3, 0, 14, 29, 38, 1.1],
    [31, 1, 0, 5, 0, 18, 10, 37, 1.18],
    [44, 1, 0, 5, 0, -4, 12, 37, 1.18],
    [55, 1, -0.4, 4.9, 0, -14, 13, 38, 1.18],
    [63, 1, -0.4, 4.9, 0, 4, 12, 38, 1.18],
    [67, 2, 0.4, 5, 0, 14, 11, 38, 1.18],
    [80, 2, 0.4, 5, 0, -4, 13, 38, 1.18],
    [93, 2, 0.4, 5, 0, -14, 12, 38, 1.18],
    [107, 2, 0.2, 5, 0, 6, 11, 38, 1.18],
    [111, 3, 0, 0.8, 0.4, 14, 32, 38, 1.12],
    [122, 3, 0, 0.8, 0.4, -4, 34, 38, 1.12],
    [133, 3, 0, 0.8, 0.8, -12, 30, 38, 1.12],
    [141, 3, 0, 0.8, 0.8, 8, 28, 38, 1.12],
    [146, 4, 0, 1, 0.8, 16, 32, 38, 1.12],
    [160, 4, 0, 1, 0.8, -2, 34, 37, 1.12],
    [174, 4, 0, 1, 0.8, -14, 31, 38, 1.12],
    [186, 4, 0, 1, 0, 4, 28, 37, 1.12],
    [194, 4, 0, 1, 0, 14, 30, 37, 1.12],
  ],
  build: (ctx) => playBeats(ctx, [city, matrix, lists, size, route]),
};
