import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { bounce, C, clamp, CLAYS, hold, keys, lerp, outBack, rnd, seg, smooth } from '../../ease';
import { arc, col, hop, pop, type Kit, type V3 } from '../../kit';
import { flip, grid, pointer } from '../../pieces';
import type { Program, SegmentScene, Watch } from '../../segment';

const K = new THREE.Color();
const N = 12, PITCH = 1.86;
/** x of box i in the row. */
const X = (i: number) => (i - (N - 1) / 2) * PITCH;

/* ---------- 1 · storage shelf and desk ---------- */
function shelfAndDesk(k: Kit): Beat {
  const g = new THREE.Group();
  const NAMES = ['photos', 'maps', 'music', 'games', 'notes', 'chat'];
  const COL = [C.plum, C.teal, C.blush, C.rust, C.ochre, C.sage];
  const place = (i: number): V3 => [((i % 3) - 1) * 4.6, i < 3 ? 6.5 : 3.3, -3.4];
  for (const y of [5.15, 1.95]) { const b = k.box(14.6, 0.45, 3, C.deep, 0.18); b.position.set(0, y, -3.4); g.add(b); }
  for (const x of [-7.3, 7.3]) { const b = k.box(0.5, 8.6, 3, C.deep, 0.2); b.position.set(x, 4.2, -3.4); g.add(b); }
  const make = (i: number) => { const b = k.block(4, 2.1, 1.8, COL[i]!, NAMES[i], 1.75, i === 4 || i === 5 || i === 2 ? C.ink : C.cream); g.add(b.g); return b.g; };
  const originals = NAMES.map((_, i) => make(i));
  const copies = [{ i: 1, at: 13.2, x: -2.9 }, { i: 5, at: 15.2, x: 2.9 }].map((c) => ({ ...c, g: make(c.i) }));
  const desk = k.box(14, 0.8, 4.4, C.cream, 0.3);
  const storage = k.tag('storage', 1.5, C.plum), ram = k.tag('RAM', 1.6, C.teal);
  storage.position.set(-5.4, 8.6, -2.4);
  ram.position.set(-6.2, 0.9, 6);
  const lamp = k.ball(0.75, '#ffd77a', 0.7);
  const post = k.box(0.35, 4, 0.35, C.deep, 0.14);
  post.position.set(6.1, 2, 4.4);
  lamp.position.set(6.1, 4.3, 4.4);
  g.add(desk, storage, ram, lamp, post);

  return {
    from: 0, to: 26, g,
    focus: (t) => track(t, [[7.1, [place(3)[0] - 0.5, 8, -2]], [9.4, null], [12.2, [-5.6, 1, 4]], [13.2, [-2.9, 3, 3.6]], [15.2, [2.9, 3, 3.6]], [17.2, null], [20.6, [6.1, 4.3, 5]], [22.6, null]]),
    update(t) {
      const off = smooth(seg(t, 20.8, 21.4));
      originals.forEach((o, i) => {
        const a = 0.5 + i * 0.22, p = place(i);
        o.visible = t > a;
        const wave = Math.sin(t * 1.6 + i) * 0.05;
        const nudge = copies.reduce((m, c) => m + (c.i === i ? hold(t, c.at - 0.4, c.at + 0.5, 0.3) : 0), 0);
        const slide = 1 - smooth(seg(t, a, a + 0.8));
        o.position.set(p[0], p[1] + wave * 0.5 + slide * 2, p[2] + nudge * 0.7 + slide * 16);
        o.scale.setScalar(Math.max(0.001, seg(t, a, a + 0.25)));
      });
      desk.position.set(0, lerp(-0.8, 0.45, smooth(seg(t, 2.2, 3.2))), 3.2);
      copies.forEach((c, n) => {
        const p = smooth(seg(t, c.at, c.at + 1.1)), a = place(c.i);
        c.g.visible = t > c.at && off < 1;
        hop(c.g, [a[0], a[1], a[2] + 1.6], [c.x, 1.95, 3.2], p, 2.6);
        c.g.position.y += Math.sin(t * 2 + n) * 0.04 * p - off * 1.4;
        c.g.rotation.x = (1 - p) * -0.3;
        c.g.scale.setScalar(Math.max(0.001, 1 - off));
      });
      lamp.material.emissiveIntensity = 0.75 * (1 - off) + 0.08 * Math.sin(t * 3) * (1 - off);
      lamp.material.color.set('#ffd77a').lerp(col(C.stone), off);
      pop(storage, t, 2.4, 25.6);
      pop(ram, t, 3.2, 25.6);
    },
  };
}

/* ---------- a row of boxes, shared by two beats ---------- */
function boxes(k: Kit, words: (i: number) => string[]) {
  const g = new THREE.Group();
  const mob = k.mob(k.rounded(1.72, 1.8, 1.6, 0.24), N);
  const rail = k.box(N * PITCH + 0.6, 1.1, 2.1, C.deep, 0.24);
  g.add(mob.m, rail);
  const cells = Array.from({ length: N }, (_, i) => {
    const value = flip(k, words(i), 1.35, C.ink, 1.45), no = new THREE.Group();
    value.g.position.set(X(i), 2, 0.87);
    no.add(k.text(String(i), 1.15, C.cream));
    no.position.set(X(i), 0.6, 1.14);
    g.add(value.g, no);
    return { value, no };
  });
  return {
    g,
    render(t: number, at: number, word: (i: number) => string, tint: (i: number) => readonly [string, number], lift: (i: number) => number = () => 0) {
      rail.position.y = lerp(-0.8, 0.54, smooth(seg(t, at - 1, at)));
      cells.forEach((c, i) => {
        const a = at + i * 0.1, p = outBack(seg(t, a, a + 0.7)), y = -0.95 + p * 2.93 + Math.sin(t * 1.5 - i * 0.45) * 0.04 + lift(i);
        K.copy(col(C.blush)).lerp(col(C.cream), 0.35 + 0.25 * rnd(i));
        const [hex, amt] = tint(i);
        mob.put(i, X(i), y, 0, p > 0 ? 1 : 0, undefined, K.lerp(col(hex), amt));
        c.value.g.position.y = y;
        c.value.g.visible = p > 0.9;
        c.value.show(word(i));
        pop(c.no, t, at + 1 + i * 0.1);
      });
      mob.flush();
    },
  };
}

/* ---------- 2 · addresses, reading and writing ---------- */
function addresses(k: Kit): Beat {
  const g = new THREE.Group();
  const r = boxes(k, (i) => (i === 2 ? ['0', '97', '98'] : ['0']));
  const hand = pointer(k, 'here', C.rust);
  const drops = [{ s: '97', at: 45.8 }, { s: '98', at: 53.5 }].map((d) => { const b = k.block(1.7, 1.7, 1.5, C.ochre, d.s, 1.4); g.add(b.g); return { ...b, at: d.at }; });
  const tag = k.tag('address', 1.5, C.plum);
  tag.position.set(X(4), 5.4, 0);
  g.add(r.g, hand.g, tag);
  return {
    from: 26, to: 64, g,
    focus: (t) => track(t, [[28, [X(0), 2.4, 0.9]], [30.4, null], [35.4, [X(0), 2.2, 0.9]], [39, [X(11), 2.2, 0.9]], [42.6, null], [45.8, [X(2), 3, 0.9]], [49.5, [X(2), 2.2, 0.9]], [53.5, [X(2), 3, 0.9]], [57, null]]),
    update(t) {
      const sweep = (t - 31) / 0.16;
      r.render(t, 28, (i) => (i !== 2 || t < 46.6 ? '0' : t < 54.3 ? '97' : '98'), (i) => {
        const s = clamp(1 - Math.abs(sweep - i) / 2);
        const read = i === 0 ? hold(t, 35.6, 38.6) : i === 11 ? hold(t, 39.4, 42.4) : i === 2 ? hold(t, 49.6, 52.6) : 0;
        if (s > 0) return [C.plum, s * 0.8];
        if (read > 0) return [C.sage, read];
        return [C.ochre, i === 2 ? 0.7 * seg(t, 46.5, 46.9) : 0];
      });
      pop(tag, t, 31, 35);
      // the finger steps aside whenever a new value falls
      const seen = hold(t, 35.2, 45, 0.4) + hold(t, 47.4, 52.9, 0.4) + hold(t, 55.2, 63.4, 0.4);
      hand.g.visible = seen > 0.01;
      hand.g.scale.setScalar(Math.max(0.001, seen));
      hand.to(keys(t, [[34, X(0)], [39, X(11)], [43.4, X(2)]], 0.9), 3.3 + Math.sin(t * 3) * 0.12);
      drops.forEach((d) => {
        const p = seg(t, d.at, d.at + 0.8);
        d.g.visible = p > 0 && p < 1;
        d.g.position.set(X(2), lerp(9.5, 2.2, p * p), 0.3);
        d.g.scale.setScalar(1 - 0.35 * smooth(seg(p, 0.7, 1)));
      });
    },
  };
}

/* ---------- 3 · bits ---------- */
const BITS_97 = '01100001';
function bits(k: Kit): Beat {
  const g = new THREE.Group();
  const bx = (i: number) => (i - 3.5) * 2.15;
  const bench = k.box(17.8, 0.9, 2.6, C.deep, 0.26);
  bench.position.y = 0.44;
  g.add(bench);
  const cells = Array.from({ length: 8 }, (_, i) => {
    const b = k.box(1.92, 2.4, 1.6, C.cream), f = flip(k, ['0', '1'], 2.2), place = new THREE.Group();
    f.g.position.z = 0.86;
    b.add(f.g);
    place.add(k.text(String(2 ** (7 - i)), 1.15, '#7f3f72'));
    place.position.set(bx(i), 0.45, 3.2);
    place.rotation.x = -0.7;
    g.add(b, place);
    return { b, f, place };
  });
  const COUNT = 34;
  const board = k.block(5, 2.5, 1.2, C.teal);
  const words = ['97', '64', '96', 'a', '255', ...Array.from({ length: COUNT }, (_, i) => String(i))];
  const say = flip(k, words, 2.2, C.cream);
  say.g.position.z = 0.68;
  board.g.add(say.g);
  const letter = k.tag('a letter', 1.5, C.rust), byte = k.tag('1 byte = 8 bits', 1.5, C.ochre), all = k.tag('256 patterns', 1.5, C.sage);
  letter.position.set(5.6, 7.2, 0);
  byte.position.set(5.6, 7.2, 0);
  all.position.set(6, 7.2, 0);
  g.add(board.g, letter, byte, all);
  const adds = [{ i: 1, at: 74.2 }, { i: 2, at: 75.6 }, { i: 7, at: 77 }];
  return {
    from: 64, to: 104, g,
    focus: (t) => track(t, [[65.6, [-1.6, 7, 0.8]], [67.2, [bx(0), 3.6, 1]], [70, null], [74.2, [bx(1), 3.6, 1]], [75.6, [bx(2), 3.6, 1]], [77, [bx(7), 3.6, 1]], [79, null], [81.4, [-1.6, 7, 0.8]], [84, null], [89, [bx(0), 3.6, 1]], [91, null]]),
    update(t) {
      const n = clamp(Math.floor((t - 97) * 5), 0, COUNT - 1);
      const now = t < 89 ? BITS_97 : t < 97 ? '11111111' : n.toString(2).padStart(8, '0');
      cells.forEach((c, i) => {
        const a = 67.2 + i * 0.22, on = outBack(seg(t, a, a + 0.6));
        const hit = adds.reduce((m, s) => Math.max(m, s.i === i ? hold(t, s.at, 79.4, 0.35) : 0), 0);
        const flick = Math.sin(Math.PI * seg(t, 89 + i * 0.12, 89.5 + i * 0.12));
        const bit = t >= 89 && t < 89.25 + i * 0.12 ? BITS_97[i]! : now[i]!;
        c.b.visible = on > 0.01;
        c.b.scale.setScalar(Math.max(on, 0.001));
        c.b.position.set(bx(i), 2.12 + hit * 0.7 + flick * 0.5 + Math.sin(t * 1.7 + i * 0.6) * 0.04, 0);
        c.b.rotation.y = (1 - clamp(on)) * 2.4;
        c.f.show(bit);
        c.b.material.color.copy(col(bit === '1' ? C.ochre : C.cream)).lerp(col(C.rust), hit * 0.65);
        pop(c.place, t, 71 + (7 - i) * 0.16);
      });
      board.g.position.set(-0.6, lerp(14, 6.6, bounce(seg(t, 65.6, 66.4))), 0);
      board.g.visible = t > 65.6;
      const turn = seg(t, 81.4, 82.1), wide = seg(t, 89.6, 90.3);
      board.g.rotation.y = (turn < 0.5 ? turn : turn - 1) * Math.PI + (wide < 0.5 ? wide : wide - 1) * Math.PI;
      board.mat.color.copy(col(C.teal)).lerp(col(C.rust), hold(t, 81.7, 90, 0.2));
      say.show(t < 74.2 ? '97' : t < 75.6 ? '64' : t < 77 ? '96' : t < 81.75 ? '97' : t < 89.95 ? 'a' : t < 97 ? '255' : String(n));
      pop(byte, t, 69.4, 73.6);
      pop(letter, t, 82.2, 87);
      pop(all, t, 93.6, 103.4);
    },
  };
}

/* ---------- 4 · values wider than one box ---------- */
function wider(k: Kit): Beat {
  const g = new THREE.Group();
  const DATA: Record<number, [string, number]> = { 0: ['104', 131], 1: ['105', 131.3], 4: ['0', 115.8], 5: ['0', 116.1], 6: ['3', 116.4], 7: ['232', 116.7], 8: ['0', 122.6], 9: ['0', 122.7], 10: ['0', 122.8], 11: ['7', 122.9] };
  const r = boxes(k, (i) => ['', DATA[i]?.[0] ?? ''].filter(Boolean));
  g.add(r.g);
  const mid = (i: number) => X(i + 1.5);
  const nums = [{ n: '1000', i: 4, at: 108, split: 111, c: C.teal }, { n: '7', i: 8, at: 120.8, split: 121.8, c: C.rust }].map((o) => {
    const slab = k.block(PITCH * 4 - 0.15, 1.8, 1.5, o.c, o.n, 1.7, C.cream);
    g.add(slab.g);
    const parts = [0, 1, 2, 3].map((j) => { const b = k.block(1.7, 1.8, 1.5, o.c, DATA[o.i + j]![0], 1.35, C.cream); g.add(b.g); return b.g; });
    return { ...o, slab: slab.g, parts };
  });
  const letters = ['h', 'i'].map((s, i) => { const b = k.block(1.6, 1.8, 1.5, C.ochre, s, 1.6); g.add(b.g); return { g: b.g, at: 130.2 + i * 0.3, i }; });
  const sum = k.tag('3 × 256 + 232', 1.5, C.teal);
  sum.position.set(mid(4), 8.9, 0);
  const jump = k.tube(arc([X(4), 3.1, 0], [X(8), 3.5, 0], 3.2), C.plum, 0.14);
  const plus = k.tag('+4', 1.7, C.plum);
  plus.position.set(X(6), 6.9, 0);
  g.add(sum, jump.mesh, jump.tip, plus);
  return {
    from: 104, to: 142, g,
    focus: (t) => track(t, [[106.4, [X(0), 2.4, 0.9]], [107.6, null], [108, [X(4), 6.6, 0.9]], [111, [X(7), 6.6, 0.9]], [115, [X(4), 2.8, 0.9]], [118, null], [120.8, [X(8), 2.8, 0.9]], [123, null], [130.4, [X(0), 2.8, 0.9]], [134, [X(1), 2, 0.9]], [136, null]]),
    update(t) {
      r.render(t, 105, (i) => (DATA[i] && t >= DATA[i]![1] ? DATA[i]![0] : ''), (i) => {
        const d = DATA[i];
        return d ? [i < 2 ? C.ochre : i < 8 ? C.teal : C.rust, 0.55 * seg(t, d[1], d[1] + 0.3)] : [C.cream, 0];
      });
      nums.forEach((o) => {
        const first = o.i === 4, land = first ? 115 : 121.8;
        o.slab.visible = t > o.at && t < o.split;
        o.slab.position.set(mid(o.i), lerp(14, 6.2, bounce(seg(t, o.at, o.at + 0.8))) + Math.sin(t * 2) * 0.06, 0);
        o.parts.forEach((b, j) => {
          const p = seg(t, land + j * (first ? 0.3 : 0.08), land + 0.8 + j * (first ? 0.3 : 0.08));
          b.visible = t >= o.split && p < 1;
          const gap = first ? outBack(seg(t, o.split, o.split + 0.5)) * 0.22 : 0;
          b.position.set(X(o.i + j) + (j - 1.5) * gap * (1 - p), lerp(6.2, 1.9, p * p) + Math.sin(t * 2 + j * 0.8) * 0.06 * (1 - p), 0.1);
        });
      });
      letters.forEach((l) => {
        const p = seg(t, l.at, l.at + 0.8);
        l.g.visible = p > 0 && p < 1;
        l.g.position.set(X(l.i), lerp(10, 1.9, p * p), 0.1);
      });
      pop(sum, t, 112, 118.4);
      jump.draw(t > 128 ? 0 : smooth(seg(t, 124, 125)));
      pop(plus, t, 124.8, 128);
    },
  };
}

/* ---------- 5 · any box in one step ---------- */
function field(k: Kit): Beat {
  const g = new THREE.Group();
  const R = 12, W = 16;
  const f = grid(k, R, W, { pitch: 1.26, depth: 0.85 });
  f.g.position.z = -2.4;
  g.add(f.g);
  const cpu = k.block(5.4, 1.9, 2, C.plum, 'processor', 1.5, C.cream);
  cpu.g.position.set(0, 0.98, 8);
  g.add(cpu.g);
  const world = (r: number, c: number): V3 => { const p = f.at(r, c); return [p[0], p[1], p[2] - 2.4]; };
  const trips = [{ r: R - 1, c: 3, at: 148, h: 4, s: 'box 3' }, { r: 0, c: W - 1, at: 152.5, h: 6, s: 'box 999999' }].map((o) => {
    const p = world(o.r, o.c), tb = k.tube(arc([0, 2, 8], [p[0], p[1] + 0.5, p[2]], o.h), C.rust, 0.16), tag = k.tag(o.s, 1.45, C.rust);
    tag.position.set(p[0] - (o.c > 8 ? 3.4 : 1.8), p[1] + (o.c > 8 ? 1.3 : 2.4), p[2]);
    g.add(tb.mesh, tb.tip, tag);
    return { ...o, tb, tag, p };
  });
  const verdict = k.plaque('O(1)', 'any box, one step', C.sage);
  verdict.position.set(-6.2, 0, 6.4);
  verdict.rotation.y = 0.2;
  g.add(verdict);
  return {
    from: 142, to: 178, g,
    focus: (t) => track(t, [[144.8, [f.at(R - 1, 1)[0], 1, f.at(R - 1, 1)[2] - 2.4]], [147, null], [148, trips[0]!.p], [149.4, null], [152.5, trips[1]!.p], [154, null]]),
    update(t) {
      const fill = (r: number, c: number) => { const tab = Math.floor(c / 4) + Math.floor(r / 2) * 4; return { tab, a: 164 + rnd(tab + 3) * 4.6 }; };
      f.render((r, c) => {
        const far = (R - 1 - r) * W + c, show = outBack(seg(t, 143 + far * 0.008, 143.6 + far * 0.008));
        const me = trips.find((o) => o.r === r && o.c === c), lit = me ? smooth(seg(t, me.at + 0.8, me.at + 1)) * (1 - seg(t, 158, 159)) : 0;
        const { tab, a } = fill(r, c);
        const full = smooth(seg(t, a + (c % 4) * 0.06, a + 0.4 + (c % 4) * 0.06));
        return { show, base: C.cream, tint: lit > 0 ? [C.sage, lit] : [CLAYS[tab % 6]!, full], lift: Math.sin(t * 1.6 - c * 0.4 - r * 0.5) * 0.06 + lit * 0.4 + 0.3 * Math.sin(Math.PI * full) };
      });
      pop(cpu.g, t, 144.6);
      cpu.g.position.y = 0.98 * cpu.g.scale.y;
      trips.forEach((o) => {
        const end = o.at + (o.c > 8 ? 5 : 3.2);
        o.tb.draw(t > end ? 0 : smooth(seg(t, o.at, o.at + 0.9)));
        pop(o.tag, t, o.at + 0.8, end);
      });
      verdict.position.y = lerp(-6, 0, bounce(seg(t, 155, 155.8)));
      verdict.visible = t > 155;
    },
  };
}

const row = (value?: string): Watch => [['boxes', '12'], ...(value ? [['ram[2]', value] as [string, string]] : [])];
const program: Program[] = [
  {
    from: 0, to: 26, file: 'open_app.py',
    code: ['# storage: big, slow, keeps forever', 'disk = {"maps": "city roads",', '        "chat": "hi, lunch?"}', '', '# RAM: small, fast, forgets', 'ram = {}', 'ram["maps"] = disk["maps"]', 'ram["chat"] = disk["chat"]', 'print(len(ram), "apps open")', '', '# power off', 'ram.clear()', 'print(ram)'],
    typing: [{ from: 4.9, to: 6.9, a: 1, b: 3 }, { from: 9.4, to: 12, a: 5, b: 9 }, { from: 19.2, to: 20.4, a: 11, b: 13 }],
    steps: [
      { at: 7.1, line: 2, watch: [['on disk', '2 apps']] },
      { at: 12.2, line: 6, watch: [['on disk', '2 apps'], ['in RAM', 'empty']] },
      { at: 13.2, line: 7, watch: [['on disk', '2 apps'], ['in RAM', '1 app']] },
      { at: 15.2, line: 8, watch: [['on disk', '2 apps'], ['in RAM', '2 apps']] },
      { at: 17.2, line: 9, out: '2 apps open', watch: [['on disk', '2 apps'], ['in RAM', '2 apps']] },
      { at: 20.6, line: 12, watch: [['on disk', '2 apps'], ['in RAM', 'empty']] },
      { at: 22.6, line: 13, out: '{}', watch: [['on disk', '2 apps'], ['in RAM', 'empty']] },
    ],
  },
  {
    from: 26, to: 64, file: 'boxes.py',
    code: ['# a tiny RAM: 12 boxes', 'ram = bytearray(12)', 'print(len(ram), "boxes")', '', '# ask by number (the address)', 'print(ram[0])', 'print(ram[11])', '', '# put 97 into box 2, read it', 'ram[2] = 97', 'print(ram[2])', '', '# a new value replaces it', 'ram[2] = 98'],
    typing: [{ from: 26.2, to: 27.8, a: 1, b: 3 }, { from: 33.4, to: 35, a: 5, b: 7 }, { from: 42.6, to: 45.4, a: 9, b: 14 }],
    steps: [
      { at: 28, line: 2, watch: row() },
      { at: 30.4, line: 3, out: '12 boxes', watch: row() },
      { at: 35.4, line: 6, out: '0', watch: [['address', '0'], ['value', '0']] },
      { at: 39, line: 7, out: '0', watch: [['address', '11'], ['value', '0']] },
      { at: 45.8, line: 10, watch: row('97') },
      { at: 49.5, line: 11, out: '97', watch: row('97') },
      { at: 53.5, line: 14, watch: row('98') },
    ],
  },
  {
    from: 64, to: 104, file: 'bits.py',
    code: ['n = 97', 'print(f"{n:08b}")', '', '# add up the places that hold a 1', 'print(64 + 32 + 1)', '', '# the same bits, read as a letter', 'print(chr(n))', '', '# all eight switched on', 'print(0b11111111)', 'print(2 ** 8, "patterns")'],
    typing: [{ from: 64.2, to: 65.4, a: 1, b: 2 }, { from: 72.2, to: 73.8, a: 4, b: 5 }, { from: 79.8, to: 81, a: 7, b: 8 }, { from: 87.2, to: 88.8, a: 10, b: 12 }],
    steps: [
      { at: 65.6, line: 1, watch: [['n', '97']] },
      { at: 67.2, line: 2, out: '01100001', watch: [['n', '97'], ['bits', '01100001']] },
      { at: 74.2, line: 5, watch: [['n', '97'], ['total', '64']] },
      { at: 75.6, line: 5, watch: [['n', '97'], ['total', '96']] },
      { at: 77, line: 5, out: '97', watch: [['n', '97'], ['total', '97']] },
      { at: 81.4, line: 8, out: 'a', watch: [['n', '97'], ['letter', 'a']] },
      { at: 89, line: 11, out: '255', watch: [['biggest', '255']] },
      { at: 93.5, line: 12, out: '256 patterns', watch: [['biggest', '255'], ['patterns', '256']] },
    ],
  },
  {
    from: 104, to: 142, file: 'bigger.py',
    code: ['ram = bytearray(12)', '', '# 1000 is too big for one byte', 'four = (1000).to_bytes(4, "big")', 'print(list(four))', 'ram[4:8] = four', '', '# the next number: 4 boxes later', 'ram[8:12] = (7).to_bytes(4, "big")', '', '# text: one box per letter', 'ram[0:2] = b"hi"', 'print(ram[0], ram[1])'],
    typing: [{ from: 104.2, to: 106.2, a: 1, b: 6 }, { from: 119, to: 120.6, a: 8, b: 9 }, { from: 128.2, to: 129.8, a: 11, b: 13 }],
    steps: [
      { at: 106.4, line: 1, watch: [['used', '0 of 12']] },
      { at: 108, line: 4, watch: [['used', '0 of 12'], ['number', '1000']] },
      { at: 111, line: 5, out: '[0, 0, 3, 232]', watch: [['used', '0 of 12'], ['number', '1000']] },
      { at: 115, line: 6, watch: [['used', '4 of 12'], ['at', '4 to 7']] },
      { at: 120.8, line: 9, watch: [['used', '8 of 12'], ['at', '8 to 11']] },
      { at: 130.2, line: 12, watch: [['used', '10 of 12'], ['at', '0 to 1']] },
      { at: 134, line: 13, out: '104 105', watch: [['used', '10 of 12'], ['at', '0 to 1']] },
    ],
  },
  {
    from: 142, to: 178, file: 'jump.py',
    code: ['ram = bytearray(1_000_000)', '', 'def read(address):', '    return ram[address]', '', 'print(read(3))', 'print(read(999_999))', '', '# a laptop with 8 GB of RAM', 'gb = 1024 ** 3', 'print(8 * gb, "boxes")'],
    typing: [{ from: 142.2, to: 144.6, a: 1, b: 7 }, { from: 157.6, to: 159.2, a: 9, b: 11 }],
    steps: [
      { at: 144.8, line: 1, watch: [['boxes', '1000000']] },
      { at: 147, line: 6, watch: [['address', '3']] },
      { at: 148, line: 4, watch: [['address', '3'], ['steps', '1']] },
      { at: 149.4, line: 6, out: '0', watch: [['address', '3'], ['steps', '1']] },
      { at: 151.5, line: 7, watch: [['address', '999999']] },
      { at: 152.5, line: 4, watch: [['address', '999999'], ['steps', '1']] },
      { at: 154, line: 7, out: '0', watch: [['address', '999999'], ['steps', '1']] },
      { at: 159.4, line: 10, watch: [['gb', '1073741824']] },
      { at: 161.6, line: 11, out: '8589934592 boxes', watch: [['gb', '1073741824']] },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 25.6, 'What opening an app does'],
    [26.4, 63.6, 'One long row of boxes'],
    [64.4, 103.6, 'Inside one box: 8 bits'],
    [104.4, 141.6, 'When one box is too small'],
    [142.4, 177.4, 'Any box, one step'],
  ],
  captions: [
    [4.8, 9, 'Your apps sleep in [p:storage]: big, but slow.'],
    [9.2, 13, 'To use one, it must come to [t:RAM].'],
    [13.2, 17, 'Opening an app [t:copies] it onto the desk.'],
    [17.2, 20.4, 'Now it is close by, and [s:very fast] to use.'],
    [20.6, 25.6, 'Power off? RAM [r:forgets]. Storage remembers.'],
    [26.4, 30.8, 'Up close, RAM is just a row of [o:small boxes].'],
    [31, 35.2, 'Each has a number: its [p:address].'],
    [35.4, 38.8, 'Say the number, see what is inside.'],
    [39, 42.4, 'The last of 12 boxes is 11: we [p:count from 0].'],
    [42.6, 49.2, 'Writing drops a value into the box.'],
    [49.5, 53.2, 'Reading only [s:looks]. The value stays.'],
    [53.5, 57.6, 'Writing again [r:replaces] the old value.'],
    [57.8, 63.6, 'Like lockers: the number takes you straight there.'],
    [64.4, 68.8, 'Open a box and you find [o:8 tiny switches].'],
    [69, 72.4, 'Each one is a [o:bit]: 0 for off, 1 for on.'],
    [72.6, 79.4, 'Add the places that hold a 1: [r:64 + 32 + 1].'],
    [79.6, 83.6, 'Same switches, new meaning: the letter [r:a].'],
    [83.8, 88.6, 'The box cannot tell. Your program decides.'],
    [88.9, 93.2, 'All on is [t:255], the most one byte can say.'],
    [93.4, 97.2, 'That makes [s:256 patterns], counting zero.'],
    [97.4, 103.6, 'Counting is just flipping switches, very fast.'],
    [104.4, 110.6, '1000 is [r:too big] for a single box.'],
    [110.8, 114.8, 'So it is cut into [t:4 bytes]...'],
    [115, 118.8, '...and fills 4 boxes, side by side.'],
    [119, 123.6, 'The next number needs 4 boxes too.'],
    [123.8, 128, 'So it starts [p:4 addresses later]. Remember that!'],
    [128.2, 133.6, 'Text? One box for each [o:letter].'],
    [133.8, 141.6, 'To your phone, "hi" is just 104 and 105.'],
    [142.4, 147.6, 'Now picture a [t:million] boxes.'],
    [147.8, 151.2, 'Go to box 3: [s:one step].'],
    [151.4, 154.8, 'Go to the very last box: still [s:one step].'],
    [155, 158.8, 'We call that [s:O(1)]: the work never grows.'],
    [159, 163.6, 'A laptop has [t:billions] of these boxes.'],
    [163.8, 169.4, '40 open tabs? Watch them [r:fill up].'],
    [169.6, 177.4, 'Next: what if we line things up in the boxes?'],
  ],
  shots: [
    [0, 0, 0, 4.4, 0, 22, 12, 34, 1.2],
    [4.4, 0, 0, 4.1, 0, 14, 15, 36, 1.2],
    [12.4, 0, 0, 3.6, 1, -8, 18, 34, 1.2],
    [19.6, 0, 0.2, 3.8, 1, -16, 17, 35, 1.2],
    [25, 0, 0, 4, 0.6, 8, 20, 37, 1.2],
    [28, 1, 0, 2.4, 0, 26, 24, 43],
    [34, 1, 0, 3, 0, 4, 20, 41],
    [42, 1, -0.6, 3, 0, -14, 18, 42],
    [46, 1, -3.4, 3.6, 0, -6, 17, 35],
    [56, 1, -2.6, 3.4, 0, 12, 20, 36],
    [63, 1, 0, 3, 0, 24, 24, 43],
    [66, 2, 0, 4.2, 0, 16, 11, 37],
    [80, 2, 0, 4.2, 0, -10, 14, 37],
    [90, 2, 0, 4.2, 0, 8, 17, 37],
    [103, 2, 0, 4.2, 0, 20, 12, 38],
    [106.4, 3, 0, 4, 0, 18, 20, 42, 1.02],
    [118, 3, 0, 3.9, 0, -6, 16, 41, 1.02],
    [127, 3, -0.4, 3.8, 0, 8, 19, 41, 1.02],
    [133, 3, -1.6, 3.2, 0, 20, 19, 38, 1.02],
    [141, 3, 0, 3, 0, 6, 24, 42, 1.02],
    [144.6, 4, 0, 0.6, 1.4, 22, 34, 42, 1.12],
    [152, 4, 0, 0.6, 1.4, 2, 30, 42, 1.12],
    [160, 4, 0, 0.6, 1.4, -18, 32, 42, 1.12],
    [170, 4, 0, 0.6, 1.4, 10, 40, 43, 1.12],
    [178, 4, 0, 0.6, 1.4, 22, 32, 44, 1.12],
  ],
  build: (ctx) => playBeats(ctx, [shelfAndDesk, addresses, bits, wider, field]),
};
