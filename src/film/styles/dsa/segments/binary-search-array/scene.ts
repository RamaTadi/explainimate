import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { bounce, C, hold, keys, lerp, seg, smooth, stepAt } from '../../ease';
import { col, pop, type Kit, type V3 } from '../../kit';
import { flip, grid, pointer } from '../../pieces';
import type { Program, SegmentScene, Step, Watch } from '../../segment';

/* ---------- 1 · the dictionary ---------- */
const ABC = 'abcdefghijklmnopqrstuvwxyz';
/** Every look: which page, and the range that is left afterwards. */
const PAGES = [{ m: 12, lo: 13, hi: 25 }, { m: 19, lo: 13, hi: 18 }, { m: 15, lo: 16, hi: 18 }, { m: 17, lo: 18, hi: 18 }, { m: 18, lo: 18, hi: 18 }].map((p, i) => ({ ...p, at: 11.6 + i * 1.8 }));
function dictionary(k: Kit): Beat {
  const g = new THREE.Group(), X = (i: number) => (i - 12.5) * 0.75;
  const cover = k.box(20.4, 0.7, 4.6, C.rust, 0.25), spine = k.box(20.4, 0.4, 3.4, C.deep, 0.15);
  cover.position.set(0, 0.35, 0); spine.position.set(0, 0.85, 0);
  g.add(cover, spine);
  const hues = [C.ochre, C.blush, C.sage];
  const pages = [...ABC].map((c, i) => {
    const o = new THREE.Group(), b = k.block(0.66, 3.4, 0.3, C.paper), tab = k.box(0.66, 1.15, 0.36, hues[i % 3]!, 0.1), l = k.text(c, 1.15);
    b.g.position.y = 1.7; tab.position.y = 3.9; l.position.set(0, 3.94, 0.24);
    o.add(b.g, tab, l); g.add(o);
    return { o, b, tab };
  });
  const says = PAGES.map((p, i) => { const s = k.tag(i === 4 ? 's: found!' : ABC[p.m]! < 's' ? `${ABC[p.m]}: go right` : `${ABC[p.m]}: go left`, 1.5, i === 4 ? C.sage : C.plum); g.add(s); return s; });
  return {
    from: 0, to: 24, g,
    focus: (t) => { const i = stepAt(t, PAGES.map((p) => p.at)); return i >= 0 && t < 21 ? [X(PAGES[i]!.m), 5.4, 0.6] : track(t, [[7.6, [X(0), 4.6, 0.4]], [9.4, null]]); },
    update(t) {
      pop(cover, t, 0.2); pop(spine, t, 0.35);
      const run = (t - 7.6) / 0.09;
      pages.forEach((p, i) => {
        const a = 0.6 + i * 0.05, up = smooth(seg(t, a, a + 0.7));
        const gone = PAGES.find((q) => i < q.lo || i > q.hi), fold = gone ? smooth(seg(t, gone.at + 0.9 + Math.abs(i - gone.m) * 0.02, gone.at + 1.6 + Math.abs(i - gone.m) * 0.02)) : 0;
        const pick = PAGES.reduce((m, q, n) => Math.max(m, q.m === i ? (n === 4 ? smooth(seg(t, q.at, q.at + 0.5)) : hold(t, q.at, q.at + 1.1, 0.35)) : 0), 0);
        const skim = t < 10 && i <= 18 ? Math.max(0, 1 - Math.abs(run - i * 1.1) / 2) : 0;
        p.o.visible = up > 0;
        p.o.position.set(X(i), 1 + pick * 0.9 + skim * 0.4, pick * 0.5);
        p.o.rotation.x = -(1 - up) * 1.5 - fold * 1.42 + Math.sin(t * 1.5 + i * 0.5) * 0.03 * (1 - fold);
        p.o.scale.x = 1 + pick * 0.35;
        p.b.mat.color.copy(col(C.paper)).lerp(col(C.stone), fold * 0.8).lerp(col(i === 18 ? C.sage : C.plum), pick * 0.7);
        p.tab.material.color.copy(col(hues[i % 3]!)).lerp(col(C.stone), fold * 0.9).lerp(col(i === 18 ? C.sage : C.cream), pick * 0.8);
      });
      says.forEach((s, i) => { const p = PAGES[i]!; pop(s, t, p.at + 0.2, i === 4 ? 23.4 : PAGES[i + 1]!.at, 0.35); s.position.set(Math.max(-6, Math.min(6, X(p.m))), 8, 0.6); });
    },
  };
}

/* ---------- lockers with hinged doors ---------- */
function lockers(k: Kit, values: number[], pitch: number, hue: string) {
  const g = new THREE.Group(), X = (i: number) => (i - (values.length - 1) / 2) * pitch, w = pitch - 0.12, H = 3.5;
  const plinth = k.box(values.length * pitch + 0.6, 0.9, 2.6, C.deep, 0.22);
  plinth.position.y = 0.45;
  g.add(plinth);
  const list = values.map((v, i) => {
    const o = new THREE.Group(), box = k.box(w, H, 1.6, C.deep, 0.18), back = k.block(w - 0.34, H - 0.5, 0.2, C.paper, String(v), Math.min(1.7, w * 0.95), C.ink);
    back.g.position.z = 0.8;
    const hinge = new THREE.Group(), door = k.box(w - 0.2, H - 0.3, 0.22, hue, 0.12), knob = k.ball(0.15, C.ochre);
    hinge.position.set(-(w - 0.2) / 2, 0, 1.05); door.position.x = (w - 0.2) / 2; knob.position.set(w - 0.55, 0, 0.2);
    hinge.add(door, knob);
    o.add(box, back.g, hinge); g.add(o);
    const no = k.text(String(i), 1.05, C.cream); no.position.set(X(i), 0.45, 1.36); g.add(no);
    return { o, hinge, door, back, no };
  });
  return {
    g, X, list,
    render(t: number, at: number, look: (i: number) => { open: number; out: number; found?: number; lift?: number }) {
      pop(plinth, t, at - 0.8);
      list.forEach((e, i) => {
        const a = at + i * 0.1, p = seg(t, a, a + 0.75), s = look(i);
        e.o.visible = t > a;
        e.o.position.set(X(i), lerp(12, 0.9 + H / 2, bounce(p)) + (s.lift ?? 0) + Math.sin(t * 1.5 - i * 0.5) * 0.02, -s.out * 1.3);
        e.hinge.rotation.y = -s.open * (1 - s.out) * 1.95; // doors that are ruled out close again
        e.door.material.color.copy(col(hue)).lerp(col(C.stone), s.out * 0.85).lerp(col(C.sage), s.found ?? 0);
        e.back.mat.color.copy(col(C.paper)).lerp(col(C.stone), s.out * 0.7).lerp(col(C.sage), (s.found ?? 0) * 0.8);
        pop(e.no, t, at + 1.2 + i * 0.05);
      });
    },
  };
}

/* ---------- 2 · find 41 ---------- */
const A = [3, 8, 12, 17, 21, 26, 34, 41, 47, 52, 60], TARGET = 41;
interface Probe { at: number; lo: number; hi: number; mid: number; lo2: number; hi2: number }
/** Runs the search and stamps every look with its time. */
function probe(a: number[], target: number, times: number[]): Probe[] {
  const out: Probe[] = [];
  let lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1, was = { at: times[out.length]!, lo, hi, mid };
    if (a[mid] === target) { out.push({ ...was, lo2: lo, hi2: hi }); break; }
    if (a[mid]! < target) lo = mid + 1; else hi = mid - 1;
    out.push({ ...was, lo2: lo, hi2: hi });
  }
  return out;
}
const LOOKS = probe(A, TARGET, [40, 46.6, 53, 59]);
function search(k: Kit): Beat {
  const g = new THREE.Group(), row = lockers(k, A, 1.74, C.teal), { X } = row;
  const lo = pointer(k, 'lo', C.plum), hi = pointer(k, 'hi', C.rust), mid = k.tag('mid', 1.35, C.ochre);
  const want = k.tag('looking for 41', 1.5, C.ochre);
  want.position.set(0, 8.9, 0);
  const says = LOOKS.map((p, i) => { const v = A[p.mid]!, s = k.tag(v === TARGET ? '41 = 41' : v < TARGET ? `${v} < 41` : `${v} > 41`, 1.6, v === TARGET ? C.sage : v < TARGET ? C.plum : C.rust); s.position.set(i === 0 ? 0 : 1, 8.9, 0); g.add(s); return s; });
  g.add(row.g, lo.g, hi.g, mid, want);
  const gate = (key: 'lo' | 'hi') => [[0, X(LOOKS[0]![key])] as const, ...LOOKS.map((p) => [p.at + 3.2, X(p[key === 'lo' ? 'lo2' : 'hi2'])] as const)];
  const L = gate('lo'), R = gate('hi');
  return {
    from: 24, to: 74, g,
    focus: (t) => {
      const i = stepAt(t, LOOKS.map((p) => p.at)), p = LOOKS[i];
      if (p && t < 63.4) return t < p.at + 3.2 || i === 3 ? [X(p.mid), 2.8, 1.4] : [X(p.lo2 !== p.lo ? p.lo2 : p.hi2), 5.4, 0.6];
      return track(t, [[32.4, [X(0), 2.8, 1.4]], [34, null], [37, [X(0), 5.6, 0.6]], [38.8, null], [65, [X(7), 2.8, 1.4]], [67, null]]);
    },
    update(t) {
      const found = smooth(seg(t, 61.8, 62.4));
      row.render(t, 24.4, (i) => {
        const p = LOOKS.find((q) => q.mid === i), out = LOOKS.find((q) => i < q.lo2 || i > q.hi2);
        return { open: p ? smooth(seg(t, p.at + 0.6, p.at + 1.4)) : 0, out: out ? smooth(seg(t, out.at + 3.4 + Math.abs(i - out.mid) * 0.08, out.at + 4.1 + Math.abs(i - out.mid) * 0.08)) : 0, found: i === 7 ? found : 0, lift: i === 7 ? found * 0.35 + 0.4 * Math.abs(Math.sin((t - 62) * 2.6)) * hold(t, 62, 73, 0.6) : 0 };
      });
      pop(lo.g, t, 37, 73.4); pop(hi.g, t, 37.4, 73.4);
      const bob = 0.1 * Math.sin(t * 3);
      const xl = keys(t, L, 0.9), xr = keys(t, R, 0.9), near = Math.max(0, 1 - (xr - xl) / 1.8) * 0.75;
      lo.to(xl - near, 4.8 + bob); hi.to(xr + near, 4.8 - bob);
      const cur = LOOKS[Math.max(0, stepAt(t, LOOKS.map((p) => p.at)))]!;
      pop(mid, t, 40, 73.4);
      mid.scale.multiplyScalar(1 + 0.25 * hold(t, cur.at, cur.at + 0.7, 0.3));
      mid.position.set(keys(t, LOOKS.map((p) => [p.at, X(p.mid)] as const), 0.6), 0.1, 3);
      pop(want, t, 28, 40);
      says.forEach((s, i) => pop(s, t, LOOKS[i]!.at + 1.5, LOOKS[i + 1]?.at ?? 73.4, 0.4));
    },
  };
}

/* ---------- 3 · a mixed-up row ---------- */
const MIX = [41, 3, 26, 8, 12];
const WRONG = probe(MIX, 41, [82, 85.4, 88.6]);
function mixed(k: Kit): Beat {
  const g = new THREE.Group(), row = lockers(k, MIX, 3, C.plum), { X } = row;
  const cry = k.tag("I'm here!", 1.6, C.rust), bad = k.tag('not sorted', 1.5, C.rust);
  cry.position.set(X(0) + 0.6, 6.6, 0.6); bad.position.set(3, 7.4, 0);
  const lo = pointer(k, 'lo', C.teal);
  const verdict = k.plaque('sort first', 'then search', C.sage);
  verdict.rotation.y = -0.15;
  g.add(row.g, cry, bad, lo.g, verdict);
  return {
    from: 74, to: 104, g,
    focus: (t) => { const p = WRONG[stepAt(t, WRONG.map((q) => q.at))]; return p && t < 91.4 ? [X(p.mid), 2.8, 1.4] : null; },
    update(t) {
      row.render(t, 74.4, (i) => {
        const p = WRONG.find((q) => q.mid === i), out = WRONG.find((q) => i < q.lo2), peek = i === 0 ? smooth(seg(t, 94.4, 95.4)) : 0;
        return { open: Math.max(p ? smooth(seg(t, p.at + 0.4, p.at + 1.2)) : 0, peek), out: (out ? smooth(seg(t, out.at + 1.8 + (out.mid - i) * 0.1, out.at + 2.5 + (out.mid - i) * 0.1)) : 0) * (i === 0 ? 1 - peek : 1), lift: peek * 0.5 * Math.abs(Math.sin(t * 3)) };
      });
      pop(lo.g, t, 80, 91.6);
      lo.to(keys(t, [[0, X(0)], ...WRONG.map((p) => [p.at + 1.8, p.lo2 > 4 ? X(4) + 2.2 : X(p.lo2)] as const)], 0.8), 4.8 + 0.1 * Math.sin(t * 3));
      pop(bad, t, 76.4, 82); pop(cry, t, 95.2, 103.4);
      verdict.visible = t > 98.6;
      verdict.position.set(4.6, lerp(13, 0, bounce(seg(t, 98.6, 99.4))), 4);
    },
  };
}

/* ---------- 4 · strips that halve ---------- */
const HALVES = [1000, 500, 250, 125, 62, 31, 15, 7, 3, 1];
const CUT = HALVES.map((_, i) => 111 + i * 0.95);
function strips(k: Kit): Beat {
  const g = new THREE.Group(), hues = [C.rust, C.ochre, C.sage, C.teal, C.plum], LEN = (i: number) => Math.max(0.5, 16 / 2 ** i), y = (i: number) => 8.9 - i * 0.86;
  const bars = HALVES.map((n, i) => {
    const b = k.box(LEN(i), 0.74, 1.4, hues[i % 5]!, 0.2), l = k.tag(String(n), 0.98, undefined, C.ink);
    g.add(b, l);
    return { b, l };
  });
  const board = k.block(9, 2.1, 0.9, C.teal), say = flip(k, ['0 looks', ...HALVES.map((_, i) => `${i + 1} look${i ? 's' : ''}`), 'a million: 20', '8 billion: 33'], 1.6, C.cream, 8.2);
  say.g.position.z = 0.54; board.g.add(say.g);
  const verdict = k.plaque('O(log n)', 'halve, halve...', C.sage);
  verdict.rotation.y = -0.14;
  for (const x of [-1.7, 1.7]) { const l = k.box(0.4, 1.8, 0.4, C.deep, 0.15); l.position.set(x, -0.5, 0); verdict.add(l); }
  g.add(board.g, verdict);
  return {
    from: 104, to: 140, g,
    focus: (t) => { const i = stepAt(t, CUT); return i >= 0 && t < 120.6 ? [-8 + LEN(i), y(i), 0.9] : track(t, [[121.6, [4, 4, 1.4]], [123.2, null], [125, [4, 4, 1.4]], [126.6, null], [129.4, [4, 4, 1.4]], [131, null]]); },
    update(t) {
      bars.forEach((e, i) => {
        const a = i ? CUT[i]! - 0.45 : 104.4, p = smooth(seg(t, a, a + 0.8)), L = LEN(i);
        e.b.visible = p > 0;
        // each strip is broken off the one above and slides down
        e.b.position.set(-8 + L / 2 + (i ? (1 - p) * L * 0.5 : 0), i ? lerp(y(i - 1), y(i), p) : lerp(14, y(0), p), Math.sin(Math.PI * p) * (i ? 1.6 : 0) + Math.sin(t * 1.7 - i * 0.6) * 0.05);
        const now = hold(t, CUT[i]!, CUT[i]! + 0.95, 0.25);
        e.b.scale.set(1, 1 + now * 0.12, 1);
        pop(e.l, t, a + 0.5, 139.4);
        e.l.position.set(-8 + L + 1.4 + (i > 4 && i % 2 ? 1.7 : 0), y(i), 0.9);
      });
      board.g.visible = t > 109 && t < 133.4;
      board.g.position.set(4, lerp(13, 4, bounce(seg(t, 109, 109.8))) + 11 * smooth(seg(t, 132.4, 133.4)) + 0.05 * Math.sin(t * 2), 0.6);
      const n = stepAt(t, CUT) + 1;
      say.show(t < 125 ? (n === 0 ? '0 looks' : n === 1 ? '1 look' : `${n} looks`) : t < 129.4 ? 'a million: 20' : '8 billion: 33');
      board.mat.color.copy(col(C.teal)).lerp(col(C.plum), hold(t, 125, 140, 0.4));
      verdict.visible = t > 133.2;
      verdict.position.set(3.6, lerp(13, 1.2, bounce(seg(t, 133.2, 134))), 1.4);
    },
  };
}

/* ---------- 5 · a wall of photos ---------- */
const ROWS = 8, COLS = 16, DAY = 90;
const ZOOM: { at: number; lo: number; hi: number; mid: number }[] = [];
{
  let lo = 0, hi = ROWS * COLS;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (mid + 1 < DAY) lo = mid + 1; else hi = mid;
    ZOOM.push({ at: 148.4 + ZOOM.length * 1.35, lo, hi, mid });
  }
}
function photos(k: Kit): Beat {
  const g = new THREE.Group(), wall = grid(k, ROWS, COLS, { pitch: 1.18, standing: true, depth: 0.7 });
  const base = k.box(20, 0.6, 2.4, C.deep, 0.22);
  g.add(wall.g, base);
  wall.g.position.y = 0.6;
  const i0 = DAY - 1, hit = wall.at(Math.floor(i0 / COLS), i0 % COLS), at: V3 = [hit[0], hit[1] + 0.6, hit[2]];
  const card = k.block(5.4, 4.2, 0.6, C.ochre), sun = k.ball(0.7, '#ffdf8a', 0.3), hill = k.ball(1, C.sage), cap = k.text('day 90', 1.15);
  sun.position.set(1.2, 0.9, 0.3); sun.scale.z = 0.4; hill.position.set(-0.6, 0, 0.35); hill.scale.set(1.9, 0.8, 0.35); cap.position.set(0, -1.45, 0.36);
  card.g.add(sun, hill, cap);
  const left = k.plaque('O(log n)', 'needs order', C.sage), slow = k.plaque('O(n)', 'one by one', C.rust);
  left.rotation.y = 0.12; slow.rotation.y = -0.12;
  g.add(card.g, left, slow);
  const hue = (r: number, c: number) => [C.teal, '#6fb5a4', '#b5cf9c', '#f0d38c', C.ochre, C.blush, C.rust, C.plum][Math.min(7, Math.floor((c + r * 0.6) / 2.6))]!;
  return {
    from: 140, to: 178, g,
    focus: (t) => track(t, [[144.6, [wall.at(0, 0)[0], wall.at(0, 0)[1] + 0.6, 0.6]], [146.2, null], [148.4, at], [150.2, null], [159.4, [at[0], 5, 3.4]], [161.4, null]]),
    update(t) {
      pop(base, t, 139.4);
      const n = stepAt(t, ZOOM.map((z) => z.at)), last = ZOOM[ZOOM.length - 1]!.at + 0.6, fly = smooth(seg(t, last, last + 1));
      wall.render((r, c) => {
        const i = r * COLS + c, a = 139.6 + c * 0.06 + (ROWS - r) * 0.08, me = i === i0;
        const z = ZOOM.find((q) => i < q.lo || i > q.hi || (i === q.hi && q.lo === q.hi && !me)), out = z ? smooth(seg(t, z.at + 0.25 + Math.abs(i - z.mid) * 0.006, z.at + 0.8 + Math.abs(i - z.mid) * 0.006)) : 0;
        const probeNow = n >= 0 && ZOOM[n]!.mid === i ? hold(t, ZOOM[n]!.at, ZOOM[n]!.at + 0.9, 0.2) : 0;
        const wave = Math.sin(t * 1.8 - c * 0.4 + r * 0.5) * 0.07;
        return { show: smooth(seg(t, a, a + 0.6)) * (1 - out * 0.45), base: hue(r, c), tint: probeNow > 0 ? [C.paper, probeNow] : [C.stone, out * 0.75], lift: wave - out * 0.5 + probeNow * 0.8 + (me ? fly * 0.5 : 0) };
      });
      const away = smooth(seg(t, 166, 167));
      card.g.visible = fly > 0;
      card.g.scale.setScalar(Math.max(0.001, lerp(0.2, 1, fly)));
      card.g.position.set(lerp(at[0], 0, fly), lerp(at[1], 5.4, fly) + 0.12 * Math.sin(t * 2), lerp(at[2], 4, fly) - away * 0.4);
      card.g.rotation.y = 0.12 * Math.sin(t * 1.3);
      left.visible = t > 166.4; slow.visible = t > 168.2;
      left.position.set(-5.4, lerp(13, 0, bounce(seg(t, 166.4, 167.2))), 4.6);
      slow.position.set(5.4, lerp(13, 0, bounce(seg(t, 168.2, 169))), 4.6);
    },
  };
}

/* ---------- the code ---------- */
const w = (lo: number, hi: number, mid?: number): Watch => [['lo', String(lo)], ['hi', String(hi)], ...(mid === undefined ? [] : [['mid', String(mid)] as [string, string]])];
const program: Program[] = [
  {
    from: 0, to: 24, file: 'dictionary.py',
    code: ['abc = "abcdefghijklmnopqrstuvwxyz"', '', '# from the front, one by one', 'looks = abc.index("s") + 1', 'print(looks, "looks")', '', '# or: open it in the middle'],
    typing: [{ from: 4.9, to: 7.4, a: 1, b: 5 }, { from: 10.2, to: 11, a: 7, b: 7 }],
    steps: [
      { at: 7.6, line: 4, watch: [['looks', '19']] },
      { at: 9.2, line: 5, out: '19 looks' },
      ...PAGES.map((p, i): Step => ({ at: p.at, line: 0, in: `abc[${p.m}]`, out: `'${ABC[p.m]}'`, watch: [['looks', String(i + 1)], ['still open', i === 4 ? 'found' : `${p.hi - p.lo + 1} page${p.hi > p.lo ? 's' : ''}`]] })),
    ],
  },
  {
    from: 24, to: 104, file: 'find.py',
    code: ['def find(a, target):', '    lo, hi = 0, len(a) - 1', '    while lo <= hi:', '        mid = (lo + hi) // 2', '        if a[mid] == target:', '            return mid', '        if a[mid] < target:', '            lo = mid + 1', '        else:', '            hi = mid - 1', '    return -1', 'a = [3, 8, 12, 17, 21, 26,', '     34, 41, 47, 52, 60]', 'print(find(a, 41))'],
    typing: [{ from: 24.3, to: 31.6, a: 1, b: 14 }],
    steps: [
      { at: 32.4, line: 12, watch: [['a', '11 numbers'], ['target', '41']] },
      { at: 37, line: 2, watch: w(0, 10) },
      ...LOOKS.flatMap((p): Step[] => {
        const v = A[p.mid]!;
        return [
          { at: p.at, line: 4, watch: w(p.lo, p.hi, p.mid) },
          { at: p.at + 1.4, line: v === TARGET ? 5 : 7, watch: w(p.lo, p.hi, p.mid) },
          v === TARGET ? { at: p.at + 2.8, line: 6, watch: w(p.lo, p.hi, p.mid) } : { at: p.at + 3.2, line: v < TARGET ? 8 : 10, watch: w(p.lo2, p.hi2, p.mid) },
        ];
      }),
      { at: 65, line: 14, out: '7', watch: [['looks', '4'], ['of', '11 doors']] },
      { at: 79, line: 0, in: 'find([41, 3, 26, 8, 12], 41)', watch: w(0, 4) },
      ...WRONG.flatMap((p): Step[] => [{ at: p.at, line: 7, watch: w(p.lo, p.hi, p.mid) }, { at: p.at + 1.8, line: 8, watch: w(p.lo2, p.hi2, p.mid) }]),
      { at: 92, line: 11, out: '-1', watch: [['lo', '5'], ['hi', '4'], ['left', 'nothing']] },
    ],
  },
  {
    from: 104, to: 140, file: 'halving.py',
    code: ['def looks(n):', '    count = 0', '    while n > 0:', '        n = n // 2', '        count += 1', '    return count', '', 'print(looks(1000))', 'print(looks(1_000_000))', 'print(looks(8_000_000_000))'],
    typing: [{ from: 104.3, to: 108.8, a: 1, b: 10 }],
    steps: [
      { at: 109.6, line: 2, watch: [['n', '1000'], ['count', '0']] },
      ...CUT.map((a, i): Step => ({ at: a, line: 5, watch: [['n', String(HALVES[i + 1] ?? 0)], ['count', String(i + 1)]] })),
      { at: 121.6, line: 8, out: '10' },
      { at: 125, line: 9, out: '20', watch: [['n', 'a million'], ['count', '20']] },
      { at: 129.4, line: 10, out: '33', watch: [['n', '8 billion'], ['count', '33']] },
    ],
  },
  {
    from: 140, to: 178, file: 'album.py',
    code: ['from bisect import bisect_left', '', '# one photo a day, in order', 'days = list(range(1, 129))', '', '# jump to day 90', 'i = bisect_left(days, 90)', 'print("photo", i, "is day", days[i])'],
    typing: [{ from: 140.3, to: 143.8, a: 1, b: 8 }],
    steps: [
      { at: 144.6, line: 4, watch: [['days', '128 photos']] },
      ...ZOOM.map((z, i): Step => ({ at: z.at, line: 7, watch: [['looks', String(i + 1)], ['still open', String(z.hi - z.lo + 1)]] })),
      { at: 159.4, line: 8, out: 'photo 89 is day 90', watch: [['i', '89'], ['looks', String(ZOOM.length)]] },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 23.6, 'How you use a dictionary'],
    [24.4, 73.6, 'Open the middle door'],
    [74.4, 103.6, 'It only works in order'],
    [104.4, 139.6, 'The power of halving'],
    [140.4, 164, 'Jump to any day'],
    [164.4, 177.2, 'Fast, if it is sorted'],
  ],
  captions: [
    [4.8, 7.4, 'Find a word that starts with [r:s].'],
    [7.6, 11.4, 'Page by page from the front? [r:19 looks].'],
    [11.6, 15, 'You open the [p:middle]: m. So s is to the right!'],
    [15.2, 18.6, 'Half of the book is [o:gone] with every look.'],
    [18.8, 23.6, 'Found after [s:5 looks]. How does a computer do it?'],
    [24.4, 28.6, 'For a computer, values are behind [t:closed doors].'],
    [28.8, 32.2, 'Every look opens one door.'],
    [32.4, 36.8, 'They are [s:sorted]. Which one hides [o:41]?'],
    [37, 39.8, '[p:lo] and [r:hi] mark where it can still be.'],
    [40, 43, 'Open the door halfway: [o:mid].'],
    [43.2, 46.4, '26 is too small. The [p:left half] is out!'],
    [46.6, 49.6, 'Halfway again: 47.'],
    [49.8, 52.8, 'Too big. So [r:hi] jumps to the left.'],
    [53, 58.8, '34, too small. Only one door is left...'],
    [59, 64.8, '...and there it is: [s:41], behind door 7.'],
    [65, 69.2, '[s:4 looks] for 11 doors.'],
    [69.4, 73.6, 'If lo and hi cross, it is not in the list.'],
    [74.4, 78.8, 'What if the doors are [r:not in order]?'],
    [79, 83.6, 'Look for 41 again. The middle says 26.'],
    [83.8, 88.4, 'Too small, so go right. And right again...'],
    [88.6, 93.8, 'Nothing left: [r:-1], not found.'],
    [94, 98.4, 'But it was [r:behind door 0] all the time!'],
    [98.6, 103.6, 'So [s:sort once], then every search is quick.'],
    [104.4, 109.4, 'How good is halving? Start with [r:1000] items.'],
    [109.6, 115, 'Every look breaks off [o:half].'],
    [115.2, 121.4, '500, 250, 125... it melts away.'],
    [121.6, 124.8, '[s:10 looks], and nothing is left to check.'],
    [125, 129.2, 'A [p:million] items? Just 20 looks.'],
    [129.4, 132.8, 'Everyone on Earth? [p:33].'],
    [133, 139.6, 'We call it [s:O(log n)]: twice as much, one look more.'],
    [140.4, 144.4, 'Your [o:photos] are sorted, too: by date.'],
    [144.6, 148.2, '128 days, 128 photos. Jump to [o:day 90]!'],
    [148.4, 153.6, 'Half of them drop out. Then half again...'],
    [153.8, 159.2, '...until only [s:one] is left.'],
    [159.4, 164, 'No scrolling. No waiting.'],
    [164.4, 168, 'Sorted, and you can jump? [s:Halve it].'],
    [168.2, 172, 'If not, you must look [r:one by one].'],
    [172.2, 177.2, 'Next: halving [p:without] any list. Curious?'],
  ],
  shots: [
    [0, 0, 0, 4, 0, -20, 12, 38, 1.08],
    [6, 0, 0, 4.2, 0, -8, 15, 38, 1.08],
    [14, 0, 0.4, 4.3, 0, 8, 17, 37, 1.08],
    [23, 0, 0.4, 4.2, 0, 16, 14, 37, 1.08],
    [27.4, 1, 0, 4.4, 0.4, 16, 13, 39, 1.08],
    [42, 1, 0, 4.4, 0.4, 0, 12, 38, 1.08],
    [56, 1, 0.4, 4.4, 0.4, -12, 14, 38, 1.08],
    [73, 1, 0.4, 4.4, 0.4, 8, 12, 38, 1.08],
    [77, 2, 0, 3.7, 0.6, 16, 13, 36, 1.06],
    [90, 2, 0, 3.7, 0.6, -4, 14, 36, 1.06],
    [103, 2, 0, 3.5, 1, -14, 15, 37, 1.06],
    [107, 3, 0, 4.9, 0.4, -14, 10, 38, 1.14],
    [121, 3, 0, 4.8, 0.4, 4, 12, 38, 1.14],
    [139, 3, 0, 4.8, 0.6, 14, 11, 39, 1.14],
    [143, 4, 0, 5.1, 0, 16, 9, 39, 1.14],
    [156, 4, 0, 5, 0, -4, 12, 38, 1.14],
    [166, 4, 0, 4.7, 0.6, -12, 11, 39, 1.14],
    [178, 4, 0, 4.6, 0.6, 8, 13, 39, 1.14],
  ],
  build: (ctx) => playBeats(ctx, [dictionary, search, mixed, strips, photos]),
};
