import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { bounce, C, CLAYS, hold, keys, lerp, outBack, rnd, seg, smooth, stepAt } from '../../ease';
import { col, hop, pop, type Kit, type V3 } from '../../kit';
import { flip, node } from '../../pieces';
import type { Program, SegmentScene, Step } from '../../segment';

const K = new THREE.Color();
const HUES = [C.rust, C.ochre, C.sage, C.teal, C.plum];

/* ---------- 1 · star ratings in five bowls ---------- */
const STARS = [5, 3, 4, 1, 5, 2, 4, 5, 3, 5, 4, 1];
const OUT = [...STARS].sort((a, b) => a - b);
const TOSS = STARS.map((_, i) => 9.4 + i * 1.05), POUR = [26, 27.8, 29.2, 31, 33.2];
function bowls(k: Kit): Beat {
  const g = new THREE.Group(), X = (s: number) => (s - 3) * 3.9, FX = (i: number) => (i - 5.5) * 1.58;
  const pots = [1, 2, 3, 4, 5].map((s) => {
    const b = k.lathe('bowl', [[0, 0], [0.9, 0.02], [1.45, 0.55], [1.72, 1.5], [1.62, 1.62], [1.48, 1.5], [1.2, 0.75], [0, 0.45]], HUES[s - 1]!);
    const l = k.tag(s === 1 ? '1 star' : `${s} stars`, 1.05, HUES[s - 1]!);
    g.add(b, l);
    return { s, b, l };
  });
  const seen = [0, 0, 0, 0, 0, 0], left: number[] = [];
  OUT.forEach((s, i) => { if (!left.includes(s)) left[s] = i; });
  const start = [0, 0, 2, 3, 5, 8];
  const balls = STARS.map((s, i) => {
    const o = node(k, String(s), C.cream, 0.68, C.ink), q = seen[s]!++;
    g.add(o.g);
    const an = q * 2.1 + 0.5, rest: V3 = q < 3 ? [X(s) + Math.cos(an) * 0.62, 1.42, -1.6 + Math.sin(an) * 0.55] : [X(s), 2.35, -1.5];
    return { ...o, s, i, q, rest, end: start[s]! + q };
  });
  const tray = k.box(19.6, 0.35, 2, C.deep, 0.16);
  tray.position.set(0, 0.17, 4.4);
  const done = k.tag('sorted!', 1.5, C.sage);
  done.position.set(0, 5.4, 0);
  g.add(tray, done);
  return {
    from: 0, to: 42, g,
    focus: (t) => {
      const i = stepAt(t, TOSS);
      if (i >= 0 && t < 22.4) return [X(STARS[i]!), 1.8, -0.6];
      const p = stepAt(t, POUR);
      if (p >= 0 && t < 35.4) return [X(p + 1), 1.4, -0.2];
      return track(t, [[7.4, [FX(0), 1, 5]], [9, null], [36.4, [FX(5), 1.2, 5]], [38, null]]);
    },
    update(t) {
      pop(tray, t, 0.2);
      pots.forEach((p, i) => {
        const tip = hold(t, POUR[i]!, POUR[i]! + 1.4, 0.4), catchy = STARS.reduce((m, s, n) => m + (s === p.s ? Math.sin(Math.PI * seg(t, TOSS[n]! + 0.75, TOSS[n]! + 1.05)) : 0), 0);
        pop(p.b, t, 0.5 + i * 0.18);
        p.b.position.set(X(p.s), tip * 0.9, -1.6);
        p.b.rotation.x = tip * 0.75;
        p.b.scale.y *= 1 - catchy * 0.1;
        pop(p.l, t, 1.4 + i * 0.12, 35.8);
        p.l.position.set(X(p.s), 0.8, 0.3);
      });
      balls.forEach((b) => {
        const a = 1 + b.i * 0.15, go = TOSS[b.i]!, back = POUR[b.s - 1]! + 0.35 + b.q * 0.35, p = smooth(seg(t, go, go + 0.85)), q = smooth(seg(t, back, back + 0.9));
        const from: V3 = [FX(b.i), 1.05, 4.4], to: V3 = [FX(b.end), 1.05, 4.4];
        b.g.visible = t > a;
        if (q > 0) hop(b.g, b.rest, to, q, 1.4); else hop(b.g, from, b.rest, p, 2.2);
        if (p <= 0) b.g.position.y += lerp(9, 0, bounce(seg(t, a, a + 0.7))) + Math.max(0, Math.sin(t * 2.2 - b.i * 0.5)) * 0.12;
        if (q >= 1) b.g.position.y += 0.45 * Math.sin(Math.PI * seg(t, 36.4 + b.end * 0.12, 37 + b.end * 0.12)) + 0.1 * Math.max(0, Math.sin(t * 2.4 - b.end * 0.6));
        b.mat.color.copy(col(C.cream)).lerp(col(HUES[b.s - 1]!), 0.55 * smooth(seg(t, go + 0.5, go + 0.9)));
      });
      pop(done, t, 36.8, 41.4);
    },
  };
}

/* ---------- 2 · ages in lanes ---------- */
const AGES = [29, 7, 45, 38, 23, 16, 3, 25, 41, 12];
const SORTED = [...AGES].sort((a, b) => a - b);
const PUT = AGES.map((_, i) => 52 + i * 1.45), TIDY = [0, 1, 2, 3, 4].map((i) => 69.4 + i * 1.3), JOIN = [0, 1, 2, 3, 4].map((i) => 79 + i * 1.2);
const LANES = [0, 1, 2, 3, 4].map((b) => AGES.filter((a) => Math.floor(a / 10) === b));
function lanes(k: Kit): Beat {
  const g = new THREE.Group(), X = (b: number) => (b - 2) * 3.9, RX = (i: number) => (i - 4.5) * 1.96, Z = (s: number) => 1.4 - s * 1.75;
  const trays = LANES.map((_, b) => {
    const o = new THREE.Group(), base = k.box(3.5, 0.4, 6, HUES[b]!, 0.16);
    base.position.set(0, 0.2, -0.4); o.add(base);
    for (const s of [-1, 1]) { const r = k.box(0.3, 0.9, 6, C.deep, 0.12); r.position.set(s * 1.7, 0.45, -0.4); o.add(r); }
    const l = k.tag(`${b * 10}-${b * 10 + 9}`, 1.3, HUES[b]!);
    l.position.set(0, 0.55, 3); o.add(l);
    o.position.x = X(b); g.add(o);
    return { o, l };
  });
  const cards = AGES.map((v, i) => {
    const c = k.block(1.8, 1.55, 0.42, C.paper, String(v), 1.4);
    g.add(c.g);
    const b = Math.floor(v / 10), lane = LANES[b]!;
    return { ...c, v, i, b, s0: lane.indexOf(v), s1: [...lane].sort((p, q) => p - q).indexOf(v), end: SORTED.indexOf(v) };
  });
  const sum = AGES.map((v) => { const s = k.tag(`${v} // 10 = ${Math.floor(v / 10)}`, 1.5, HUES[Math.floor(v / 10)]!); s.position.set(0, 4.8, -5); g.add(s); return s; });
  return {
    from: 42, to: 92, g,
    focus: (t) => {
      const i = stepAt(t, PUT), a = stepAt(t, TIDY), j = stepAt(t, JOIN);
      if (j >= 0 && t < 85.2) return [X(j), 1.2, 1.4];
      if (a >= 0 && t < 76.4) return [X(a), 1.2, 1.4];
      if (i >= 0 && t < 67) { const c = cards[i]!.g.position; return [c.x, c.y + 0.3, c.z + 0.3]; }
      return track(t, [[48.2, [RX(0), 2.4, -6]], [49.4, null], [50, [X(0), 0.8, 1]], [51.6, null], [86.6, [RX(9), 1.6, 5.4]], [88.4, null]]);
    },
    update(t) {
      trays.forEach((r, i) => { const p = smooth(seg(t, 49.2 + i * 0.15, 50 + i * 0.15)); r.o.visible = p > 0; r.o.position.y = lerp(-1.6, 0, p); pop(r.l, t, 50 + i * 0.15, 79); });
      cards.forEach((c) => {
        const a = 42.8 + c.i * 0.18, p = smooth(seg(t, PUT[c.i]!, PUT[c.i]! + 1)), j = JOIN[c.b]! + c.s1 * 0.22, q = smooth(seg(t, j, j + 0.9));
        const s = keys(t, [[0, c.s0], [TIDY[c.b]!, c.s1]], 0.8), sw = c.s0 !== c.s1 ? Math.sin(Math.PI * seg(t, TIDY[c.b]!, TIDY[c.b]! + 0.8)) : 0;
        const lane: V3 = [X(c.b), 1.02 + sw * (c.s1 < c.s0 ? 1.5 : 0.5), Z(s)], top: V3 = [RX(c.i), 1.5, -6], end: V3 = [RX(c.end), 1.05, 5];
        c.g.visible = t > a;
        if (q > 0) hop(c.g, lane, end, q, 1.6); else hop(c.g, top, lane, p, 2.4);
        c.g.position.y += lerp(9, 0, bounce(seg(t, a, a + 0.7))) + Math.sin(t * 1.7 + c.i) * 0.03 + 0.5 * Math.sin(Math.PI * seg(t, 86.6 + c.end * 0.14, 87.2 + c.end * 0.14));
        c.g.rotation.x = lerp(-0.2 - 0.55 * p, -0.35, q);
        c.mat.color.copy(col(C.paper)).lerp(col(HUES[c.b]!), 0.45 * p).lerp(col(C.sage), 0.8 * q);
      });
      sum.forEach((s, i) => pop(s, t, PUT[i]! + 0.05, PUT[i + 1] ?? 67.4, 0.35));
    },
  };
}

/* ---------- 3 · an even spread, and a bad one ---------- */
function spread(k: Kit): Beat {
  const g = new THREE.Group(), N = 48, X = (b: number) => (b - 3.5) * 2.3;
  const balls = k.mob(k.geo('pea', () => new THREE.SphereGeometry(0.42, 16, 12)), N);
  const boxes = Array.from({ length: 8 }, (_, b) => { const o = k.box(2.1, 0.9, 2.1, C.deep, 0.2); o.position.set(X(b), 0.45, 0); g.add(o); return o; });
  const good = k.tag('8 small jobs', 1.5, C.sage), bad = k.tag('one huge job', 1.5, C.rust);
  good.position.set(0, 5, 0); bad.position.set(-4, 7, 0);
  const says = flip(k, ['steps: 288', 'steps: 2304'], 1.7, C.cream), sign = k.block(7.4, 2, 0.8, C.sage);
  says.g.position.z = 0.48; sign.g.add(says.g); sign.g.position.set(0, 1, 4.6);
  g.add(balls.m, good, bad, sign.g);
  /** Four balls per layer. */
  const nest = (b: number, q: number): V3 => [X(b) + (q % 2 ? 0.45 : -0.45), 1.25 + Math.floor(q / 4) * 0.72, q % 4 < 2 ? 0.45 : -0.45];
  return {
    from: 92, to: 126, g,
    focus: (t) => track(t, [[96, [X(0), 1.4, 1]], [97.8, null], [103.4, [0, 1.2, 5]], [105, null], [114.6, [X(5), 5, 1]], [116.4, null], [118, [0, 1.2, 5]], [119.8, null]]),
    update(t) {
      const turn = smooth(seg(t, 109, 109.6));
      boxes.forEach((o, b) => { pop(o, t, 91.4 + b * 0.1); o.material.color.copy(col(C.deep)).lerp(col(C.rust), b === 5 ? turn * 0.7 : 0); });
      for (let i = 0; i < N; i++) {
        const b = i % 8, q = Math.floor(i / 8), a = 93 + rnd(i) * 3.4, p = seg(t, a, a + 0.75), A = nest(b, q);
        const n = b === 5 ? q : 6 + (b > 5 ? b - 1 : b) * 6 + q, B = nest(5, n), go = 109.4 + n * 0.08, m = b === 5 ? 1 : smooth(seg(t, go, go + 1));
        const sway = Math.sin(t * 1.6) * 0.012 * n * turn;
        const x = b === 5 ? A[0] : lerp(A[0], B[0], m), y = b === 5 ? A[1] : lerp(A[1], B[1], m) + 4 * 1.6 * m * (1 - m), z = b === 5 ? A[2] : lerp(A[2], B[2], m);
        const wave = 0.22 * Math.max(0, Math.sin(t * 2.4 - b * 0.8)) * (1 - turn);
        balls.put(i, x + sway, lerp(12, y, bounce(p)) + (p >= 1 ? wave : 0), z, p > 0 ? 1 : 0, undefined, K.copy(col(CLAYS[b % 6]!)).lerp(col(C.rust), m * turn * 0.6));
      }
      balls.flush();
      pop(good, t, 97.6, 108.6); pop(bad, t, 114.8, 125.4);
      sign.g.visible = t > 103;
      sign.g.position.y = lerp(12, 1, bounce(seg(t, 103, 103.7)));
      const turned = seg(t, 117.6, 118.4);
      sign.g.rotation.y = (turned < 0.5 ? turned : turned - 1) * Math.PI;
      says.show(turned < 0.5 ? 'steps: 288' : 'steps: 2304');
      sign.mat.color.copy(col(C.sage)).lerp(col(C.rust), turned);
    },
  };
}

/* ---------- 4 · a photo becomes a mountain ---------- */
const PR = 8, PC = 16, LEVEL = Array.from({ length: PR * PC }, (_, i) => Math.floor((2 * Math.floor(i / PC) + (i % PC)) / 4));
const COUNT = Array.from({ length: 8 }, (_, l) => LEVEL.filter((x) => x === l).length);
function histogram(k: Kit): Beat {
  const g = new THREE.Group(), S = 0.98, dots = k.mob(k.rounded(0.9, 0.9, 0.7, 0.16), PR * PC);
  const base = k.box(19.6, 0.5, 2, C.deep, 0.2);
  base.position.set(0, 0.25, 0);
  const shade = ['#3b2420', '#5f3b35', '#875648', '#b0735a', '#d2946c', '#eab883', '#f7d9a5', '#fff4dc'];
  const seen = Array.from({ length: 8 }, () => 0);
  const spot = LEVEL.map((l) => { const q = seen[l]!++; return [(l - 3.5) * 2.35 + ((q % 3) - 1) * 0.74, 0.9 + Math.floor(q / 3) * 0.75] as const; });
  const dark = k.tag('dark', 1.4, C.deep), light = k.tag('light', 1.4, C.ochre), name = k.tag('a histogram', 1.5, C.teal);
  dark.position.set(-8.2, 0.4, 2.4); light.position.set(8.2, 0.4, 2.4); name.position.set(-6, 8.4, 0);
  g.add(dots.m, base, dark, light, name);
  return {
    from: 126, to: 152, g,
    focus: (t) => track(t, [[130.6, [-7.4, 7, 0.6]], [132, null], [133.4, [-8, 2, 0.6]], [135, null], [142, [-1.2, 5, 0.8]], [144, null]]),
    update(t) {
      const sinkB = smooth(seg(t, 132, 133));
      base.visible = sinkB > 0; base.position.y = lerp(-0.6, 0.25, sinkB);
      LEVEL.forEach((l, i) => {
        const r = Math.floor(i / PC), c = i % PC, a = 125.6 + c * 0.06 + r * 0.08, p = outBack(seg(t, a, a + 0.6));
        const go = 133.2 + (i / LEVEL.length) * 6.4, m = seg(t, go, go + 1.1), e = smooth(m), [x1, y1] = spot[i]!;
        const x0 = (c - 7.5) * S, y0 = 1 + (PR - 1 - r) * S;
        const wave = Math.sin(t * 1.8 - c * 0.4 + r * 0.3) * 0.07, glow = Math.sin(Math.PI * seg(t, 143 + l * 0.25, 143.8 + l * 0.25));
        dots.put(i, lerp(x0, x1, e), lerp(y0, y1, e) + Math.sin(Math.PI * m) * 0.6, wave * (1 - e) + Math.sin(Math.PI * m) * 2.4 + glow * 0.5, p * (1 - 0.2 * e), undefined, K.copy(col(shade[l]!)).lerp(col(C.ochre), glow * 0.4));
      });
      dots.flush();
      pop(dark, t, 134, 151.4); pop(light, t, 134.4, 151.4); pop(name, t, 142.4, 151.4);
    },
  };
}

/* ---------- 5 · price filters, and the verdict ---------- */
const PRICES = [4, 25, 12, 8, 31, 22, 15, 27, 36, 19, 2, 28];
function filters(k: Kit): Beat {
  const g = new THREE.Group(), X = (b: number) => (b - 1.5) * 4.8;
  const crates = [0, 1, 2, 3].map((b) => {
    const o = new THREE.Group(), c = HUES[b]!;
    const back = k.box(4.2, 2.6, 0.35, C.deep, 0.14), fr = k.box(4.2, 1.5, 0.35, c, 0.14), fl = k.box(4.2, 0.3, 2.8, C.deep, 0.12);
    back.position.set(0, 1.3, -1.4); fr.position.set(0, 0.75, 1.4); fl.position.set(0, 0.15, 0);
    const l = k.text(`${b * 10}-${b * 10 + 9}`, 1.5, c === C.ochre || c === C.sage ? C.ink : C.cream);
    l.position.set(0, 0, 0.22); fr.add(l);
    o.add(back, fr, fl); g.add(o);
    const mine = PRICES.filter((p) => Math.floor(p / 10) === b).map((p, i, all) => { const d = node(k, String(p), C.cream, 0.6, C.ink); d.g.position.set((i - (all.length - 1) / 2) * (all.length > 3 ? 1.03 : 1.25), 1.75, 0); o.add(d.g); return d; });
    return { o, mine };
  });
  const tap = k.tag('20 to 29', 1.5, C.rust);
  tap.position.set(0, 8, 0);
  const good = k.plaque('O(n + k)', 'spread evenly', C.sage), bad = k.plaque('O(n²)', 'all in one', C.rust);
  good.rotation.y = 0.12; bad.rotation.y = -0.12;
  const rain = k.mob(k.geo('drop', () => new THREE.SphereGeometry(0.4, 14, 10)), 36);
  g.add(tap, good, bad, rain.m);
  return {
    from: 152, to: 184, g,
    focus: (t) => track(t, [[155.8, [X(0), 2, 1.6]], [157.4, null], [160, [X(2), 4.4, 1]], [162, null]]),
    update(t) {
      const open = hold(t, 160, 168.2, 0.7);
      crates.forEach(({ o, mine }, b) => {
        const s = smooth(seg(t, 151.6 + b * 0.2, 152.6 + b * 0.2)), me = b === 2;
        o.visible = s > 0 && t < 169.6;
        o.position.set(X(b), lerp(-4, 0, s) + (me ? open * 1.5 : 0) - 8 * smooth(seg(t, 168.4, 169.6)), me ? open * 1.2 : -open * 1.2);
        mine.forEach((d, i) => {
          const a = 153 + b * 0.25 + i * 0.2;
          pop(d.g, t, a);
          d.g.position.y = lerp(9, 1.75, bounce(seg(t, a, a + 0.7))) + (me ? open * (1.5 + 0.25 * Math.sin(t * 3 + i)) : 0.06 * Math.sin(t * 2 + i + b));
          d.mat.color.copy(col(C.cream)).lerp(col(me ? C.ochre : C.stone), me ? open * 0.8 : open * 0.7);
        });
      });
      pop(tap, t, 159, 168);
      // spread out before the good sign, all in one heap before the bad one
      for (let i = 0; i < 36; i++) {
        const left = i < 18, n = i % 18, a = (left ? 170 : 174) + n * 0.28, p = seg(t, a, a + 0.8);
        const x = left ? -6.7 + (n % 6) * 1.05 : 4.6 + ((n % 3) - 1) * 0.84, y = left ? 0.4 : 0.4 + Math.floor(n / 9) * 0.76, z = 4.6 + (left ? Math.floor(n / 6) * 1.1 : Math.floor((n % 9) / 3) * 0.84);
        rain.put(i, x, lerp(13, y, bounce(p)) + (p >= 1 ? 0.12 * Math.max(0, Math.sin(t * 2.6 - n * 0.7)) : 0), z, p > 0 ? 1 : 0, undefined, K.copy(col(left ? C.ochre : C.blush)));
      }
      rain.flush();
      good.visible = t > 169.4; bad.visible = t > 173.4;
      good.position.set(-4.6, lerp(13, 0, bounce(seg(t, 169.4, 170.2))), 2);
      bad.position.set(4.6, lerp(13, 0, bounce(seg(t, 173.4, 174.2))), 2);
    },
  };
}

/* ---------- the code ---------- */
const program: Program[] = [
  {
    from: 0, to: 42, file: 'stars.py',
    code: ['stars = [5, 3, 4, 1, 5, 2,', '         4, 5, 3, 5, 4, 1]', 'bowls = [[], [], [], [], [], []]', '', 'for s in stars:', '    bowls[s].append(s)', '', 'out = []', 'for bowl in bowls:', '    out += bowl', 'print(*out)'],
    typing: [{ from: 4.9, to: 7.2, a: 1, b: 6 }, { from: 23.2, to: 25, a: 8, b: 11 }],
    steps: [
      { at: 7.4, line: 1, watch: [['stars', '12 reviews']] },
      ...TOSS.map((a, i): Step => ({ at: a, line: 6, watch: [['s', String(STARS[i])], ['in that bowl', String(STARS.slice(0, i + 1).filter((x) => x === STARS[i]).length)]] })),
      ...POUR.map((a, i): Step => ({ at: a, line: 10, watch: [['bowl', String(i + 1)], ['out', `${OUT.filter((s) => s <= i + 1).length} reviews`]] })),
      { at: 36.4, line: 11, out: OUT.join(' ') },
    ],
  },
  {
    from: 42, to: 92, file: 'ages.py',
    code: ['ages = [29, 7, 45, 38, 23,', '        16, 3, 25, 41, 12]', 'buckets = [[] for _ in range(5)]', '', 'for age in ages:', '    buckets[age // 10].append(age)', '', 'out = []', 'for b in buckets:', '    b.sort()', 'for b in buckets:', '    out += b', 'print(out[:5])', 'print(out[5:])'],
    typing: [{ from: 42.3, to: 47.4, a: 1, b: 6 }, { from: 67.2, to: 69, a: 8, b: 14 }],
    steps: [
      { at: 48.2, line: 1, watch: [['ages', '10 people']] },
      { at: 50, line: 3, watch: [['buckets', '5']] },
      ...PUT.map((a, i): Step => ({ at: a, line: 6, watch: [['age', String(AGES[i])], ['bucket', String(Math.floor(AGES[i]! / 10))]] })),
      ...TIDY.map((a, i): Step => ({ at: a, line: 10, watch: [['b', [...LANES[i]!].sort((p, q) => p - q).join(' ')]] })),
      ...JOIN.map((a, i): Step => ({ at: a, line: 12, watch: [['out', `${LANES.slice(0, i + 1).flat().length} ages`]] })),
      { at: 86.6, line: 13, out: `[${SORTED.slice(0, 5).join(', ')}]` },
      { at: 87.6, line: 14, out: `[${SORTED.slice(5).join(', ')}]` },
    ],
  },
  {
    from: 92, to: 126, file: 'spread.py',
    code: ['# a simple sort needs about', '# k * k steps for k items', 'def steps(sizes):', '    return sum(k * k for k in sizes)', '', 'even = [6, 6, 6, 6, 6, 6, 6, 6]', 'print(steps(even))', '', 'crowded = [0, 0, 0, 0, 0, 48, 0, 0]', 'print(steps(crowded))'],
    typing: [{ from: 92.3, to: 95.6, a: 1, b: 7 }, { from: 111, to: 113.4, a: 9, b: 10 }],
    steps: [
      { at: 96, line: 6, watch: [['items', '48'], ['buckets', '8']] },
      { at: 100, line: 4, watch: [['8 times', '6 * 6']] },
      { at: 103.4, line: 7, out: '288', watch: [['steps', '288']] },
      { at: 114.6, line: 9, watch: [['items', '48'], ['in one', '48']] },
      { at: 118, line: 10, out: '2304', watch: [['steps', '2304']] },
    ],
  },
  {
    from: 126, to: 152, file: 'histogram.py',
    code: ['# brightness: 0 dark, 7 light', 'photo = [(2 * row + col) // 4', '         for row in range(8)', '         for col in range(16)]', '', 'count = [0] * 8', 'for dot in photo:', '    count[dot] += 1', 'print(count)'],
    typing: [{ from: 126.3, to: 129.8, a: 1, b: 9 }],
    steps: [
      { at: 130.6, line: 2, watch: [['photo', '128 dots']] },
      { at: 133.4, line: 8, watch: [['photo', '128 dots'], ['buckets', '8']] },
      { at: 142, line: 9, out: `[${COUNT.join(', ')}]` },
    ],
  },
  {
    from: 152, to: 184, file: 'filter.py',
    code: ['prices = [4, 25, 12, 8, 31, 22,', '          15, 27, 36, 19, 2, 28]', 'shelf = [[], [], [], []]', 'for p in prices:', '    shelf[p // 10].append(p)', '', '# tap on "20 to 29"', 'print(shelf[2])'],
    typing: [{ from: 152.3, to: 155.2, a: 1, b: 5 }, { from: 157.6, to: 159, a: 7, b: 8 }],
    steps: [
      { at: 155.8, line: 5, watch: [['prices', '12'], ['shelf', '4 boxes']] },
      { at: 160, line: 8, out: `[${PRICES.filter((p) => Math.floor(p / 10) === 2).join(', ')}]`, watch: [['opened', '1 box'], ['ignored', '3 boxes']] },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 41.6, 'Five bowls, no comparing'],
    [42.4, 91.6, 'A bucket for each range'],
    [92.4, 125.6, 'Best when spread out'],
    [126.4, 151.6, 'The mountain in a photo'],
    [152.4, 168.4, 'Open only one box'],
    [168.8, 183.2, 'When it shines'],
  ],
  captions: [
    [4.8, 9.2, 'App reviews. Can you sort them by [o:stars]?'],
    [9.4, 14.4, 'Put out 5 bowls. [t:The number] says where to go.'],
    [14.6, 22.4, 'No review is ever compared with another!'],
    [22.6, 25.8, 'Now empty the bowls, [o:one by one].'],
    [26, 31, 'First all the 1s, then the 2s, the 3s...'],
    [31.2, 36.2, '...the 4s and the 5s.'],
    [36.4, 41.6, '[s:Sorted]. Each review moved just twice.'],
    [42.4, 47.8, 'Ages have too many values for one bowl each.'],
    [48, 51.8, 'So each [p:bucket] takes a range: 0 to 9, 10 to 19...'],
    [52, 58, 'Divide by 10, drop the rest: 29 goes to [s:bucket 2].'],
    [58.2, 66.8, 'One small sum per person. No searching.'],
    [67, 69.2, 'Inside, it is still a bit messy.'],
    [69.4, 76, 'So tidy up [o:each bucket]. Only a few items: quick!'],
    [76.2, 78.8, 'Then join them, from left to right.'],
    [79, 85.8, 'Every age here is smaller than in the [t:next] bucket.'],
    [86, 91.6, 'Split, tidy, join: that is [s:bucket sort].'],
    [92.4, 97.4, 'Here are 48 items, [s:spread evenly].'],
    [97.6, 103.2, '6 in each bucket: 8 very small jobs.'],
    [103.4, 108.6, 'About 6 × 6 steps each, [s:288] together.'],
    [108.8, 114.4, 'But what if they all want [r:the same bucket]?'],
    [114.6, 119.8, 'One huge job: 48 × 48 is [r:2304] steps.'],
    [120, 125.6, 'So choose buckets that [p:share the items] well.'],
    [126.4, 130.4, 'You have seen buckets before: in a [o:photo].'],
    [130.6, 133.2, 'Take every dot, from dark to light...'],
    [133.4, 141.8, '...and drop it into the bucket of its [o:brightness].'],
    [142, 146.6, 'This little mountain is a [t:histogram].'],
    [146.8, 151.6, 'Photo apps read it to fix a dark picture.'],
    [152.4, 157.4, 'Online shops love buckets, too.'],
    [157.6, 160.8, 'You tap on a [r:price range]...'],
    [161, 168.4, '...and the shop opens [o:one box], not all of them.'],
    [168.8, 173.2, 'Spread evenly, it takes [s:one step per item].'],
    [173.4, 177.4, 'All in one bucket? Then it is [r:slow].'],
    [177.6, 183.2, 'Next: what sorted lists are [t:really] good for!'],
  ],
  shots: [
    [0, 0, 0, 2.6, 0.8, -20, 20, 38, 1.02],
    [6, 0, 0, 2.6, 0.8, -8, 24, 38, 1.02],
    [20, 0, 0, 2.6, 0.8, 8, 26, 38, 1.02],
    [32, 0, 0, 2.6, 0.8, -6, 23, 38, 1.02],
    [41, 0, 0, 2.6, 0.8, 14, 20, 38, 1.02],
    [46, 1, 0, 2.2, -1.6, 14, 27, 39, 1.02],
    [58, 1, 0, 1.8, -0.8, 0, 32, 40, 1.04],
    [76, 1, 0, 1.6, 0, -10, 33, 40, 1.04],
    [91, 1, 0, 1.6, 0.6, 8, 30, 40, 1.04],
    [95.4, 2, 0, 3.6, 0.4, 16, 15, 38, 1.08],
    [108, 2, 0, 3.8, 0.4, -4, 17, 38, 1.08],
    [125, 2, 0, 4.4, 0.4, -16, 14, 38, 1.08],
    [128.6, 3, 0, 4.5, 0, -14, 9, 37, 1.12],
    [140, 3, 0, 4.7, 0, 6, 12, 38, 1.12],
    [151, 3, 0, 4.7, 0, 16, 10, 38, 1.12],
    [155, 4, 0, 3.5, 0, 12, 17, 38, 1.05],
    [166, 4, 0, 3.6, 0.4, -6, 18, 37, 1.05],
    [171, 4, 0, 2.7, 1, 2, 14, 32, 1.05],
    [184, 4, 0, 2.7, 1, 14, 17, 31, 1.05],
  ],
  build: (ctx) => playBeats(ctx, [bowls, lanes, spread, histogram, filters]),
};
