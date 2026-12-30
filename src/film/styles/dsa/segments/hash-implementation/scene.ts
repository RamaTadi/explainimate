import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { bounce, C, clamp, hold, keys, lerp, outBack, seg, smooth, stepAt } from '../../ease';
import { arc, col, hop, pop, type Kit, type V3 } from '../../kit';
import { flip, grid, pointer } from '../../pieces';
import type { Program, SegmentScene, Step, Watch } from '../../segment';

const K = new THREE.Color();
const SCORES: Record<string, string> = { fox: '90', owl: '75', cat: '40', bee: '12', dog: '60', ant: '33' };
const COLOURS: Record<string, string> = { fox: C.rust, owl: C.teal, cat: C.ochre, bee: C.sage, dog: C.plum, ant: C.blush };
const LIGHT = ['cat', 'bee', 'ant'];

/** A key with its value underneath, on one block. `also` = a second value it can switch to. */
function pair(k: Kit, key: string, also?: string) {
  const ink = LIGHT.includes(key) ? C.ink : C.cream;
  const b = k.block(2, 1.9, 1.7, COLOURS[key]!), name = k.text(key, 1.5, ink, 1.8), val = flip(k, [SCORES[key]!, ...(also ? [also] : [])], 1.15, ink);
  name.position.set(0, 0.4, 0.92);
  val.g.position.set(0, -0.43, 0.92);
  b.g.add(name, val.g);
  val.show(SCORES[key]!);
  return { ...b, val };
}

/* ---------- 1 · a wall of player doors, checked one by one ---------- */
const HUNT = [12.6, 18.4] as const;
function wall(k: Kit): Beat {
  const g = new THREE.Group(), R = 8, W = 15, n = R * W;
  const doors = grid(k, R, W, { pitch: 1.16, standing: true, depth: 0.8 });
  const knobs = k.mob(k.geo('knob', () => new THREE.SphereGeometry(0.1, 10, 8)), n, false);
  const last = doors.at(R - 1, W - 1);
  const runner = k.ball(0.62, C.rust), you = k.tag('player999', 1.4, C.sage);
  const home: V3 = [-6.8, 0.9, 5];
  const leap = k.tube(arc([home[0], 1.6, home[2]], [last[0], last[1], 1], 5), C.sage, 0.17);
  you.position.set(last[0] - 2, last[1] + 2.3, 1.6);
  g.add(doors.g, knobs.m, runner, you, leap.mesh, leap.tip);
  return {
    from: 0, to: 27, g,
    focus: (t) => track(t, [[6.8, doors.at(2, 1)], [8.6, null], [11.2, [home[0], 1.4, 5]], [12.6, null], [18.6, [last[0], last[1], 1]], [20.2, null]]),
    update(t) {
      const run = seg(t, HUNT[0], HUNT[1]) * (n - 1), hunting = t > HUNT[0] - 0.4 && t < 20.4, found = smooth(seg(t, 18.4, 18.9));
      const jump = smooth(seg(t, 23, 24));
      doors.render((r, c) => {
        const i = r * W + c, a = 0.4 + (c + r) * 0.09, me = i === n - 1;
        const seen = t > HUNT[0] && i <= run ? 1 - smooth(seg(t, 20.8 + rndRow(r, c), 21.6 + rndRow(r, c))) : 0;
        const near = hunting ? clamp(1 - Math.abs(run - i) / 3) : 0;
        const wave = Math.sin(t * 1.7 - c * 0.45 + r * 0.5) * 0.06;
        if (me) return { show: outBack(seg(t, a, a + 0.6)) * (1 + 0.16 * Math.max(found * (1 - seg(t, 20.8, 21.4)), jump)), tint: [C.sage, Math.max(found * (1 - seg(t, 20.8, 21.4)), jump)], base: C.ochre, lift: wave + 0.5 * jump };
        return { show: outBack(seg(t, a, a + 0.6)), base: (r + c) % 2 ? C.ochre : '#efb95f', tint: [near > 0 ? C.rust : C.stone, Math.max(near * 0.8, seen * 0.7)], lift: wave + near * 0.5 };
      });
      for (let r = 0; r < R; r++) for (let c = 0; c < W; c++) {
        const p = doors.at(r, c), a = 0.7 + (c + r) * 0.09;
        knobs.put(r * W + c, p[0] + 0.3, p[1], 0.92 + Math.sin(t * 1.7 - c * 0.45 + r * 0.5) * 0.06 + (r * W + c === n - 1 ? 0.5 * jump : 0), t > a ? 1 : 0, undefined, K.copy(col(C.deep)));
      }
      knobs.flush();
      const i = Math.floor(run), here = doors.at(Math.floor(i / W), i % W), go = smooth(seg(t, HUNT[0] - 0.7, HUNT[0])), back = smooth(seg(t, 20.8, 21.8));
      const p = hunting || back < 1 ? go * (1 - back) : 0;
      runner.position.set(lerp(home[0], here[0], p), lerp(home[1], here[1], p) + Math.abs(Math.sin(t * 2.6)) * 0.3 * (1 - p), lerp(home[2], 2, p));
      const s = outBack(seg(t, 2.4, 3));
      runner.visible = s > 0.01;
      runner.scale.setScalar(Math.max(s, 0.001));
      leap.draw(jump);
      pop(you, t, 18.6, 26.4);
    },
  };
}
const rndRow = (r: number, c: number) => (7 - r + c) * 0.03;

/* ---------- 2 · the machine: letters in, number out ---------- */
const FEED = [
  ...['f', 'o', 'x'].map((s, i) => ({ s, i, show: 31.2, at: 34.4 + i * 1.6, word: 0 })),
  ...['o', 'w', 'l'].map((s, i) => ({ s, i, show: 51.4, at: 52.8 + i * 0.45, word: 1 })),
];
const TOTALS: [number, string][] = [[27, '0'], [35.1, '102'], [36.7, '213'], [38.3, '333'], [48.8, '0'], [49.4, '333'], [51.4, '0'], [53.4, '111'], [53.85, '230'], [54.3, '338']];
const SPINS = [{ at: 40.4, end: 44.6, n: 333, i: 5 }, { at: 49.4, end: 50.6, n: 333, i: 5 }, { at: 54.6, end: 57, n: 338, i: 2 }];
function machine(k: Kit): Beat {
  const g = new THREE.Group();
  const MX = -5, body = k.box(6.4, 4.4, 4.2, C.teal, 0.5), foot = k.box(7.2, 0.8, 4.8, C.deep, 0.24);
  body.position.set(MX, 2.9, 0);
  foot.position.set(MX, 0.4, 0);
  const funnel = k.lathe('hopper', [[0.55, 0], [0.7, 0.5], [1.9, 1.7], [2.05, 1.95], [1.8, 1.9], [0.5, 0.7]], C.ochre);
  funnel.position.set(MX, 4.9, 0);
  const screen = k.box(4.6, 1.9, 0.4, C.ink, 0.16);
  screen.position.set(MX, 3.3, 2.2);
  const say = flip(k, ['0', '102', '213', '333', '111', '230', '338'], 1.9, '#ffd77a');
  say.g.position.set(MX, 3.3, 2.48);
  const label = k.text('hash function', 1.15, C.cream);
  label.position.set(MX, 1.55, 2.18);
  const cogs = [[-8.3, 3.7, 1.1], [-8.3, 1.9, 0.8]].map(([x, y, r], i) => {
    const o = new THREE.Group(), hub = k.mesh(k.geo('cog', () => new THREE.CylinderGeometry(1, 1, 0.5, 20)), i ? C.rust : C.plum);
    hub.rotation.x = Math.PI / 2;
    o.add(hub);
    for (let j = 0; j < 4; j++) { const b = k.box(2.6, 0.42, 0.44, i ? C.rust : C.plum, 0.12); b.rotation.z = (j / 4) * Math.PI; o.add(b); }
    o.position.set(x!, y!, 1.6);
    o.scale.setScalar(r!);
    return o;
  });
  const letters = FEED.map((f) => { const b = k.block(1.6, 1.6, 1.4, f.word ? C.teal : C.rust, f.s, 1.5, C.cream); g.add(b.g); return { ...f, ...b }; });
  // the remainder wheel
  const WX = 4.6, WY = 5.2, Rw = 3.6;
  const disc = k.mesh(k.geo('dial', () => new THREE.CylinderGeometry(4.6, 4.6, 0.6, 48)), C.cream);
  disc.rotation.x = Math.PI / 2;
  disc.position.set(WX, WY, -0.5);
  const post = k.box(1, 2, 1, C.deep);
  post.position.set(WX, 0.6, -0.5);
  const spot = (i: number): V3 => { const a = (i / 8) * Math.PI * 2; return [WX + Math.sin(a) * Rw, WY + Math.cos(a) * Rw, 0.3]; };
  const slots = Array.from({ length: 8 }, (_, i) => { const b = k.block(1.5, 1.5, 0.9, C.stone, String(i), 1.4); b.g.position.set(...spot(i)); g.add(b.g); return b; });
  const hand = new THREE.Group(), rod = k.box(0.42, 2.5, 0.4, C.rust, 0.16), hub = k.ball(0.55, C.rust);
  rod.position.y = 1.2;
  hand.add(rod, hub);
  hand.position.set(WX, WY, 0.4);
  const mod = k.tag('333 % 8 = 5', 1.5, C.rust), mod2 = k.tag('338 % 8 = 2', 1.5, C.teal), any = k.tag('any word, 0 to 7', 1.5, C.sage);
  for (const m of [mod, mod2, any]) m.position.set(WX, WY + 0.05, 2.6);
  g.add(body, foot, funnel, screen, say.g, label, ...cogs, disc, post, hand, mod, mod2, any);
  return {
    from: 27, to: 66, g,
    focus: (t) => {
      const f = FEED.filter((e) => !e.word && t >= e.at && t < e.at + 1.4)[0];
      if (f) return [MX, 7, 1];
      return track(t, [[32, [MX - 2, 8.8, 0.8]], [33.2, [MX - 1.4, 3.5, 2.5]], [34.2, null], [39.8, [WX, WY, 0.8]], [42, null], [44.8, spot(5)], [46.6, null], [48.8, spot(5)], [50.4, null], [51.4, [MX - 2, 8.8, 0.8]], [53, null], [57.2, spot(2)], [59, null]]);
    },
    update(t) {
      const inn = smooth(seg(t, 25.8, 27.2));
      for (const [o, y] of [[body, 2.9], [foot, 0.4], [funnel, 4.9], [screen, 3.3], [say.g, 3.3], [label, 1.55]] as const) { o.position.y = y - (1 - inn) * 9; }
      const work = letters.reduce((m, l) => Math.max(m, hold(t, l.at + 0.6, l.at + 1.3, 0.25)), 0) + hold(t, 48.8, 49.6, 0.2);
      body.scale.set(1 + work * 0.05, 1 - work * 0.06 + Math.sin(t * 2) * 0.006, 1);
      cogs.forEach((c, i) => { c.position.y = (i ? 1.9 : 3.7) - (1 - inn) * 9; c.rotation.z = (i ? -1.38 : 1) * (t * 0.5 + (t > 34 ? 1.6 * TOTALS.reduce((m, [a]) => m + smooth(seg(t, a - 0.3, a + 0.6)), 0) : 0)); });
      say.show(TOTALS[Math.max(0, stepAt(t, TOTALS.map((x) => x[0])))]![1]);
      letters.forEach((l) => {
        const show = outBack(seg(t, l.show + l.i * 0.15, l.show + 0.5 + l.i * 0.15)), p = seg(t, l.at, l.at + 0.75);
        l.g.visible = show > 0.01 && p < 1;
        hop(l.g, [MX - 2 + l.i * 2, 9.3 + Math.sin(t * 2 + l.i) * 0.08, 0.4], [MX, 6.3, 0], p, 1);
        l.g.scale.setScalar(Math.max(0.001, show * (1 - 0.55 * smooth(seg(p, 0.55, 1)))));
      });
      const w = outBack(seg(t, 28.4, 29.4));
      for (const o of [disc, post]) { o.visible = w > 0.01; o.scale.setScalar(Math.max(w, 0.001)); }
      let turns = 0, lit = -1, amt = 0;
      for (const s of SPINS) {
        if (t < s.at) continue;
        const p = seg(t, s.at, s.end);
        turns = lerp(0, s.n / 8, 1 - (1 - p) ** 2.4);
        lit = s.i;
        amt = smooth(seg(t, s.end - 0.1, s.end + 0.3));
      }
      if (t < SPINS[0]!.at) turns = 0.03 * Math.sin(t * 2);
      if (t > 60) { turns = 338 / 8 + (t - 60) * 0.5; amt = 0; }
      pop(hand, t, 29.6);
      hand.rotation.z = -turns * Math.PI * 2;
      const now = ((Math.round(turns * 8) % 8) + 8) % 8, moving = SPINS.some((s) => t > s.at && t < s.end) || t > 60;
      slots.forEach((s, i) => {
        pop(s.g, t, 28.8 + i * 0.1);
        const on = i === lit ? amt : 0, pass = moving && i === now ? 0.6 : 0;
        s.g.position.z = 0.3 + on * 0.7;
        s.mat.color.copy(col('#e8d3ac')).lerp(col(pass > on ? C.ochre : C.sage), Math.max(on, pass));
      });
      pop(mod, t, 45, 48.4);
      pop(mod2, t, 57.4, 60);
      pop(any, t, 61, 65.4);
    },
  };
}

/* ---------- the shelf of boxes, shared by three beats ---------- */
const P = 2.2;
/** A shelf of `n` open boxes. at(i, level) = centre of the level-th block in box i. */
function shelf(k: Kit, n: number, first = 0, colour: string = C.deep) {
  const g = new THREE.Group();
  const base = k.box(n * P + 0.5, 1.3, 2.7, colour, 0.28);
  base.position.y = 0.64;
  const walls = k.mob(k.rounded(0.2, 1.5, 2.2, 0.08), n + 1);
  g.add(base, walls.m);
  const X = (i: number) => (i - (n - 1) / 2) * P;
  for (let i = 0; i <= n; i++) walls.put(i, (i - n / 2) * P, 1.7, 0, 1, undefined, col(colour));
  walls.flush();
  const mats = k.mob(k.rounded(1.96, 0.16, 2.1, 0.06), n, false);
  g.add(mats.m);
  const idx = Array.from({ length: n }, (_, i) => { const m = k.text(String(i + first), 1.3, C.cream); m.position.set(X(i), 0.66, 1.42); g.add(m); return m; });
  return {
    g, X, idx,
    at: (i: number, level = 0): V3 => [X(i), 2.36 + level * 1.98, 0.1],
    top: (i: number, level = 0): V3 => [X(i) - 0.6, 3.25 + level * 1.98, 0.9],
    glow: (f: (i: number) => readonly [string, number]) => { for (let i = 0; i < n; i++) { const [h, a] = f(i); mats.put(i, X(i), 1.36, 0, 1, undefined, K.copy(col(C.blush)).lerp(col(h), a)); } mats.flush(); },
  };
}

/* ---------- 3 · put and get ---------- */
const PUTS = [
  { key: 'fox', box: 5, show: 74.6, find: 75.6, go: 77.2 },
  { key: 'owl', box: 2, show: 79.4, find: 80.4, go: 82 },
  { key: 'cat', box: 0, show: 94, find: 94.5, go: 95.1 },
  { key: 'bee', box: 4, show: 95.2, find: 95.8, go: 96.4 },
];
const WAIT: V3 = [0, 8, 2];
function boxes(k: Kit): Beat {
  const g = new THREE.Group(), s = shelf(k, 8);
  g.add(s.g);
  const items = PUTS.map((p) => { const b = pair(k, p.key), tag = k.tag(`${p.key} → ${p.box}`, 1.4, C.plum); tag.position.set(p.box < 4 ? 4.2 : -4.2, 8, 2); g.add(b.g, tag); return { ...p, ...b, tag }; });
  const ways = PUTS.slice(0, 2).map((p) => { const tb = k.tube(arc([p.box < 4 ? -1.3 : 1.3, 7.8, 1.6], [s.X(p.box), 3.2, 0.4], 0.6), C.plum, 0.13); g.add(tb.mesh, tb.tip); return tb; });
  const ask = pointer(k, 'fox?', C.rust), ask2 = pointer(k, 'bee?', C.teal);
  const out = k.block(3.4, 2, 1.2, C.sage, '90', 1.9), out2 = k.block(3.4, 2, 1.2, C.sage, '12', 1.9);
  g.add(ask.g, ask2.g, out.g, out2.g);
  const look = (t: number, box: number, a: number, b: number) => (t > a && t < b ? box : -1);
  return {
    from: 66, to: 104, g,
    focus: (t) => track(t, [[67.4, [s.X(0), 1.6, 1.2]], [69.4, null], [74.6, WAIT], [75.6, [s.X(5), 0.7, 1.5]], [77.2, s.top(5)], [79.4, WAIT], [80.4, [s.X(2), 0.7, 1.5]], [82, s.top(2)], [84, null], [88, [s.X(5), 0.7, 1.5]], [89.6, s.top(5)], [91, null], [98.6, s.top(4)], [100.4, null]]),
    update(t) {
      s.g.position.y = lerp(-3.4, 0, outBack(seg(t, 65, 66.4)));
      s.idx.forEach((m, i) => { const p = outBack(seg(t, 67.4 + i * 0.12, 67.9 + i * 0.12)); m.visible = p > 0.01; });
      const open = Math.max(look(t, 5, 88, 93.2), look(t, 4, 98.6, 103.4)), dim = hold(t, 88.4, 93.4, 0.5) + hold(t, 98.8, 103.4, 0.5);
      const born = (i: number) => hold(t, 67.4 + i * 0.12, 68.4 + i * 0.12, 0.3);
      s.glow((i) => {
        const aim = items.reduce((m, p) => Math.max(m, p.box === i ? hold(t, p.find, p.go + 0.9, 0.3) : 0), 0);
        return i === open ? [C.sage, 1] : aim ? [C.plum, aim] : [C.paper, Math.max(born(i), 0.25 + 0.15 * Math.sin(t * 2 - i * 0.7))];
      });
      items.forEach((p, n) => {
        const land = seg(t, p.go, p.go + 0.8), inn = smooth(seg(t, p.show, p.show + 0.6)), rest = s.at(p.box);
        p.g.visible = inn > 0;
        const from: V3 = [lerp(-12 * (p.box < 4 ? 1 : -1), WAIT[0], inn), WAIT[1] + Math.sin(t * 2.2) * 0.1 * (1 - land), WAIT[2]];
        const me = open === p.box;
        hop(p.g, from, [rest[0], rest[1] + (me ? 0.35 * dim : 0) + Math.sin(t * 1.6 + n) * 0.02, rest[2]], smooth(land), 0.7);
        p.g.scale.setScalar(Math.max(0.001, 0.4 + 0.6 * inn));
        p.mat.color.copy(col(COLOURS[p.key]!)).lerp(col(C.stone), me ? 0 : clamp(dim) * 0.75);
        pop(p.tag, t, p.find, n < 2 ? p.go + 1.4 : p.go + 0.5, 0.35);
      });
      ways.forEach((w, i) => { const p = PUTS[i]!; w.draw(t > p.go + 0.7 ? 0 : smooth(seg(t, p.find + 0.1, p.find + 1))); });
      pop(ask.g, t, 87, 93.4);
      ask.to(keys(t, [[87, 0], [88, s.X(5)]], 0.8), 4.2 + Math.sin(t * 3) * 0.12, 0.4);
      pop(ask2.g, t, 97.6, 103.4);
      ask2.to(keys(t, [[97.6, 0], [98.4, s.X(4)]], 0.6), 4.2 + Math.sin(t * 3) * 0.12, 0.4);
      for (const [o, a, b, x] of [[out, 91, 94, s.X(5)], [out2, 100, 103.6, s.X(4)]] as const) {
        const p = outBack(seg(t, a, a + 0.7));
        pop(o.g, t, a, b);
        o.g.position.set(lerp(x, -5, p), lerp(3, 7.4, p) + Math.sin(t * 2) * 0.06, 2);
      }
    },
  };
}

/* ---------- 4 · collisions ---------- */
function collide(k: Kit): Beat {
  const g = new THREE.Group(), s = shelf(k, 8);
  const olds = [['fox', 5], ['owl', 2], ['cat', 0], ['bee', 4]].map(([key, box]) => { const b = pair(k, key as string, key === 'fox' ? '95' : undefined); return { ...b, key: key as string, box: box as number }; });
  const dog = pair(k, 'dog');
  const way = k.tag('dog → 2', 1.4, C.plum), same = k.tag('same box!', 1.6, C.rust), chain = k.tag('a chain', 1.6, C.plum), looks = flip(k, ['1 look', '2 looks'], 1.9, C.cream);
  way.position.set(1.4, 8.4, 2);
  same.position.set(s.X(2) + 4.4, 5.2, 1);
  chain.position.set(s.X(2) + 3.7, 4.4, 1);
  const ring = k.mesh(k.geo('ring', () => new THREE.TorusGeometry(0.42, 0.13, 10, 22)), C.ink, false);
  ring.position.set(s.X(2) + 0.95, 3.35, 0.75);
  const board = k.block(5.6, 2.1, 1.1, C.plum);
  looks.g.position.z = 0.62;
  board.g.add(looks.g);
  const ask = pointer(k, 'dog?', C.rust), fresh = pair(k, 'fox', '95');
  fresh.val.show('95');
  // birthday cake for the closing thought
  const cake = new THREE.Group();
  const tier = (r: number, h: number, y: number, c: string) => { const m = k.mesh(k.geo(`tier${r}`, () => new THREE.CylinderGeometry(r, r, h, 32)), c); m.position.y = y; cake.add(m); };
  tier(1.9, 1.3, 0.65, C.blush); tier(1.3, 1.1, 1.85, C.cream);
  const flames = [-0.7, 0, 0.7].map((x) => { const c = k.box(0.2, 0.8, 0.2, C.teal, 0.08), f = k.ball(0.2, '#ffd77a', 0.8); c.position.set(x, 2.75, 0); f.position.set(x, 3.4, 0); cake.add(c, f); return f; });
  const cakes = k.tag('23 people?', 1.4, C.rust);
  cakes.position.set(0, 4.7, 0);
  cake.add(cakes);
  const guests = k.mob(k.geo('guest', () => new THREE.SphereGeometry(0.5, 18, 14)), 46);
  const stage = new THREE.Group();
  stage.add(s.g, ...olds.map((o) => o.g), dog.g, way, same, chain, ring, board.g, ask.g, fresh.g);
  g.add(stage, cake, guests.m);
  return {
    from: 104, to: 139, g,
    focus: (t) => track(t, [[108.8, [-1, 8.4, 2]], [109.8, [s.X(2), 0.7, 1.5]], [111.4, s.top(2)], [114, s.top(2, 1)], [116.4, s.top(2, 1)], [118, null], [119, s.top(2)], [120.6, s.top(2, 1)], [122.4, null], [125.8, [3, 8, 2]], [127, s.top(5)], [130.4, s.top(5)], [132, null]]),
    update(t) {
      s.g.position.y = 0;
      const two = hold(t, 109.8, 123.6, 0.5), five = hold(t, 126.8, 133, 0.5);
      s.glow((i) => (i === 2 ? [C.rust, two] : i === 5 && five ? [C.teal, five] : [C.paper, 0.25 + 0.15 * Math.sin(t * 2 - i * 0.7)]));
      const compare = hold(t, 111.4, 114, 0.4) + hold(t, 119.2, 120.6, 0.3);
      olds.forEach((o, n) => {
        const p = s.at(o.box), me = o.key === 'owl' ? compare : o.key === 'fox' ? hold(t, 127, 130, 0.4) : 0, a = 102.8 + n * 0.12;
        const show = outBack(seg(t, a, a + 0.5));
        o.g.visible = show > 0.01;
        o.g.scale.setScalar(Math.max(0.001, show));
        const shake = o.key === 'owl' ? Math.sin(t * 30) * 0.07 * hold(t, 112.7, 113.5, 0.2) : 0;
        o.g.position.set(p[0] + shake, p[1] + Math.sin(t * 1.6 + n) * 0.02 - (o.key === 'owl' ? 0.12 * Math.sin(Math.PI * seg(t, 114.7, 115.1)) : 0), p[2] + me * 0.7);
        o.mat.color.copy(col(COLOURS[o.key]!)).lerp(col(C.stone), o.box === 2 ? 0 : clamp(two) * 0.5 * (1 - five));
        o.val.show(o.key === 'fox' && t > 129.1 ? '95' : SCORES[o.key]!);
      });
      const inn = smooth(seg(t, 107.8, 108.8)), near = smooth(seg(t, 109.9, 111.2)), land = smooth(seg(t, 114, 114.8)), top = s.at(2, 1), f = hold(t, 120.6, 123.6, 0.4);
      dog.g.visible = inn > 0;
      const float = Math.sin(t * 2.2) * 0.1 * (1 - land);
      dog.g.position.set(lerp(lerp(-13, -1.6, inn), top[0], near), lerp(lerp(8.4, 7, near), top[1], land) + float, lerp(lerp(2, 0.6, near), top[2], land) + f * 0.7);
      pop(way, t, 109.8, 112.6);
      pop(same, t, 112.8, 116);
      pop(chain, t, 116.6, 119);
      pop(ring, t, 114.9);
      looks.show(t < 120.6 ? '1 look' : '2 looks');
      pop(board.g, t, 119.2, 124.4);
      board.g.position.set(3.4, 7.8 + Math.sin(t * 1.8) * 0.08, 0);
      pop(ask.g, t, 118.6, 124);
      ask.to(s.X(2), keys(t, [[118, 6.2]], 0.5) + Math.sin(t * 3) * 0.1, 0.4);
      const fi = smooth(seg(t, 125.4, 126.2)), fd = smooth(seg(t, 126.8, 129.1)), fp = s.at(5);
      fresh.g.visible = fi > 0 && t < 129.1;
      fresh.g.position.set(lerp(lerp(14, 3, fi), fp[0], fd), lerp(8, fp[1], fd), lerp(2, 1.6, fd));
      fresh.g.scale.setScalar(1 - 0.5 * smooth(seg(t, 128.6, 129.1)));
      pop(cake, t, 132.6, 138.6);
      const away = smooth(seg(t, 131.8, 133));
      stage.position.set(0, away * -1.5, away * -10);
      cake.position.set(0, 0, 2.4);
      cake.scale.multiplyScalar(1.15);
      for (let i = 0; i < 23; i++) {
        const a = (i / 23) * Math.PI * 2 + t * 0.12, p = outBack(seg(t, 133 + i * 0.07, 133.5 + i * 0.07)) * (1 - smooth(seg(t, 138, 138.5))), twin = i === 1 || i === 14, m = twin ? smooth(seg(t, 135.4, 136)) : 0;
        const x = Math.cos(a) * 7, z = 2.4 + Math.sin(a) * 4, up = Math.abs(Math.sin(t * 3 + i)) * 0.12 + m * (0.5 + 0.3 * Math.abs(Math.sin(t * 4)));
        K.copy(col([C.cream, C.ochre, C.blush][i % 3]!)).lerp(col(C.rust), m);
        guests.put(i, x, 0.6 * p + up, z, p > 0 ? 1.15 * p : 0, 1.5 * p, K);
        guests.put(i + 23, x, 1.75 * p + up, z, p > 0 ? 0.85 * p : 0, undefined, K);
      }
      guests.flush();
      cake.rotation.y = Math.sin(t * 0.8) * 0.2;
      flames.forEach((m, i) => m.scale.set(1, 1.5 + 0.3 * Math.sin(t * 9 + i * 2), 1));
    },
  };
}

/* ---------- 5 · too full: twice the boxes ---------- */
const MOVES = [['cat', 0, 0, 8], ['owl', 2, 0, 2], ['dog', 2, 1, 10], ['ant', 3, 0, 3], ['bee', 4, 0, 12], ['fox', 5, 0, 13]].map(([key, from, lv, to], i) => ({ key: key as string, from: from as number, lv: lv as number, to: to as number, at: 156.6 + i * 1.15 }));
function grow(k: Kit): Beat {
  const g = new THREE.Group(), old = shelf(k, 8), low = shelf(k, 8, 0, '#8a5f3f'), high = shelf(k, 8, 8, '#8a5f3f');
  const OZ = -3.4, LZ = 0.2, HZ = 5;
  g.add(old.g, low.g, high.g);
  const items = MOVES.map((m) => { const b = pair(k, m.key, m.key === 'fox' ? '95' : undefined); if (m.key === 'fox') b.val.show('95'); g.add(b.g); return { ...m, ...b }; });
  // the fill gauge
  const gauge = new THREE.Group(), glass = k.box(1.7, 6.4, 1, C.cream, 0.3), level = k.box(1.1, 1, 0.5, C.sage, 0.2), mark = k.box(2.3, 0.2, 1.2, C.rust, 0.08);
  glass.position.y = 3.6; mark.position.y = 0.8 + 0.7 * 5.4;
  const gv = flip(k, ['0.62', '0.75', '0.38'], 1.5);
  gv.g.position.set(0, 7.6, 0.4);
  gauge.add(glass, level, mark, gv.g);
  const boom = k.tag('load 6 / 8', 1.5, C.rust), calm = k.tag('load 6 / 16', 1.5, C.sage);
  boom.position.set(1.4, 8, 0); calm.position.set(0, 7.4, 0);
  const eq = k.tag('338 % 16 = 2', 1.4, C.teal), eq2 = k.tag('314 % 16 = 10', 1.4, C.plum);
  eq.position.set(3, 8, -4); eq2.position.set(3, 8, -4);
  g.add(gauge, boom, calm, eq, eq2);
  const place = (i: number): V3 => { const s = i < 8 ? low : high, p = s.at(i % 8); return [p[0], p[1], p[2] + (i < 8 ? LZ : HZ)]; };
  return {
    from: 139, to: 171, g,
    focus: (t) => {
      const i = stepAt(t, MOVES.map((m) => m.at));
      if (i >= 0 && t < 163) return place(MOVES[i]!.to);
      return track(t, [[139.8, [old.X(3), 3, 1]], [141.4, null], [142.4, [8.6, 6, 1]], [144.4, null], [153, [0, 3, 0.4]], [155.2, null], [163.8, place(2)], [165.4, null]]);
    },
    update(t) {
      const back = smooth(seg(t, 151.8, 153)), gone = smooth(seg(t, 163.4, 164.6));
      const oz = lerp(0, OZ, back), oy = lerp(0, 2.2, back) - gone * 12;
      old.g.position.set(0, oy, oz);
      old.g.visible = gone < 1;
      old.glow((i) => [C.paper, 0.25 + 0.15 * Math.sin(t * 2 - i * 0.7)]);
      const cur = stepAt(t, MOVES.map((m) => m.at)), target = cur >= 0 && t < 163.6 ? MOVES[cur]!.to : -1;
      [low, high].forEach((s, n) => {
        const p = smooth(seg(t, 153 + n * 0.5, 154 + n * 0.5));
        s.g.visible = p > 0;
        s.g.position.set(0, 0, lerp(n ? 26 : 22, n ? HZ : LZ, p));
        s.glow((i) => (i + n * 8 === target ? [C.sage, 1] : [C.paper, 0.25 + 0.15 * Math.sin(t * 2 - i * 0.7)]));
      });
      items.forEach((m, n) => {
        const a = old.at(m.from, m.lv), b = place(m.to), p = smooth(seg(t, m.at, m.at + 0.85)), first = m.key === 'ant' ? smooth(seg(t, 139.8, 140.8)) : 1;
        m.g.visible = first > 0;
        const start: V3 = [a[0], a[1] + (p < 1 ? lerp(0, 2.2, back) : 0) + (1 - first) * 5, a[2] + oz + (1 - first) * 5];
        hop(m.g, start, [b[0], b[1] + Math.sin(t * 1.6 + n) * 0.03, b[2]], p, 1.6);
        const pair2 = m.key === 'owl' || m.key === 'dog' ? hold(t, 163.8, 170.6, 0.4) : 0;
        m.g.position.y += pair2 * 0.4;
      });
      const load = keys(t, [[139, 5 / 8], [140.6, 6 / 8], [154.2, 6 / 16]], 0.8);
      pop(gauge, t, 141.2, 170.4);
      gauge.position.set(9.9, 0, lerp(0, -3, back));
      level.scale.y = load * 5.4;
      level.position.set(0, 0.8 + (load * 5.4) / 2, 0.45);
      level.material.color.copy(col(C.sage)).lerp(col(C.rust), smooth(seg(load, 0.6, 0.73)));
      gv.show(t < 140.9 ? '0.62' : t < 154.6 ? '0.75' : '0.38');
      pop(boom, t, 142.6, 147);
      pop(eq, t, 158, 159.2, 0.3);
      pop(eq2, t, 159.3, 160.6, 0.3);
      pop(calm, t, 165.8, 170.6);
    },
  };
}

/* ---------- 6 · a fair recipe ---------- */
const NAMES = Array.from({ length: 1000 }, (_, i) => `player${i}`);
const count = (f: (total: number, code: number) => number) => {
  const b = new Array<number>(2048).fill(0);
  NAMES.forEach((s) => { const i = [...s].reduce((m, c) => f(m, c.charCodeAt(0)), 0) % 2048; b[i]!++; });
  return b;
};
const ROWS = 10, COLS = 18, FROM = 672;
function fair(k: Kit): Beat {
  const bad = count((a, c) => a + c), good = count((a, c) => (a * 31 + c) % 2048);
  const g = new THREE.Group(), PI = 1.02;
  const mob = k.mob(k.rounded(0.92, 1, 0.92, 0.12), ROWS * COLS);
  g.add(mob.m);
  const xyz = (i: number) => [((i % COLS) - (COLS - 1) / 2) * PI, (Math.floor(i / COLS) - (ROWS - 1) / 2) * PI] as const;
  const peak = bad.indexOf(Math.max(...bad)) - FROM, [px, pz] = xyz(peak);
  const t70 = k.tag('70 in one box!', 1.5, C.rust), t3 = k.tag('3 at most', 1.5, C.sage);
  t70.position.set(px + 1, 8.1, pz); t3.position.set(0, 3.4, 0);
  const one = k.plaque('O(1)', 'on average', C.sage), n = k.plaque('O(n)', 'all in one box', C.rust);
  g.add(t70, t3, one, n);
  return {
    from: 171, to: 201, g,
    focus: (t) => track(t, [[173.4, [0, 1, 0]], [175, null], [176, [px, 6, pz]], [178, null], [184.6, [0, 1, 0]], [186.2, null], [187, [0, 1.4, 0]], [189, null]]),
    update(t) {
      const mix = smooth(seg(t, 184.6, 186)), empty = hold(t, 182.6, 184.9, 0.4), back = smooth(seg(t, 189.6, 190.6));
      for (let i = 0; i < ROWS * COLS; i++) {
        const [x, z] = xyz(i), show = outBack(seg(t, 170 + (i % COLS) * 0.05, 170.6 + (i % COLS) * 0.05));
        const b = (bad[FROM + i] ?? 0) * smooth(seg(t, 173.4 + (i % 7) * 0.12, 175.4 + (i % 7) * 0.12)) * (1 - smooth(seg(t, 182.6, 183.6)));
        const f = (good[FROM + i] ?? 0) * outBack(seg(t, 184.6 + (i % COLS) * 0.05, 185.2 + (i % COLS) * 0.05));
        const h = 0.4 + b * 0.092 + f * 0.45 + Math.sin(t * 2 - (i % COLS) * 0.4 - Math.floor(i / COLS) * 0.6) * 0.05;
        K.copy(col(C.cream)).lerp(col(C.ochre), clamp(b / 25)).lerp(col(C.rust), clamp((b - 20) / 40)).lerp(col([C.sage, C.teal, C.ochre][Math.max(0, (good[FROM + i] ?? 0) - 1)]!), clamp(f) * mix * (1 - empty));
        mob.put(i, x, h / 2, z - back * 3.5, show > 0 ? show : 0, Math.max(0.001, h * clamp(show)), K);
      }
      mob.flush();
      pop(t70, t, 176, 181.6);
      pop(t3, t, 187, 189.8);
      [one, n].forEach((p, i) => {
        const a = 190 + i * 3.2;
        p.visible = t > a;
        p.position.set(i ? 4.2 : -4.2, lerp(13, 0, bounce(seg(t, a, a + 0.8))), 5.6);
        p.rotation.y = (i ? -0.1 : 0.1) + Math.sin(t * 0.9 + i) * 0.03;
      });
    },
  };
}

const chk = (n: string): Watch => [['looking for', 'player999'], ['checks', n]];
const tot = (key: string, ch: string, total: string): Watch => [['key', key], ['ch', ch], ['total', total]];
const program: Program[] = [
  {
    from: 0, to: 27, file: 'search.py',
    code: ['# a game with 1000 players', 'names = ["player" + str(i)', '         for i in range(1000)]', '', 'def find(name):', '    checks = 0', '    for n in names:', '        checks += 1', '        if n == name:', '            return checks', '', 'print(find("player999"), "checks")'],
    typing: [{ from: 4.9, to: 6.6, a: 1, b: 3 }, { from: 8.6, to: 11, a: 5, b: 12 }],
    steps: [
      { at: 6.8, line: 2, watch: [['names', '1000']] },
      { at: 11.2, line: 12, watch: [['looking for', 'player999']] },
      { at: 12, line: 6, watch: chk('0') },
      ...[1, 170, 340, 510, 680, 850, 999].map((n, i): Step => ({ at: 12.7 + i * 0.85, line: 8, watch: chk(String(n)) })),
      { at: 18.6, line: 10, watch: chk('1000') },
      { at: 19.6, line: 12, out: '1000 checks', watch: chk('1000') },
    ],
  },
  {
    from: 27, to: 66, file: 'where.py',
    code: ['def where(key):', '    total = 0', '    for ch in key:', '        total += ord(ch)', '    return total % 8', '', 'print(where("fox"))', 'print(where("fox"))', 'print(where("owl"))'],
    typing: [{ from: 27.2, to: 30, a: 1, b: 5 }, { from: 31, to: 31.8, a: 7, b: 7 }, { from: 47.4, to: 48.6, a: 8, b: 9 }],
    steps: [
      { at: 32, line: 7, watch: [['key', 'fox']] },
      { at: 33.2, line: 2, watch: [['key', 'fox'], ['total', '0']] },
      { at: 34.8, line: 4, watch: tot('fox', 'f', '102') },
      { at: 36.4, line: 4, watch: tot('fox', 'o', '213') },
      { at: 38, line: 4, watch: tot('fox', 'x', '333') },
      { at: 39.8, line: 5, watch: [['key', 'fox'], ['total', '333']] },
      { at: 44.8, line: 7, out: '5', watch: [['key', 'fox'], ['total', '333'], ['box', '5']] },
      { at: 48.8, line: 8, watch: [['key', 'fox'], ['total', '333']] },
      { at: 50.6, line: 8, out: '5', watch: [['key', 'fox'], ['total', '333'], ['box', '5']] },
      { at: 51.6, line: 9, watch: [['key', 'owl'], ['total', '0']] },
      { at: 54.4, line: 5, watch: [['key', 'owl'], ['total', '338']] },
      { at: 57.2, line: 9, out: '2', watch: [['key', 'owl'], ['total', '338'], ['box', '2']] },
      { at: 62, line: 0, in: 'where("a very long key")', out: '0', watch: [['key', 'a very long key'], ['box', '0']] },
    ],
  },
  {
    from: 66, to: 104, file: 'boxes.py',
    code: ['boxes = [[] for _ in range(8)]', '', 'def put(key, value):', '    box = boxes[where(key)]', '    box.append([key, value])', '', 'def get(key):', '    for k, v in boxes[where(key)]:', '        if k == key:', '            return v', '', 'put("fox", 90)', 'put("owl", 75)', 'print(get("fox"))'],
    typing: [{ from: 66.2, to: 67.2, a: 1, b: 1 }, { from: 70.4, to: 72.4, a: 3, b: 5 }, { from: 73.2, to: 74.2, a: 12, b: 13 }, { from: 84, to: 86, a: 7, b: 10 }, { from: 86, to: 86.6, a: 14, b: 14 }],
    steps: [
      { at: 67.4, line: 1, watch: [['boxes', '8 empty']] },
      { at: 74.6, line: 12, watch: [['key', 'fox'], ['value', '90']] },
      { at: 75.6, line: 4, watch: [['key', 'fox'], ['value', '90'], ['box', '5']] },
      { at: 77.2, line: 5, watch: [['key', 'fox'], ['value', '90'], ['box', '5']] },
      { at: 79.4, line: 13, watch: [['key', 'owl'], ['value', '75']] },
      { at: 80.4, line: 4, watch: [['key', 'owl'], ['value', '75'], ['box', '2']] },
      { at: 82, line: 5, watch: [['key', 'owl'], ['value', '75'], ['box', '2']] },
      { at: 87, line: 14, watch: [['key', 'fox']] },
      { at: 88, line: 8, watch: [['key', 'fox'], ['box', '5']] },
      { at: 89.6, line: 9, watch: [['key', 'fox'], ['box', '5'], ['k', 'fox']] },
      { at: 90.8, line: 10, watch: [['key', 'fox'], ['box', '5'], ['v', '90']] },
      { at: 91.8, line: 14, out: '90', watch: [['key', 'fox'], ['box', '5'], ['v', '90']] },
      { at: 94, line: 0, in: 'put("cat", 40); put("bee", 12)', watch: [['items', '4'], ['boxes', '8']] },
      { at: 98.6, line: 0, in: 'get("bee")', out: '12', watch: [['key', 'bee'], ['box', '4'], ['v', '12']] },
    ],
  },
  {
    from: 104, to: 139, file: 'collide.py',
    code: ['def put(key, value):', '    box = boxes[where(key)]', '    for pair in box:', '        if pair[0] == key:', '            pair[1] = value', '            return', '    box.append([key, value])', '', 'put("dog", 60)', 'print(len(boxes[2]), "in box 2")', 'print(get("dog"))', '', 'put("fox", 95)', 'print(get("fox"))'],
    typing: [{ from: 104.2, to: 107.2, a: 1, b: 7 }, { from: 107.2, to: 108.4, a: 9, b: 11 }, { from: 124.4, to: 125.4, a: 13, b: 14 }],
    steps: [
      { at: 108.8, line: 9, watch: [['key', 'dog'], ['value', '60']] },
      { at: 109.8, line: 2, watch: [['key', 'dog'], ['total', '314'], ['box', '2']] },
      { at: 111.4, line: 3, watch: [['key', 'dog'], ['box', '2'], ['pair', 'owl']] },
      { at: 112.6, line: 4, watch: [['key', 'dog'], ['pair', 'owl'], ['same?', 'no']] },
      { at: 114, line: 7, watch: [['key', 'dog'], ['box', '2']] },
      { at: 116.4, line: 10, out: '2 in box 2', watch: [['box', '2'], ['chain', '2 long']] },
      { at: 119, line: 11, watch: [['key', 'dog'], ['k', 'owl'], ['looks', '1']] },
      { at: 120.6, line: 11, out: '60', watch: [['key', 'dog'], ['k', 'dog'], ['looks', '2']] },
      { at: 125.8, line: 13, watch: [['key', 'fox'], ['value', '95']] },
      { at: 127.2, line: 4, watch: [['key', 'fox'], ['pair', 'fox'], ['same?', 'yes']] },
      { at: 129, line: 5, watch: [['key', 'fox'], ['pair[1]', '95']] },
      { at: 130.6, line: 14, out: '95', watch: [['key', 'fox'], ['v', '95']] },
    ],
  },
  {
    from: 139, to: 171, file: 'grow.py',
    code: ['def where(key):', '    total = sum(ord(c) for c in key)', '    return total % len(boxes)', '', 'def grow():', '    global boxes', '    old = boxes', '    boxes = [[] for _ in range(16)]', '    for box in old:', '        for key, value in box:', '            put(key, value)', '', 'grow()', 'print(where("owl"), where("dog"))'],
    typing: [{ from: 145.4, to: 150.8, a: 1, b: 14 }],
    steps: [
      { at: 139.8, line: 0, in: 'put("ant", 33)', watch: [['items', '6'], ['boxes', '8']] },
      { at: 142.4, line: 0, in: '6 / 8', out: '0.75', watch: [['items', '6'], ['boxes', '8'], ['load', '0.75']] },
      { at: 151, line: 13, watch: [['items', '6'], ['boxes', '8'], ['load', '0.75']] },
      { at: 153, line: 8, watch: [['items', '6'], ['boxes', '16']] },
      ...MOVES.map((m): Step => ({ at: m.at, line: 11, watch: [['key', m.key], ['was', String(m.from)], ['now', String(m.to)]] })),
      { at: 163.8, line: 14, out: '2 10', watch: [['owl', '2'], ['dog', '10']] },
      { at: 166, line: 0, in: '6 / 16', out: '0.375', watch: [['items', '6'], ['boxes', '16'], ['load', '0.375']] },
    ],
  },
  {
    from: 171, to: 201, file: 'fair.py',
    code: ['boxes = [[] for _ in range(2048)]', 'for name in names: put(name, 1)', 'print(max(len(b) for b in boxes))', '', 'def where(key):', '    total = 0', '    for ch in key:', '        total = total * 31 + ord(ch)', '    return total % len(boxes)', '', 'boxes = [[] for _ in range(2048)]', 'for name in names: put(name, 1)', 'print(max(len(b) for b in boxes))'],
    typing: [{ from: 171.2, to: 173.2, a: 1, b: 3 }, { from: 179.4, to: 183, a: 5, b: 13 }],
    steps: [
      { at: 173.4, line: 2, watch: [['players', '1000'], ['boxes', '2048']] },
      { at: 176, line: 3, out: '70', watch: [['boxes', '2048'], ['fullest', '70']] },
      { at: 183.2, line: 11, watch: [['boxes', '2048 empty']] },
      { at: 184.6, line: 12, watch: [['players', '1000'], ['boxes', '2048']] },
      { at: 187, line: 13, out: '3', watch: [['boxes', '2048'], ['fullest', '3']] },
      { at: 191, line: 0, in: 'get("player999")', out: '1', watch: [['fullest', '3'], ['v', '1']] },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 26.6, 'Your name among millions'],
    [27.4, 65.6, 'A word becomes a number'],
    [66.4, 103.6, 'Put it in, get it out'],
    [104.4, 138.6, 'Two words, one box'],
    [139.4, 170.6, 'Too full? Double the boxes'],
    [171.4, 200.4, 'A fair recipe'],
  ],
  captions: [
    [4.8, 8.4, 'A game has [o:1000 players]. One of them is you.'],
    [8.6, 12.2, 'You log in. Where is your score?'],
    [12.4, 18.2, 'Looking door by door takes [r:so long]...'],
    [18.4, 22.4, 'The last player waits for [r:1000 checks].'],
    [22.6, 26.6, 'Could we [s:jump straight] to the right door?'],
    [27.4, 31.4, 'Yes, with a machine: the [t:hash function].'],
    [31.6, 34.4, 'It eats a word, letter by letter.'],
    [34.6, 39.4, 'Every letter is a number. [o:Add them all up].'],
    [39.8, 44.4, 'Then count 333 steps [p:round a wheel of 8].'],
    [44.6, 48.4, 'It stops at 5. That is the [s:remainder].'],
    [48.6, 51.2, 'Same word again? [s:Always 5].'],
    [51.4, 56.8, 'Another word, another number.'],
    [57.2, 61, '"owl" lands on [t:2].'],
    [61.2, 65.6, 'Short or long, every key gets a place from 0 to 7.'],
    [66.4, 69.8, 'So let us line up [o:8 empty boxes].'],
    [70, 74.2, 'To store: ask the machine, [t:open that box].'],
    [74.4, 79, 'fox gives 5, so fox and its score go [p:in box 5].'],
    [79.2, 83.6, 'owl gives 2. In it goes!'],
    [83.8, 87.6, 'And to find fox again?'],
    [87.8, 93.4, 'Ask the machine: 5. [s:Look only there].'],
    [93.6, 97.4, 'Two more players move in.'],
    [97.6, 103.6, 'bee? One sum, one box. [s:The rest stay shut].'],
    [104.4, 108.6, 'Now dog wants to move in.'],
    [108.8, 112.4, 'The machine says 2. But owl [r:lives there]!'],
    [112.6, 116.2, 'That is a [r:collision]. No need to panic:'],
    [116.4, 118.8, 'they share, in a [p:chain].'],
    [119, 124.2, 'Finding dog now takes [o:two looks], not one.'],
    [124.4, 128.4, 'What if fox scores again?'],
    [128.6, 132.4, 'The key is there already: [t:swap the value].'],
    [132.6, 138.6, 'In a group of 23, two probably share a birthday!'],
    [139.4, 142.2, 'One more player: ant.'],
    [142.4, 147.4, '6 items in 8 boxes: the [r:load factor] is 0.75.'],
    [147.6, 151.6, 'Fuller boxes mean [r:longer chains]. Time to grow!'],
    [151.8, 156.2, 'Make a new shelf, [t:twice as big].'],
    [156.4, 163.4, 'Everyone asks again: now the wheel has 16 places.'],
    [163.6, 170.6, 'owl and dog [s:no longer share]. Room to breathe!'],
    [171.4, 175.6, 'Back to our game: 1000 names, 2048 boxes.'],
    [175.8, 179.4, 'Oh no. [r:70 players] piled into one box!'],
    [179.6, 184.2, 'Adding letters is a poor mix: cat = act.'],
    [184.4, 189.4, 'Times 31 first, and they [s:spread out nicely].'],
    [189.6, 192.9, 'Now it is [s:O(1)] on average: a step or two.'],
    [193.1, 196.4, 'Mix badly, and it is a [r:slow list] again.'],
    [196.6, 200.4, 'Next: when things are [p:connected]. Graphs!'],
  ],
  shots: [
    [0, 0, 0, 4.6, 0, -26, 11, 35, 1.15],
    [4.4, 0, 0, 4.4, 0.4, -14, 13, 36, 1.15],
    [12.4, 0, 0, 4.4, 0.4, 4, 13, 34, 1.15],
    [19, 0, 0.6, 4.2, 0.4, 20, 14, 34, 1.15],
    [26, 0, 0, 4.4, 0.4, 2, 16, 37, 1.15],
    [28.6, 1, -0.4, 4.9, 0, 18, 12, 38, 1.15],
    [36, 1, -0.6, 5, 0, 6, 14, 37, 1.15],
    [44, 1, 0.2, 4.8, 0, -10, 12, 36, 1.15],
    [54, 1, -0.4, 5, 0, 10, 13, 37, 1.15],
    [65, 1, -0.2, 4.8, 0, 20, 15, 38, 1.15],
    [68.6, 2, 0, 3.9, 0.4, 20, 20, 36],
    [77, 2, 0, 4.4, 0.4, 6, 16, 37],
    [87, 2, 0, 4.2, 0.4, -10, 18, 37],
    [96, 2, 0, 4.3, 0.4, -2, 17, 37],
    [103, 2, 0, 4.2, 0.4, 12, 18, 37],
    [106.4, 3, 0, 4.6, 0.4, 16, 18, 38, 1.05],
    [113, 3, -0.9, 4.7, 0.4, 4, 15, 34, 1.05],
    [122, 3, -0.4, 4.6, 0.4, -10, 17, 36, 1.05],
    [131, 3, 0, 4.2, 0.4, 4, 19, 37, 1.05],
    [138, 3, 0, 4.2, 0.8, 14, 20, 38, 1.05],
    [141.4, 4, 0.7, 4, 0.4, 14, 18, 39, 1.05],
    [150, 4, 0.7, 4, 0.4, -4, 19, 39, 1.05],
    [154.6, 4, 0.5, 3.2, 1, -8, 26, 41, 1.1],
    [163, 4, 0.5, 3.2, 1, 8, 27, 41, 1.1],
    [170, 4, 0.5, 3, 1.4, 16, 25, 40, 1.1],
    [173.4, 5, 0, 3, 0, 24, 22, 37, 1.05],
    [182, 5, 0, 2.8, 0, -4, 25, 37, 1.05],
    [189, 5, 0, 2.4, 0.6, -18, 26, 36, 1.05],
    [193, 5, 0, 2.8, 1.4, -4, 19, 36, 1.05],
    [201, 5, 0, 2.8, 1.4, 10, 18, 37, 1.05],
  ],
  build: (ctx) => playBeats(ctx, [wall, machine, boxes, collide, grow, fair]),
};
