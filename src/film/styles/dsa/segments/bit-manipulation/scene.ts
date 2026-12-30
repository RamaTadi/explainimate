import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { bounce, C, hold, keys, lerp, outBack, seg, smooth, stepAt } from '../../ease';
import { col, pop, type Kit, type V3 } from '../../kit';
import { flip } from '../../pieces';
import type { Program, SegmentScene, Step } from '../../segment';
import { board, climber } from '../dynamic-programming/props';
import { bin, bitTiles } from './tiles';

const P = 2.3, SX = (c: number) => (c - 3.5) * P;
const NAMES = ['', '', '', '', 'dark', 'gps', 'sound', 'wifi'];

/** Eight wall switches with a lamp above each. `state(c)` is 0..1, how far switch c is on. */
function panel(k: Kit, names = false) {
  const g = new THREE.Group();
  const back = k.box(8 * P + 0.5, 4.6, 0.7, C.deep, 0.35);
  back.position.set(0, 3.1, -0.5);
  g.add(back);
  const one = Array.from({ length: 8 }, (_, c) => {
    const o = new THREE.Group(), plate = k.box(1.85, 3.2, 0.5, C.cream, 0.25), knob = k.box(1.15, 1.15, 0.8, C.stone, 0.25), lamp = k.ball(0.5, '#ffd77a', 0.6), f = flip(k, ['0', '1'], 1.15, C.ink);
    plate.position.set(0, 2.6, 0.1); lamp.position.set(0, 4.8, 0.3);
    f.g.position.z = 0.45;
    knob.add(f.g);
    o.add(plate, knob, lamp);
    if (names && NAMES[c]) { const n = k.text(NAMES[c]!, 0.95, C.cream, 2.1); n.position.set(0, 0.35, 1.2); n.rotation.x = -0.5; n.material.color.set(C.ink); o.add(n); }
    o.position.x = SX(c);
    g.add(o);
    return { o, knob, lamp, f };
  });
  return {
    g,
    render(t: number, at: number, state: (c: number) => number, wob = 0.02) {
      const s0 = outBack(seg(t, at, at + 0.8));
      back.scale.setScalar(Math.max(0.001, s0)); back.visible = s0 > 0.01;
      one.forEach((e, c) => {
        const s = outBack(seg(t, at + 0.3 + c * 0.1, at + 0.9 + c * 0.1)), v = state(c);
        e.o.visible = s > 0.01; e.o.scale.setScalar(Math.max(0.001, s));
        e.o.position.y = Math.sin(t * 1.5 + c * 0.6) * wob;
        e.knob.position.set(0, lerp(1.75, 3.4, v), 0.55 + 0.25 * Math.sin(Math.PI * v));
        e.knob.material.color.copy(col(C.stone)).lerp(col(C.sage), v);
        e.f.show(v > 0.5 ? '1' : '0');
        e.lamp.material.color.copy(col(C.deep)).lerp(col('#ffd77a'), v);
        e.lamp.material.emissive.copy(col('#ffd77a'));
        e.lamp.material.emissiveIntensity = v * (0.75 + 0.12 * Math.sin(t * 3 + c));
      });
    },
  };
}

/* ---------- 1 · settings in one number ---------- */
function settings(k: Kit): Beat {
  const g = new THREE.Group(), p = panel(k, true);
  g.add(p.g);
  const num = board(k, 5.6, 2, C.teal, Array.from({ length: 16 }, (_, i) => `= ${i}`), 1.7);
  const places = Array.from({ length: 8 }, (_, c) => { const m = k.tag(String(2 ** (7 - c)), 1.2, C.plum); m.position.set(SX(c), 6.35, 0.4); g.add(m); return m; });
  g.add(num.g);
  const flips: Record<number, [number, number][]> = { 7: [[0, 0], [1.9, 1], [3, 0], [9.8, 1]], 5: [[0, 0], [2.4, 1], [3.4, 0], [10.8, 1]], 6: [[0, 0], [2.9, 1], [3.8, 0]], 4: [[0, 0], [20.6, 0.35], [21.2, 0], [22, 0.35], [22.6, 0], [23.4, 0.35], [24, 0]] };
  return {
    from: 0, to: 26, g,
    focus: (t) => track(t, [[8.2, [SX(7), 3, 1]], [9.8, [SX(7), 3.4, 1.2]], [10.8, [SX(5), 3.4, 1.2]], [13, [0, 9, 0.8]], [15, null], [17, [SX(3.5), 2.4, 1.2]], [18.6, null]]),
    update(t) {
      const st = (c: number) => (flips[c] ? keys(t, flips[c]!, 0.35) : 0);
      p.render(t, 0.3, st);
      const n = Math.round(st(7)) + 2 * Math.round(st(6)) + 4 * Math.round(st(5)) + 8 * Math.round(st(4));
      num.show(`= ${n}`);
      num.g.visible = t > 5.2;
      num.g.position.set(0, lerp(16, 9, bounce(seg(t, 5.2, 6))) + Math.sin(t * 1.8) * 0.05, -0.2);
      places.forEach((m, c) => { pop(m, t, 11.8 + (7 - c) * 0.1, 25.6); });
    },
  };
}

/* ---------- 2 · one cart slides along the places ---------- */
const SLIDE = Array.from({ length: 8 }, (_, i) => 31 + i * 1.35);
function cart(k: Kit): Beat {
  const g = new THREE.Group();
  const rail = k.box(8 * P + 1.4, 0.4, 0.5, C.deep, 0.15), rail2 = k.box(8 * P + 1.4, 0.4, 0.5, C.deep, 0.15);
  rail.position.set(0, 2.2, -0.8); rail2.position.set(0, 2.2, 0.8);
  g.add(rail, rail2);
  const posts = Array.from({ length: 8 }, (_, c) => { const b = k.block(2, 1.7, 2.6, C.cream, String(2 ** (7 - c)), 1.35); b.g.position.set(SX(c), 0.95, 0); g.add(b.g); return b; });
  const car = new THREE.Group(), body = k.block(1.95, 2, 1.8, C.rust, '1', 2, C.cream);
  body.g.position.y = 1.55; car.add(body.g);
  const wheels = [-0.6, 0.6].flatMap((x) => [-0.8, 0.8].map((z) => { const w = k.mesh(k.geo('wheel', () => new THREE.CylinderGeometry(0.42, 0.42, 0.3, 24).rotateX(Math.PI / 2)), C.deep); w.position.set(x, 0.42, z); car.add(w); return w; }));
  g.add(car);
  const say = board(k, 7.4, 2, C.plum, SLIDE.map((_, n) => `1 << ${n} = ${2 ** n}`), 1.6), mask = k.tag('a mask', 1.7, C.rust), dbl = k.tag('each step doubles', 1.4, C.ochre);
  mask.position.set(0, 7.2, 1); dbl.position.set(0, 5.7, 0.4);
  g.add(say.g, mask, dbl);
  return {
    from: 26, to: 50, g,
    focus: (t) => { const n = stepAt(t, SLIDE); return n >= 0 && t < 43 ? [SX(7 - n), 4.2, 1] : null; },
    update(t) {
      posts.forEach((b, c) => { pop(b.g, t, 26.2 + c * 0.1); b.g.position.y = 0.95 * b.g.scale.y; });
      const r = outBack(seg(t, 27, 27.8)); rail.scale.x = rail2.scale.x = Math.max(0.001, r); rail.visible = rail2.visible = r > 0;
      const n = Math.max(0, stepAt(t, SLIDE));
      const x = keys(t, [...SLIDE.map((a, i) => [a, SX(7 - i)] as const), [43.4, SX(4)]], 0.7);
      const now = t > 43.6 ? 3 : n;
      posts.forEach((b, c) => b.mat.color.copy(col(C.cream)).lerp(col(C.ochre), Math.max(0, 1 - Math.abs(SX(c) - x) / 1.8) * 0.9 * (t > 28.4 ? 1 : 0)));
      pop(car, t, 28.4);
      car.position.set(x, 2.45 + Math.abs(Math.sin(t * 5)) * 0.04, 0);
      wheels.forEach((w) => { w.rotation.z = -x / 0.42; });
      say.show(`1 << ${now} = ${2 ** now}`);
      say.g.visible = t > 30.4;
      say.g.position.set(0, lerp(16, 9.2, bounce(seg(t, 30.4, 31.2))) + Math.sin(t * 1.7) * 0.05, -0.6);
      pop(dbl, t, 36.6, 42.8); pop(mask, t, 45, 49.6);
      mask.position.x = x;
    },
  };
}

/* ---------- 3 · set, check, clear, flip through the mask ---------- */
const OPS = [{ s: 'set', at: 62, c: C.sage }, { s: 'check', at: 70, c: C.ochre }, { s: 'clear', at: 77, c: C.rust }, { s: 'flip', at: 87, c: C.plum }];
function masked(k: Kit): Beat {
  const g = new THREE.Group(), p = panel(k);
  g.add(p.g);
  const covers = Array.from({ length: 8 }, (_, c) => { const b = k.box(2.1, 3.3, 0.5, C.plum, 0.2), f = flip(k, ['0', '1'], 1.9, C.cream); f.g.position.z = 0.32; b.add(f.g); g.add(b); return { b, f, c }; });
  const hole = flip(k, ['1', '0'], 1.4, C.cream), hb = k.box(2, 1.45, 0.6, C.rust, 0.2);
  hole.g.position.z = 0.4; hb.add(hole.g); g.add(hb);
  const name = k.tag('mask', 1.4, C.plum);
  const num = board(k, 6.6, 2, C.teal, ['phone 5', 'phone 13'], 1.6);
  const tags = OPS.map((o) => { const m = k.tag(o.s, 1.8, o.c); g.add(m); return m; });
  const yes = k.tag('8, so it is on!', 1.5, C.sage);
  yes.position.set(5.2, 7, 1.4);
  g.add(name, num.g, yes);
  const state = (t: number) => keys(t, [[0, 0], [64.4, 1], [80.6, 0], [88.6, 1], [94.4, 0], [95.4, 1]], 0.4);
  return {
    from: 50, to: 98, g,
    focus: (t) => track(t, [[56, [SX(5), 3, 1]], [57.6, [SX(4), 1, 2.2]], [59.6, null], [64.4, [SX(4), 3, 1.2]], [66.6, [-4.4, 9, 0.8]], [68.4, null], [72, [SX(4), 3.2, 1.2]], [74, null], [80.4, [SX(4), 2, 1.2]], [83, [-4.4, 9, 0.8]], [85, null], [88.6, [SX(4), 3, 1.2]], [91, [-4.4, 9, 0.8]], [92.8, null]]),
    update(t) {
      const s4 = state(t);
      p.render(t, 50, (c) => (c === 7 || c === 5 ? seg(t, 52, 52.5) : c === 4 ? s4 : 0), 0);
      const inn = (c: number) => smooth(seg(t, 57.6 + c * 0.08, 58.4 + c * 0.08)), inv = t > 78.8 && t < 85.6;
      covers.forEach(({ b, f, c }) => {
        b.visible = c !== 4 && inn(c) > 0;
        const push = 0.12 * Math.sin(t * 2 + c * 0.5) * 0.3;
        b.position.set(SX(c), lerp(-3, 2.6, inn(c)), 1.7 + push);
        b.scale.setScalar(1);
        const turn = Math.sin(Math.PI * seg(t, 78.5 + c * 0.04, 79.1 + c * 0.04)) + Math.sin(Math.PI * seg(t, 85.3 + c * 0.04, 85.9 + c * 0.04));
        b.rotation.y = turn * 0.9;
        b.material.color.copy(col(C.plum)).lerp(col(C.teal), hold(t, 78.7, 85.7, 0.3) * 0.7);
        f.show(inv ? '1' : '0');
      });
      hb.visible = inn(4) > 0; hb.position.set(SX(4), lerp(-3, 0.95, inn(4)), 2.8); hole.show(inv ? '0' : '1');
      pop(name, t, 58.8, 61.6); name.position.set(SX(1), 5.6, 2);
      num.show(s4 > 0.5 ? 'phone 13' : 'phone 5');
      num.mat.color.copy(col(C.teal)).lerp(col(C.sage), Math.max(hold(t, 66.4, 68.4), hold(t, 83, 85), hold(t, 91, 93)) * 0.8);
      num.g.visible = t > 53.4;
      num.g.position.set(-4.6, lerp(16, 9, bounce(seg(t, 53.4, 54.2))) + Math.sin(t * 1.7) * 0.05, -0.3);
      tags.forEach((m, i) => { pop(m, t, OPS[i]!.at, i < 3 ? OPS[i + 1]!.at - 0.3 : 97.6); m.position.set(4.6, 9.2, 0.4); });
      pop(yes, t, 72.4, 76.6);
    },
  };
}

/* ---------- 4 · powers of two ---------- */
const CASES = [{ n: 8, at: 107.4 }, { n: 12, at: 115.6 }];
function powers(k: Kit): Beat {
  const g = new THREE.Group(), rows = [0, 1, 2].map((i) => { const r = bitTiles(k, 8, { pitch: 1.75, h: 1.7 }); r.g.position.set(1.7, 8 - i * 2.35 - (i === 2 ? 0.5 : 0), 0); g.add(r.g); return r; });
  const shelf = k.box(14.4, 0.5, 1.8, C.deep, 0.18); shelf.position.set(1.7, 4.55, -0.2); g.add(shelf);
  const names = [flip(k, ['8', '12'], 1.9, C.ink), flip(k, ['7', '11'], 1.9, C.ink), flip(k, ['&'], 1.9, C.ink)];
  const nb = names.map((f, i) => { const b = k.box(2.4, 1.7, 1.2, i === 2 ? C.plum : C.sage, 0.22); f.g.position.z = 0.67; b.add(f.g); b.position.set(-7.3, 8 - i * 2.35 - (i === 2 ? 0.5 : 0), 0); g.add(b); return b; });
  names[2]!.show('&');
  const yes = k.tag('nothing left: yes!', 1.5, C.sage), no = k.tag('something left: no', 1.5, C.rust);
  yes.position.set(1.7, 0.7, 1.4); no.position.set(1.7, 0.7, 1.4);
  g.add(yes, no);
  const sizes = [64, 128, 256, 512].map((v, i) => { const h = 1.6 + i * 1.3, b = k.block(3.4, h, 1.6, [C.sage, C.teal, C.ochre, C.rust][i]!, String(v), 1.5, i === 0 || i === 2 ? C.ink : C.cream); g.add(b.g); return { ...b, h }; });
  return {
    from: 98, to: 132, g,
    focus: (t) => track(t, [[107.4, [1.7 + rows[0]!.X(4), 8, 1]], [109.6, [1.7, 3, 1]], [111.6, null], [115.6, [1.7 + rows[0]!.X(4), 8, 1]], [118, [1.7 + rows[0]!.X(4), 3, 1]], [120.4, null], [124.2, [1.6, 5, 1.2]], [126, null]]),
    update(t) {
      const ci = t < 114.6 ? 0 : 1, n = CASES[ci]!.n, a = CASES[ci]!.at, off = smooth(seg(t, 122.2, 123.2)) * 16;
      rows.forEach((r, i) => {
        r.g.position.y = 8 - i * 2.35 - (i === 2 ? 0.5 : 0) - off;
        r.g.visible = off < 15.9;
        const v = bin([n, n - 1, n & (n - 1)][i]!), at0 = [99.4, 102.6, 109.4][i]!;
        r.render(t, at0, (c) => {
          const shown = i < 2 || t > a + 2 + c * 0.16 && t < 114.6 || (ci === 1 && t > a + 2.4 + c * 0.16);
          const scan = hold(t, a + 1.9 + c * 0.16, a + 2.7 + c * 0.16, 0.25);
          const first = bin(n).indexOf('1'), diff = i === 1 && c >= bin(n).lastIndexOf('1') ? hold(t, ci ? 116.6 : 103.6, ci ? 118 : 106.8, 0.4) : 0;
          return { bit: shown ? v[c]! : '0', on: i === 2 ? C.rust : i === 1 ? C.teal : C.ochre, lift: scan * 0.18 + Math.sin(t * 1.5 + c * 0.5 + i) * 0.02 + (i === 0 && c === first ? 0.1 * hold(t, 100.6, 102.4) : 0), tint: [C.sage, diff * 0.7], show: i === 2 && !shown ? 0.001 : 1 };
        });
      });
      names[0]!.show(String(n)); names[1]!.show(String(n - 1));
      nb.forEach((b, i) => { pop(b, t, [99.2, 102.4, 109.2][i]!, 122.8); b.rotation.y = Math.PI * 2 * smooth(seg(t, 114.3, 115)); });
      shelf.visible = t > 108.8 && off < 15.9; shelf.position.y = 4.55 - off; shelf.scale.x = Math.max(0.001, smooth(seg(t, 108.8, 109.5)));
      pop(yes, t, 111.2, 114.4); pop(no, t, 119.8, 122.2);
      sizes.forEach((b, i) => { const s = 124.2 + i * 0.5, q = outBack(seg(t, s, s + 0.7)); b.g.visible = q > 0; b.g.position.set((i - 1.5) * 4.1, -b.h + q * (b.h * 1.5) , 0.6); b.g.rotation.y = Math.sin(t * 1.2 + i) * 0.08; });
    },
  };
}

/* ---------- 5 · the lonely sock ---------- */
const SOCKS = [4, 7, 4, 9, 7], RUN = SOCKS.map((_, i) => SOCKS.slice(0, i + 1).reduce((a, b) => a ^ b, 0)), PUT = SOCKS.map((_, i) => 142 + i * 2.5);
function socks(k: Kit): Beat {
  const g = new THREE.Group(), tone: Record<number, string> = { 4: C.teal, 7: C.plum, 9: C.ochre };
  const line = k.box(17, 0.16, 0.16, C.deep, 0.05); line.position.set(0, 9.6, -1); g.add(line);
  for (const x of [-8.5, 8.5]) { const p = k.box(0.45, 9.8, 0.45, C.deep, 0.15); p.position.set(x, 4.9, -1); g.add(p); }
  const X = (i: number) => (i - 2) * 3.4;
  const all = SOCKS.map((v, i) => {
    const o = new THREE.Group(), leg = k.box(1.5, 2.6, 0.9, tone[v]!, 0.35), foot = k.box(2.3, 1.15, 0.95, tone[v]!, 0.45), cuff = k.box(1.65, 0.55, 1, C.cream, 0.2), n = k.text(String(v), 1.6, v === 9 ? C.ink : C.cream);
    leg.position.y = -1.5; foot.position.set(0.45, -2.7, 0.02); cuff.position.y = -0.35; n.position.set(0, -1.5, 0.52);
    o.add(foot, leg, cuff, n); g.add(o);
    return { o, i, v };
  });
  const row = bitTiles(k, 4, { pitch: 2.4, h: 2 }); row.g.position.set(-1.6, 2.4, 1.6); g.add(row.g);
  const shelf = k.box(10.2, 1.1, 2.4, C.deep, 0.25); shelf.position.set(-1.6, 0.6, 1.6); g.add(shelf);
  const pl = [8, 4, 2, 1].map((v, c) => { const m = k.text(String(v), 1.1, C.cream); m.position.set(-1.6 + row.X(c), 0.6, 2.85); g.add(m); return m; });
  const num = board(k, 4.6, 2.2, C.rust, ['odd 0', ...RUN.map((v) => `odd ${v}`)], 1.5); num.g.position.set(6.6, 2.4, 1.6); g.add(num.g);
  const win = k.tag('9 is alone', 1.6, C.ochre); win.position.set(X(3), 5.6, 1.2); g.add(win);
  return {
    from: 132, to: 164, g,
    focus: (t) => { const i = stepAt(t, PUT); return i >= 0 && t < 154.4 ? [6.6, 2.6, 2.2] : track(t, [[137.6, [X(0), 7.6, 0]], [139.4, [6.6, 2.6, 2.2]], [141, null], [154.6, [X(3), 7.6, 0]], [156.4, null]]); },
    update(t) {
      const i = stepAt(t, PUT), val = i < 0 ? 0 : t > PUT[i]! + 0.9 ? RUN[i]! : i ? RUN[i - 1]! : 0, end = seg(t, 154.6, 155.4);
      const cancel = (v: number) => (v === 4 ? smooth(seg(t, PUT[2]! + 1, PUT[2]! + 1.6)) : v === 7 ? smooth(seg(t, PUT[4]! + 1, PUT[4]! + 1.6)) : 0);
      all.forEach((s) => {
        const a = 132.4 + s.i * 0.3, q = outBack(seg(t, a, a + 0.7)), hot = hold(t, PUT[s.i]!, PUT[s.i]! + 1.6, 0.35), out = cancel(s.v);
        s.o.visible = q > 0.01;
        s.o.scale.setScalar(Math.max(0.001, q * (1 - out * 0.45)));
        s.o.position.set(X(s.i), 9.6 - hot * 0.7, -1 + hot * 1.6 - out * 1.2);
        s.o.rotation.z = Math.sin(t * 1.6 + s.i) * 0.06; s.o.rotation.y = s.v === 9 ? end * Math.sin(t * 2) * 0.35 : 0;
        s.o.children.slice(0, 2).forEach((m) => { const mt = (m as THREE.Mesh).material as THREE.MeshStandardMaterial; mt.color.copy(col(tone[s.v]!)).lerp(col(C.stone), out * 0.85); });
      });
      const b = bin(val, 4), cur = i >= 0 && t < 154.4 ? bin(SOCKS[i]!, 4) : '0000', u = i >= 0 ? t - PUT[i]! : 0;
      row.render(t, 139, (c) => { const hit = cur[c] === '1' ? hold(u, 0.35, 1.7, 0.3) : 0; return { bit: b[c]!, lift: hit * 0.45 + Math.sin(t * 1.6 + c) * 0.02, tint: [C.rust, hit * 0.45], on: C.ochre }; });
      shelf.position.y = lerp(-1.2, 0.6, smooth(seg(t, 138, 139)));
      pl.forEach((m) => { m.visible = t > 139; });
      num.show(`odd ${val}`); pop(num.g, t, 139.4);
      num.mat.color.copy(col(C.rust)).lerp(col(C.sage), end);
      pop(win, t, 155, 163.6);
    },
  };
}

/* ---------- 6 · permissions ---------- */
const WHO = [{ s: 'you', v: 7, at: 172 }, { s: 'friend', v: 5, at: 173.8 }, { s: 'guest', v: 4, at: 175.6 }];
function permissions(k: Kit): Beat {
  const g = new THREE.Group();
  const heads = ['read', 'write', 'run'].map((s, c) => { const m = k.tag(s, 1.25, [C.teal, C.rust, C.plum][c]); m.position.set(0.5 + (c - 1) * 3, 9.9, 0); g.add(m); return m; });
  const rows = WHO.map((o, i) => {
    const y = 7.6 - i * 2.9, man = climber(k, [C.teal, C.ochre, C.plum][i]), ledge = k.box(17.6, 0.45, 2.6, i % 2 ? '#e8c79a' : C.cream, 0.18), n = k.tag(o.s, 1.2);
    ledge.position.set(0, y - 1.25, 0); man.position.set(-7.9, y - 1, 0.2); n.position.set(-5.6, y - 0.2, 0.9);
    const bits = bitTiles(k, 3, { pitch: 3, h: 1.8 }); bits.g.position.set(0.5, y, 0); g.add(bits.g);
    const num = k.block(2.4, 2, 1.4, C.sage, String(o.v), 1.9); num.g.position.set(7.2, y, 0);
    g.add(ledge, man, n, num.g);
    return { ...o, y, man, ledge, n, bits, num };
  });
  const no = k.tag('no writing!', 1.5, C.rust); no.position.set(0.5, rows[2]!.y - 1.5, 2); g.add(no);
  return {
    from: 164, to: 194, g,
    focus: (t) => track(t, [[170.4, [-3.4, 9.6, 0.4]], ...rows.map((r): [number, V3] => [r.at, [-3.4, r.y, 0.9]]), [177.4, [6.9, 7.6, 0.8]], [179, null], [183, [-0.4, rows[2]!.y, 0.9]], [185, null]]),
    update(t) {
      heads.forEach((m, i) => pop(m, t, 165.2 + i * 0.25, 193.4));
      rows.forEach((r, i) => {
        const a = 164.3 + i * 0.4, deny = i === 2 ? hold(t, 183, 188.4, 0.3) : 0, b = bin(r.v, 3), lit = t > r.at + 0.2;
        const q = smooth(seg(t, a, a + 0.8));
        r.ledge.visible = q > 0; r.ledge.position.z = lerp(16, 0, q);
        pop(r.man, t, a + 0.6); pop(r.n, t, a + 0.8, 193.4);
        r.man.position.y = r.y - 1 + Math.abs(Math.sin(t * 2.2 + i)) * (lit ? 0.16 : 0.05);
        r.man.rotation.y = 0.3 + Math.sin(t + i) * 0.2;
        r.bits.render(t, a + 0.7, (c) => ({ bit: lit ? b[c]! : '0', on: [C.teal, C.rust, C.plum][c], lift: Math.sin(t * 1.5 + c + i) * 0.02 + (lit && b[c] === '1' ? 0.25 * Math.sin(Math.PI * seg(t, r.at + 0.2 + c * 0.1, r.at + 0.8 + c * 0.1)) : 0) + (c === 1 ? deny * 0.15 * Math.abs(Math.sin(t * 5)) : 0), tint: [c === 1 && deny ? C.rust : C.stone, c === 1 && deny ? deny * 0.8 : lit && b[c] === '0' ? 0.6 : 0] }));
        pop(r.num.g, t, 177.4 + i * 0.35);
        r.num.g.rotation.y = Math.sin(t * 1.4 + i) * 0.12;
      });
      pop(no, t, 183.4, 188.4);
    },
  };
}

const ph = (n: number): [string, string] => ['phone', bin(n, 4)];
const program: Program[] = [
  {
    from: 0, to: 26, file: 'settings.py',
    code: ['# each setting has its own place', 'WIFI, SOUND, GPS, DARK = 1, 2, 4, 8', '', 'phone = 0', 'phone += WIFI', 'phone += GPS', 'print(phone)', '', '# the same number, as 8 bits', 'print(f"{phone:08b}")'],
    typing: [{ from: 4.9, to: 8, a: 1, b: 7 }, { from: 15.4, to: 16.8, a: 9, b: 10 }],
    steps: [
      { at: 8.2, line: 4, watch: [['phone', '0']] }, { at: 9.8, line: 5, watch: [['phone', '1']] }, { at: 10.8, line: 6, watch: [['phone', '5']] },
      { at: 13, line: 7, out: '5', watch: [['phone', '5']] }, { at: 17, line: 10, out: '00000101', watch: [['phone', '5'], ['bits', '00000101']] },
    ],
  },
  {
    from: 26, to: 50, file: 'mask.py',
    code: ['# slide a single 1 to the left', 'for n in range(8):', '    print(n, 1 << n)', '', 'mask = 1 << 3', 'print(f"{mask:08b}")'],
    typing: [{ from: 27.6, to: 30.6, a: 1, b: 6 }],
    steps: [
      ...SLIDE.map((a, n): Step => ({ at: a, line: 3, out: `${n} ${2 ** n}`, watch: [['n', String(n)], ['1 << n', String(2 ** n)]] })),
      { at: 43.4, line: 5, watch: [['mask', '8']] }, { at: 45.4, line: 6, out: '00001000', watch: [['mask', '00001000']] },
    ],
  },
  {
    from: 50, to: 98, file: 'one_switch.py',
    code: ['phone = 0b0101', 'mask = 1 << 3', '', '# set: switch it on', 'phone |= mask', 'print(phone)', '# check: is it on?', 'print(phone & mask)', '# clear: switch it off', 'phone &= ~mask', 'print(phone)', '# flip: on to off, off to on', 'phone ^= mask', 'print(phone)'],
    typing: [{ from: 53, to: 55.8, a: 1, b: 2 }, { from: 62, to: 64, a: 4, b: 6 }, { from: 69.8, to: 71.4, a: 7, b: 8 }, { from: 77, to: 79.6, a: 9, b: 11 }, { from: 86.6, to: 88.3, a: 12, b: 14 }],
    steps: [
      { at: 56, line: 1, watch: [ph(5)] }, { at: 57.6, line: 2, watch: [ph(5), ['mask', '1000']] },
      { at: 64.4, line: 5, watch: [ph(13), ['mask', '1000']] }, { at: 66.6, line: 6, out: '13', watch: [ph(13), ['mask', '1000']] },
      { at: 72, line: 8, out: '8', watch: [ph(13), ['mask', '1000'], ['both', '1000']] },
      { at: 80.4, line: 10, watch: [ph(5), ['mask', '1000']] }, { at: 83, line: 11, out: '5', watch: [ph(5), ['mask', '1000']] },
      { at: 88.6, line: 13, watch: [ph(13), ['mask', '1000']] }, { at: 91, line: 14, out: '13', watch: [ph(13), ['mask', '1000']] },
    ],
  },
  {
    from: 98, to: 132, file: 'power.py',
    code: ['# for whole numbers above 0', 'def is_power(n):', '    return n & (n - 1) == 0', '', 'print(8 & 7)', 'print(is_power(8))', 'print(12 & 11)', 'print(is_power(12))', '', 'for gb in 64, 128, 256, 512:', '    print(gb, is_power(gb))'],
    typing: [{ from: 103.6, to: 107, a: 1, b: 6 }, { from: 113.8, to: 115.2, a: 7, b: 8 }, { from: 122.2, to: 124, a: 10, b: 11 }],
    steps: [
      { at: 107.4, line: 5, watch: [['n', '1000'], ['n - 1', '0111']] },
      { at: 109.6, line: 5, out: '0', watch: [['n', '1000'], ['n - 1', '0111'], ['&', '0000']] },
      { at: 111.4, line: 6, out: 'True', watch: [['n', '8'], ['power?', 'True']] },
      { at: 115.6, line: 7, watch: [['n', '1100'], ['n - 1', '1011']] },
      { at: 118, line: 7, out: '8', watch: [['n', '1100'], ['n - 1', '1011'], ['&', '1000']] },
      { at: 120, line: 8, out: 'False', watch: [['n', '12'], ['power?', 'False']] },
      ...[64, 128, 256, 512].map((v, i): Step => ({ at: 124.2 + i * 0.8, line: 11, out: `${v} True`, watch: [['gb', String(v)], ['power?', 'True']] })),
    ],
  },
  {
    from: 132, to: 164, file: 'socks.py',
    code: ['socks = [4, 7, 4, 9, 7]', 'odd = 0', '', 'for s in socks:', '    odd ^= s', '', 'print(odd, "is alone")'],
    typing: [{ from: 134.6, to: 137.4, a: 1, b: 7 }],
    steps: [
      { at: 137.6, line: 1, watch: [['socks', '5']] }, { at: 139.4, line: 2, watch: [['odd', '0'], ['bits', '0000']] },
      ...PUT.map((a, i): Step => ({ at: a, line: 5, watch: [['s', bin(SOCKS[i]!, 4)], ['odd', bin(RUN[i]!, 4)], ['number', String(RUN[i])]] })),
      { at: 154.6, line: 7, out: '9 is alone', watch: [['odd', '9']] },
    ],
  },
  {
    from: 164, to: 194, file: 'files.py',
    code: ['READ, WRITE, RUN = 4, 2, 1', '', 'you = READ | WRITE | RUN', 'friend = READ | RUN', 'guest = READ', 'print(you, friend, guest)', '', '# may a guest write?', 'print(bool(guest & WRITE))'],
    typing: [{ from: 166.8, to: 170.2, a: 1, b: 6 }, { from: 181, to: 182.8, a: 8, b: 9 }],
    steps: [
      { at: 170.4, line: 1, watch: [['READ', '4'], ['WRITE', '2'], ['RUN', '1']] },
      { at: 172, line: 3, watch: [['you', '111']] }, { at: 173.8, line: 4, watch: [['you', '111'], ['friend', '101']] }, { at: 175.6, line: 5, watch: [['you', '111'], ['friend', '101'], ['guest', '100']] },
      { at: 177.4, line: 6, out: '7 5 4', watch: [['you', '7'], ['friend', '5'], ['guest', '4']] },
      { at: 183, line: 9, out: 'False', watch: [['guest', '100'], ['WRITE', '010'], ['both', '000']] },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 25.6, 'Eight switches in one'],
    [26.4, 49.6, 'Point at one place'],
    [50.4, 97.6, 'Set, check, clear, flip'],
    [98.4, 131.6, 'Is it a power of two?'],
    [132.4, 163.6, 'Find the lonely sock'],
    [164.4, 193.4, 'Who may do what?'],
  ],
  captions: [
    [4.8, 9.4, 'Wifi, sound, location: each one is on or off.'],
    [9.6, 12.8, 'Every switch has a [p:place value].'],
    [13, 16.8, 'Wifi 1 plus gps 4: the number [t:5].'],
    [17, 20.2, 'In bits: [o:00000101]. Two switches are on.'],
    [20.4, 25.6, 'But how do you change just [r:one] of them?'],
    [26.4, 30.6, 'First, make a number with a [r:single 1].'],
    [30.8, 36.2, 'The sign << slides it to the left.'],
    [36.4, 42.8, 'Every step [o:doubles] it: 1, 2, 4, 8, 16...'],
    [43, 46.2, 'Place 3 is dark mode. So: 1 << 3.'],
    [46.4, 49.6, 'A number that picks out bits is a [r:mask].'],
    [50.4, 55.8, 'Wifi and gps are on. The number is 5.'],
    [56, 61.6, 'The mask [p:covers] every switch but one.'],
    [61.8, 66.2, '[s:Set]: the sign | switches that place on.'],
    [66.4, 69.6, '5 became 13. The others never moved.'],
    [69.8, 74.6, '[o:Check]: the sign & asks, are both on?'],
    [74.8, 77.2, 'An answer above 0 means yes.'],
    [77.4, 80.2, '[r:Clear]: first turn the mask around with ~.'],
    [80.4, 86.2, 'Now & keeps everything, except our switch.'],
    [86.4, 91.4, '[p:Flip]: the sign ^ changes it, on or off.'],
    [91.6, 97.6, 'Four tiny moves. Your phone does them all day.'],
    [98.4, 102.4, '8 is a power of two: just [o:one 1] in its bits.'],
    [102.6, 107.2, 'Take away 1, and the bits turn [t:around].'],
    [107.4, 110.8, 'Do they share a 1 anywhere? Use &.'],
    [111, 115.2, '[s:Nothing left], so 8 is a power of two.'],
    [115.4, 119.4, 'Try 12. It has two 1s, and one [r:survives].'],
    [119.6, 123.8, 'So 12 is not. One step, no loop needed.'],
    [124, 131.6, 'Memory comes in sizes like these. Now you see why.'],
    [132.4, 136.8, 'Each sock has a twin, [o:except one]. Which?'],
    [137, 141.8, 'Start at 0, then [r:flip] in every number.'],
    [142, 146.6, 'A 1 flips its place, a 0 leaves it alone.'],
    [146.8, 149.6, 'The second 4 [t:undoes] the first one.'],
    [149.8, 154.4, '9 flips two places. Then the last 7 comes.'],
    [154.6, 158.8, 'Twins [p:cancel out]. Only [o:9] is left.'],
    [159, 163.6, 'Groups of disks rebuild lost data this way.'],
    [164.4, 170.2, 'Files have switches too: [t:read], [r:write], [p:run].'],
    [170.4, 177.2, 'You get all three. A guest may only read.'],
    [177.4, 182.6, '[s:7, 5, 4]: that is all the computer stores.'],
    [182.8, 188.2, 'May a guest write? One &, and the answer is [r:no].'],
    [188.4, 193.4, 'Next: a closer look at those signs.'],
  ],
  shots: [
    [0, 0, -1, 4.8, 0, 18, 12, 40, 1.15],
    [5, 0, 0, 4.8, 0, 8, 13, 39, 1.15],
    [16, 0, 0, 4.8, 0, -8, 14, 39, 1.15],
    [25, 0, 0, 4.8, 0, -16, 12, 39, 1.15],
    [28, 1, 0, 4.7, 0, 18, 16, 39, 1.12],
    [40, 1, 0, 4.7, 0, -6, 15, 39, 1.12],
    [49, 1, 0, 4.7, 0, -14, 16, 39, 1.12],
    [52, 2, 0, 4.7, 0, 14, 12, 39, 1.12],
    [62, 2, 0, 4.7, 0, -4, 14, 39, 1.12],
    [76, 2, 0, 4.7, 0, 10, 13, 39, 1.12],
    [88, 2, 0, 4.7, 0, -8, 13, 39, 1.12],
    [97, 2, 0, 4.7, 0, 6, 12, 39, 1.12],
    [100, 3, 0, 4.8, 0, 14, 11, 38, 1.15],
    [112, 3, 0, 4.8, 0, -6, 12, 38, 1.15],
    [122, 3, 0, 4.6, 0, 8, 12, 38, 1.15],
    [131, 3, 0, 4, 0, -10, 14, 37, 1.15],
    [134, 4, 0, 4.8, 0, 14, 11, 39, 1.12],
    [146, 4, 0, 4.8, 0, -5, 13, 39, 1.12],
    [156, 4, 0, 4.8, 0, 8, 12, 39, 1.12],
    [163, 4, 0, 4.8, 0, -6, 12, 39, 1.12],
    [166, 5, 0, 5, 0, 12, 11, 39, 1.15],
    [180, 5, 0, 5, 0, -7, 12, 39, 1.15],
    [194, 5, 0, 5, 0, 8, 11, 39, 1.15],
  ],
  build: (ctx) => playBeats(ctx, [settings, cart, masked, powers, socks, permissions]),
};
