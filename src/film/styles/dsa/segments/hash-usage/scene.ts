import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { bounce, C, clamp, hold, keys, lerp, outBack, rnd, seg, smooth, stepAt } from '../../ease';
import { arc, col, hop, pop, type Kit, type V3 } from '../../kit';
import { flip, grid, pointer } from '../../pieces';
import type { Program, SegmentScene, Step, Watch } from '../../segment';

/* ---------- 1 · the wall of pigeonholes ---------- */
const ROWS = 5, COLS = 9;
const HOLE: Record<string, [number, number]> = { panda: [1, 1], robot: [3, 6], mango: [0, 5], tiger: [2, 3] };
function login(k: Kit): Beat {
  const g = new THREE.Group();
  const frame = k.box(17.4, 9.9, 1, C.deep, 0.4), wall = grid(k, ROWS, COLS, { pitch: 1.84, standing: true, depth: 0.9 });
  frame.position.set(0, 4.8, -0.7);
  g.add(frame, wall.g);
  const at = (n: string) => wall.at(...HOLE[n]!);
  const names = [{ n: 'panda', c: C.teal, at: 9.4 }, { n: 'mango', c: C.ochre, at: 11 }, { n: 'robot', c: C.rust, at: 10.2 }].map((x) => { const b = k.block(1.72, 1.5, 0.6, x.c, x.n, 0.85, x.c === C.ochre ? C.ink : C.cream); g.add(b.g); return { ...x, ...b }; });
  const ask = [{ n: 'robot', go: 16.6, end: 21.6 }, { n: 'tiger', go: 22.6, end: 26.6 }].map((x) => { const t = k.tag(x.n, 1.5, C.plum); g.add(t); return { ...x, t }; });
  const one = k.tag('one by one?', 1.45, C.rust), secret = k.tag('k3b7', 1.45, C.sage), none = k.tag('empty: nobody', 1.4, C.rust);
  one.position.set(0, 10.6, 1); secret.position.set(at('robot')[0], at('robot')[1] + 2, 2); none.position.set(at('tiger')[0] + 0.6, at('tiger')[1] - 1.9, 2);
  const start: V3 = [-6.5, 0.6, 7];
  g.add(one, secret, none);
  return {
    from: 0, to: 28, g,
    focus: (t) => track(t, [[9.4, at('panda')], [13, null], [16.6, at('robot')], [18.2, null], [19.2, at('robot')], [21, null], [22.6, at('tiger')], [24.6, null]]),
    update(t) {
      frame.position.y = lerp(-6, 4.8, smooth(seg(t, -1.2, 0.2)));
      const scan = (t - 1.6) * 7;
      wall.render((r, c) => {
        const i = r * COLS + c, a = 0.1 + (c + ROWS - r) * 0.07, tail = t > 1.6 && t < 8.6 ? clamp(1 - Math.abs(scan - i) / 2) : 0;
        const hit = ask.find((x) => HOLE[x.n]![0] === r && HOLE[x.n]![1] === c), glow = hit ? hold(t, hit.go + 0.7, hit.end + 0.4, 0.3) : 0;
        return { show: outBack(seg(t, a, a + 0.6)), base: rnd(i) > 0.5 ? C.cream : '#f3d9ae', tint: glow ? [hit!.n === 'robot' ? C.sage : C.rust, glow * 0.85] : [C.rust, tail * 0.8], lift: Math.sin(t * 1.5 + c * 0.5 + r) * 0.03 + tail * 0.4 };
      });
      names.forEach((x, i) => {
        const p = smooth(seg(t, x.at, x.at + 0.9)), q = at(x.n), out = x.n === 'robot' ? hold(t, 17.2, 21.6, 0.4) : 0;
        x.g.visible = t > x.at;
        hop(x.g, [-7 + i * 3, -1, 9], [q[0], q[1], 0.9], p, 1.6);
        x.g.position.z += out * 1.2;
        x.g.scale.setScalar(1 + out * 0.2);
      });
      ask.forEach((x) => {
        const q = at(x.n), p = smooth(seg(t, x.go, x.go + 0.8));
        pop(x.t, t, x.go - 1.4, x.go + 1.1);
        hop(x.t, start, [q[0], q[1], 1.6], p, 1.5);
        x.t.position.y += Math.sin(t * 3) * 0.08 * (1 - p);
      });
      pop(one, t, 2, 8.4); pop(secret, t, 19.4, 22); pop(none, t, 23.4, 26.8);
    },
  };
}

/* ---------- 2 · counting words ---------- */
const WORDS = ['go', 'cat', 'go', 'dog', 'go', 'cat'], HEARD = WORDS.map((_, i) => 37 + i * 2.6);
const TALLY = WORDS.map((_, i) => { const m: Record<string, number> = {}; WORDS.slice(0, i + 1).forEach((w) => { m[w] = (m[w] ?? 0) + 1; }); return m; });
function counting(k: Kit): Beat {
  const g = new THREE.Group();
  const KIND = ['go', 'cat', 'dog'], HUE = [C.teal, C.ochre, C.rust], X = (w: string) => (KIND.indexOf(w) - 1) * 5;
  const bubble = k.box(17, 1.9, 0.8, C.paper, 0.5), tail = k.box(1.1, 1.1, 0.7, C.paper, 0.2);
  tail.rotation.z = Math.PI / 4;
  const said = WORDS.map((w, i) => { const m = k.text(w, 1.7, C.ink); m.position.set((i - 2.5) * 2.6, 0, 0.5); bubble.add(m); return m; });
  const pads = KIND.map((w, i) => { const p = k.block(3.6, 1.2, 3, C.deep, w, 1.3, C.cream); g.add(p.g); return { ...p, w, i }; });
  const cubes = WORDS.map((w) => { const b = k.block(2.7, 1.6, 2.2, HUE[KIND.indexOf(w)]!, w, 1.35, w === 'cat' ? C.ink : C.cream); g.add(b.g); return b; });
  const nums = KIND.map((w, i) => { const s = k.block(1.7, 1.7, 0.6, C.plum), f = flip(k, ['1', '2', '3'], 1.5, C.cream); f.g.position.z = 0.36; s.g.add(f.g); g.add(s.g); return { ...s, f, w, i }; });
  const crown = k.tag('top word!', 1.4, C.sage);
  g.add(bubble, tail, crown);
  const nth = WORDS.map((w, i) => TALLY[i]![w]! - 1);
  return {
    from: 28, to: 68, g,
    focus: (t) => { const i = stepAt(t, HEARD); return i >= 0 && t < 52.6 ? [X(WORDS[i]!), 1.9 + nth[i]! * 1.62, 2.6] : track(t, [[33.6, [-6.5, 9, 0]], [35, null], [53.4, [X('go'), 5, 2.6]], [55.4, null]]); },
    update(t) {
      const i = stepAt(t, HEARD);
      bubble.position.set(0, lerp(15, 9.4, bounce(seg(t, 28.6, 29.4))) + Math.sin(t * 1.4) * 0.05, -1.4);
      bubble.visible = tail.visible = t > 28.6;
      tail.position.set(-6.4, bubble.position.y - 0.9, -1.45);
      said.forEach((m, n) => { m.visible = t > 29.4 + n * 0.35 && t < HEARD[n]! + 0.1; });
      pads.forEach((p) => { p.g.position.set(X(p.w), lerp(-1, 0.6, outBack(seg(t, 30.6 + p.i * 0.25, 31.3 + p.i * 0.25))), 1); });
      cubes.forEach((b, n) => {
        const p = seg(t, HEARD[n]!, HEARD[n]! + 0.9), w = WORDS[n]!, y = 2.02 + nth[n]! * 1.62;
        b.g.visible = p > 0;
        hop(b.g, [(n - 2.5) * 2.6, 9.4, -0.6], [X(w), y, 1], smooth(p), 0.7);
        b.g.scale.setScalar(lerp(0.5, 1, smooth(p)));
        b.g.rotation.y = (1 - smooth(p)) * 1.2;
        if (p >= 1) b.g.position.y += 0.1 * Math.max(0, Math.sin(t * 2.6 - nth[n]! * 0.8 - KIND.indexOf(w))) * (t > 53 ? 1 : 0.2);
      });
      nums.forEach((s) => {
        const c = i < 0 ? 0 : TALLY[i]![s.w] ?? 0, first = WORDS.indexOf(s.w), last = WORDS.reduce((m, w, n) => (w === s.w && n <= i ? HEARD[n]! : m), 0);
        pop(s.g, t, HEARD[first]! + 0.7);
        s.g.position.set(X(s.w) + 2.2, 2.2 + Math.max(0, keys(t, WORDS.flatMap((w, n) => (w === s.w ? [[HEARD[n]! + 0.4, nth[n]! * 1.62] as const] : [])), 0.5)), 2.4);
        s.f.show(String(Math.max(1, c)));
        s.g.rotation.y = Math.sin(Math.PI * seg(t, last + 0.5, last + 1)) * 0.8;
      });
      pop(crown, t, 54, 67.4);
      crown.position.set(X('go') + 0.2, 7.6 + Math.sin(t * 3) * 0.1, 1.6);
    },
  };
}

/* ---------- 3 · the doorman ---------- */
const SONGS = [7, 3, 7, 9, 3, 5], ARRIVE = SONGS.map((_, i) => 76 + i * 2.8), FRESH = SONGS.map((s, i) => SONGS.indexOf(s) === i);
function doorman(k: Kit): Beat {
  const g = new THREE.Group();
  const HUE: Record<number, string> = { 7: C.teal, 3: C.ochre, 9: C.plum, 5: C.sage };
  const arch = k.mesh(k.geo('gate', () => new THREE.TorusGeometry(2.6, 0.55, 14, 30, Math.PI)), C.rust);
  arch.position.set(-1.2, 1.6, 0);
  const posts = [-3.8, 1.4].map((x) => { const p = k.box(1.1, 2, 1.2, C.rust, 0.25); p.position.set(x, 0.9, 0); g.add(p); return p; });
  const sign = k.block(5.6, 1.5, 0.8, C.deep, 'new songs only', 1.05, C.cream);
  const shelf = k.box(6, 0.6, 2.4, C.deep, 0.2), back = k.box(6, 7.4, 0.5, C.cream, 0.3), label = k.tag('seen', 1.4, C.sage);
  label.position.set(6.4, 9, 0);
  const place = (n: number): V3 => [5.1 + (n % 2) * 2.7, 5.9 - Math.floor(n / 2) * 3.1, 0.2];
  const discs = SONGS.map((s) => {
    const o = new THREE.Group(), d = k.lathe('record', [[0, -0.22], [1.25, -0.22], [1.36, 0], [1.25, 0.22], [0, 0.22]], HUE[s]!), m = k.lathe('hub', [[0, 0.05], [0.72, 0.05], [0.72, 0.16], [0, 0.16]], C.paper), w = k.text(String(s), 1.25);
    d.rotation.x = m.rotation.x = Math.PI / 2; m.position.z = 0.16; w.position.z = 0.42;
    o.add(d, m, w); g.add(o);
    return o;
  });
  const again = k.tag('again? skip', 1.4, C.rust), fresh = k.tag('new!', 1.4, C.sage);
  g.add(arch, sign.g, shelf, back, label, again, fresh);
  let slot = 0;
  const slots = FRESH.map((f) => (f ? slot++ : -1));
  return {
    from: 68, to: 102, g,
    focus: (t) => { const i = stepAt(t, ARRIVE); return i >= 0 && t < 92.6 ? [-1.2, 1.8, 1.4] : track(t, [[74.4, [5.2, 5, 0.6]], [75.8, null], [93.4, [6.4, 5, 0.8]], [95.4, null]]); },
    update(t) {
      const rise = smooth(seg(t, 66.8, 68));
      arch.position.y = lerp(-5, 1.6, rise); posts.forEach((p) => { p.position.y = lerp(-5, 0.9, rise); });
      sign.g.position.set(-1.2, lerp(-3, 5.4, rise), 0.5);
      back.position.set(6.4, lerp(-5, 4, rise), -0.8); shelf.position.set(6.4, lerp(-5, 0.6, rise), 0);
      SONGS.forEach((s, i) => {
        const o = discs[i]!, a = ARRIVE[i]!, come = smooth(seg(t, a - 1.6, a - 0.3)), q0: V3 = [-9.5 - (i % 2), 1.4, 2.4], gate: V3 = [-1.2, 1.4, 1.4], wait = seg(t, 69 + i * 0.3, 69.6 + i * 0.3);
        o.visible = wait > 0;
        if (t < a + 0.6) {
          const lineX = -4.6 - (i - Math.max(0, stepAt(t, ARRIVE) + 1)) * 1.1;
          const x = lerp(Math.max(-8.2, lineX), gate[0], come);
          o.position.set(lerp(q0[0] - 6, x, smooth(wait)), 1.4 + 0.05 * Math.sin(t * 2 + i), lerp(2.4 + i * 0.35, gate[2], come));
          o.rotation.z = (1 - come) * 0.3 - (x - gate[0]) * 0;
          o.scale.setScalar(1);
        } else if (FRESH[i]) {
          const p = smooth(seg(t, a + 0.6, a + 1.7)), to = place(slots[i]!);
          hop(o, gate, to, p, 1.6);
          o.rotation.z = Math.sin(t * 1.8 + i) * 0.05 - p * Math.PI * 2;
          const wave = Math.max(0, Math.sin(t * 3 - slots[i]! * 1.2)) * (t > 93.4 ? 0.3 : 0);
          o.position.z += wave;
          o.scale.setScalar(1 + wave * 0.2);
        } else {
          const p = seg(t, a + 0.6, a + 1.9);
          o.position.set(lerp(gate[0], -7, p), gate[1] + 3.4 * p * (1 - p) * 1.6 - p * p * 4.6, gate[2] + p * 5);
          o.rotation.z = p * 5;
          o.visible = p < 1;
        }
      });
      const n = stepAt(t, ARRIVE), now = n >= 0 ? ARRIVE[n]! : 0, ok = n >= 0 && FRESH[n]!;
      again.visible = fresh.visible = false;
      if (n >= 0) pop(ok ? fresh : again, t, now + 0.1, now + 1.9, 0.35);
      again.position.set(-1.2, 3.9, 2); fresh.position.set(-1.2, 3.9, 2);
      arch.material.color.copy(col(C.rust)).lerp(col(C.sage), ok ? hold(t, now + 0.1, now + 1.9, 0.3) : 0);
      pop(label, t, 74.4, 101.4);
    },
  };
}

/* ---------- 4 · two prices that make 9 ---------- */
const PRICES = [8, 5, 11, 2, 7], STOP = [112, 115.4, 118.8, 122.2, 125.6];
function twoSum(k: Kit): Beat {
  const g = new THREE.Group();
  const X = (i: number) => (i - 2) * 3.4, HUE = [C.plum, C.teal, C.rust, C.ochre, C.sage];
  const goods = PRICES.map((p, i) => { const b = k.block(2.7, 2.5, 2.2, HUE[i]!, String(p), 2.1, i > 2 ? C.ink : C.cream), lid = k.box(0.34, 2.56, 2.26, C.paper, 0.08), ear = k.mesh(k.geo('bow', () => new THREE.TorusGeometry(0.42, 0.13, 8, 20)), C.paper); lid.position.set(-1, 0, 0.02); ear.position.set(-1, 1.6, 0); b.g.add(lid, ear); g.add(b.g); return b; });
  const shelf = k.box(18, 0.6, 3, C.deep, 0.25);
  const desk = k.box(18, 0.5, 2.6, C.plum, 0.2);
  const notes = PRICES.slice(0, 4).map((p, i) => { const b = k.block(2.9, 1.5, 1.4, C.paper, `${p}: at ${i}`, 1.05); g.add(b.g); return b; });
  const memo = k.tag('seen', 1.25, C.plum);
  const need = k.block(5, 1.9, 0.9, C.rust), say = flip(k, PRICES.map((p) => `need ${9 - p}`), 1.5, C.cream);
  say.g.position.z = 0.54; need.g.add(say.g);
  const hand = pointer(k, 'p', C.rust);
  const joinP = k.tube(arc([X(3), 7.4, 0], [X(4), 7.6, 0], 1.6), C.sage, 0.16), sum = k.tag('2 + 7 = 9', 1.6, C.sage), no = k.tag('not seen', 1.25, C.stone);
  const voucher = k.block(4.6, 1.9, 0.4, C.ochre, 'voucher: 9', 1.15);
  sum.position.set(1.4, 9.8, 1); memo.position.set(-7.6, 3.3, 5.2);
  g.add(shelf, desk, memo, need.g, hand.g, joinP.mesh, joinP.tip, sum, no, voucher.g);
  return {
    from: 102, to: 142, g,
    focus: (t) => { const i = stepAt(t, STOP); return i >= 0 && t < 128 ? (t > STOP[i]! + 1.2 ? (i < 4 ? [X(i) * 0.82 + 0.9, 1.6, 5.4] : [X(3) * 0.82 + 0.9, 1.6, 5.4]) : [X(i), 5.6, 1.2]) : track(t, [[107.6, [X(0), 5.6, 1.2]], [109, null], [130, [X(4), 5.6, 1.2]], [132, null]]); },
    update(t) {
      const i = stepAt(t, STOP), hit = smooth(seg(t, 126.8, 127.4));
      shelf.position.set(0, lerp(-1, 3.9, smooth(seg(t, 100.8, 102))), 0);
      desk.position.set(0, lerp(-1, 0.25, smooth(seg(t, 109, 110))), 4.6); desk.visible = t > 109;
      goods.forEach((b, n) => {
        const a = 102 + n * 0.3, cur = n === i && t < 128 ? 1 : 0, won = n > 2 ? hit : 0;
        b.g.visible = t > a;
        b.g.position.set(X(n), lerp(14, 5.5, bounce(seg(t, a, a + 0.7))) + won * Math.abs(Math.sin(t * 3 + n)) * 0.35 + Math.sin(t * 1.6 + n) * 0.03, cur * 0.6);
        b.mat.color.copy(col(HUE[n]!)).lerp(col(C.stone), n < 3 ? hit * 0.7 : 0);
      });
      notes.forEach((b, n) => {
        const a = STOP[n]! + 1.7, p = smooth(seg(t, a, a + 0.8)), x = X(n) * 0.82 + 0.9;
        b.g.visible = t > a;
        hop(b.g, [X(n), 5, 1.5], [x, 1.28, 4.6], p, 0.8);
        b.g.scale.setScalar(lerp(0.4, 1, p));
        const f = n === 3 ? hit : 0;
        b.g.position.y += f * (0.35 + 0.15 * Math.sin(t * 4));
        b.mat.color.copy(col(C.paper)).lerp(col(C.sage), f).lerp(col(C.ochre), i >= 0 && i < 4 && n < i ? hold(t, STOP[i]! + 0.7, STOP[i]! + 1.6, 0.25) * 0.6 : 0);
      });
      pop(memo, t, 110, 141.4);
      pop(hand.g, t, 111.4, 128.4);
      hand.to(keys(t, STOP.map((a, n) => [a - 0.4, X(n) + 0.7] as const), 0.6), 7 + Math.sin(t * 3) * 0.08);
      say.show(i < 0 ? 'need 1' : `need ${9 - PRICES[i]!}`);
      pop(need.g, t, 112.2, 134);
      // stays on the side the finger is not on
      need.g.position.set(keys(t, [[0, 5.8], [118.2, -6]], 0.8), 9.5, -1);
      need.mat.color.copy(col(C.rust)).lerp(col(C.sage), hit);
      no.visible = false;
      STOP.slice(0, 4).forEach((a, n) => { if (t >= a + 0.8 && t < a + 2.2) { no.position.set(0.9 + (n ? X(n - 1) * 0.82 * 0.5 - 2.8 : -4), 3.3, 5.6); pop(no, t, a + 0.8, a + 2.2, 0.3); } });
      joinP.draw(t > 141 ? 0 : smooth(seg(t, 127, 128)));
      pop(sum, t, 127.8, 141.4);
      pop(voucher.g, t, 104.6, 111.8);
      voucher.g.position.set(4.8, 9.3, 0.5);
      voucher.g.rotation.z = Math.sin(t * 1.6) * 0.04;
    },
  };
}

/* ---------- 5 · fetch once, keep a copy ---------- */
function cache(k: Kit): Beat {
  const g = new THREE.Group(), K = new THREE.Color();
  const all = new THREE.Group();
  const phone = k.box(3.8, 6.6, 0.7, C.ink, 0.5), screen = k.box(3.2, 5.6, 0.2, C.paper, 0.2), page = k.box(2.7, 1.5, 0.16, C.teal, 0.1);
  screen.position.z = 0.36; page.position.set(0, 1.6, 0.5); phone.add(screen, page);
  const lines = [0, 1, 2].map((i) => { const l = k.box(2.5 - i * 0.4, 0.4, 0.14, C.blush, 0.08); l.position.set(-i * 0.2, -0.1 - i * 0.8, 0.5); phone.add(l); return l; });
  const racks = [0, 1, 2, 3].map((i) => { const r = k.box(3.4, 1.35, 2.6, [C.plum, C.rust, C.plum, C.rust][i]!, 0.2); all.add(r); return r; });
  const lamps = k.mob(k.geo('lamp', () => new THREE.SphereGeometry(0.15, 10, 8)), 12, false);
  const path = arc([-4.4, 3.6, 1], [6, 5.4, 0], 3.4);
  const wire = k.mob(k.geo('dotline', () => new THREE.SphereGeometry(0.12, 8, 6)), 26, false);
  const parcel = k.block(2, 1.4, 1.4, C.teal, 'news', 1, C.cream), copy = k.block(2, 1.4, 1.4, C.teal, 'news', 1, C.cream), shelf = k.box(3.6, 0.45, 2.2, C.deep, 0.16), legs = k.box(0.6, 2, 0.6, C.deep, 0.18);
  const near = k.tag('cache', 1.35, C.sage), far = k.tag('far away', 1.35, C.plum), slow = k.tag('slow...', 1.4, C.rust), fast = k.tag('instant!', 1.5, C.sage);
  near.position.set(-0.7, 5, 2.4); far.position.set(6.6, 8, 0); slow.position.set(1, 9.4, 0); fast.position.set(-3.2, 9, 1);
  all.add(phone, lamps.m, wire.m, parcel.g, copy.g, shelf, legs, near, far, slow, fast);
  const p1 = k.plaque('O(1)', 'dict or set', C.sage), p2 = k.plaque('O(n)', 'search a list', C.rust);
  const holes = k.mob(k.rounded(1.1, 1.1, 0.9, 0.2), 30), seeker = k.ball(0.5, C.rust), jumper = k.ball(0.5, C.sage);
  g.add(all, p1, p2, holes.m, seeker, jumper);
  const HX = (i: number) => (i - 7) * 1.24, V = new THREE.Vector3();
  return {
    from: 142, to: 186, g,
    focus: (t) => track(t, [[147.2, [6.4, 5.4, 1.4]], [151.4, null], [152.6, [-0.7, 3.4, 3]], [154.2, null], [157.4, [-0.7, 3.4, 3]], [159.4, null]]),
    update(t) {
      const away = smooth(seg(t, 166.6, 167.8));
      all.visible = away < 1; all.position.y = -away * 13;
      const rise = smooth(seg(t, 140.8, 142));
      phone.position.set(-6.2, lerp(-5, 3.9, rise), 0.4); phone.rotation.y = 0.18 + Math.sin(t * 0.9) * 0.04;
      racks.forEach((r, i) => r.position.set(6.6, lerp(-6 + i, 0.8 + i * 1.5, rise), -0.6));
      for (let i = 0; i < 12; i++) { const on = Math.sin(t * (4 + (i % 5)) + i * 2) > 0; lamps.put(i, 5.5 + (i % 3) * 0.55, racks[Math.floor(i / 3)]!.position.y, 0.8, 1, undefined, K.copy(col(on ? C.sage : C.cream))); }
      lamps.flush();
      const got = (a: number) => seg(t, a, a + 0.4);
      const shown = Math.max(got(151.8) * (1 - got(156.2)), got(158.4) * (1 - got(161.2)), got(162.2));
      page.scale.setScalar(Math.max(0.001, shown)); lines.forEach((l, i) => l.scale.set(Math.max(0.001, clamp(shown * 2 - i * 0.3)), 1, 1));
      const travel = t > 147.2 && t < 152;
      for (let i = 0; i < 26; i++) { path.getPointAt(i / 25, V); wire.put(i, V.x, V.y, V.z, (travel ? 1.3 : 0.8) * rise, undefined, K.copy(col(C.cream)).lerp(col(C.rust), travel ? 0.5 + 0.5 * Math.sin(t * 8 - i * 0.7) : 0)); }
      wire.flush();
      // out empty-handed, back with the page
      const back = smooth(seg(t, 149.4, 151.8));
      parcel.g.visible = t > 149.4 && t < 151.9;
      path.getPointAt(1 - back, V); parcel.g.position.copy(V); parcel.g.rotation.z = Math.sin(t * 5) * 0.1;
      shelf.position.set(-0.7, 2.2 * rise - 0.2, 2.4); legs.position.set(-0.7, 1 * rise - 0.2, 2.4);
      const put = smooth(seg(t, 152.6, 153.5)), use = [157.4, 161.4].reduce((m, a) => m + Math.sin(Math.PI * seg(t, a, a + 0.9)), 0);
      copy.g.visible = t > 152.6;
      hop(copy.g, [-5.6, 4, 1.4], [-0.7, 2.95, 2.4], put, 1.2);
      copy.g.position.x -= use * 3.6; copy.g.position.y += use * 1.4;
      copy.mat.color.copy(col(C.teal)).lerp(col(C.sage), smooth(clamp(use)));
      pop(near, t, 153.4, 166.4); pop(far, t, 143, 166.4); pop(slow, t, 147.8, 152); fast.visible = false;
      [157.8, 161.8].forEach((a) => { if (t >= a && t < a + 2.2) pop(fast, t, a, a + 2.2, 0.3); });
      // list row against a direct jump
      for (let i = 0; i < 30; i++) {
        const top = i < 15, n = i % 15, a = 167.6 + n * 0.05, p = outBack(seg(t, a, a + 0.5)), cyc = ((t - 169) % 5) / 5, look = t > 169 ? (top ? clamp(1 - Math.abs(cyc * 1.25 * 12 - n)) * (cyc < 0.8 ? 1 : 0) : 0) : 0, done = t > 169 && n === 12 && cyc > (top ? 0.8 : 0.1) ? 1 : 0;
        holes.put(i, HX(n), top ? 8.8 : 6.2, -1.6, p, undefined, K.copy(col(top ? C.cream : '#f3d9ae')).lerp(col(C.rust), look * 0.8).lerp(col(C.sage), done));
      }
      holes.flush(); holes.m.visible = t > 167;
      const cyc = t > 169 ? ((t - 169) % 5) / 5 : 0, walk = Math.min(12, cyc * 1.25 * 12), leap = smooth(seg(cyc, 0.02, 0.12));
      seeker.visible = jumper.visible = t > 168.6;
      seeker.position.set(HX(walk), 9.9 + 0.3 * Math.abs(Math.sin(walk * Math.PI)), -1.4);
      jumper.position.set(lerp(HX(-0.4), HX(12), leap), 7.3 + Math.sin(Math.PI * leap) * 0.5, -0.6);
      p2.visible = t > 169.6; p1.visible = t > 171;
      p2.position.set(-4.4, lerp(-6, 0, bounce(seg(t, 169.6, 170.4))), 3); p1.position.set(4.4, lerp(-6, 0, bounce(seg(t, 171, 171.8))), 3);
      p2.rotation.y = 0.08; p1.rotation.y = -0.08;
    },
  };
}

const tally = (i: number): Watch => Object.entries(TALLY[i]!).map(([a, b]) => [a, String(b)]);
const kept = (i: number) => [...new Set(SONGS.slice(0, i + 1))].join(' ');
const program: Program[] = [
  {
    from: 0, to: 28, file: 'login.py',
    code: ['saved = {"panda": "x9f2",', '         "robot": "k3b7",', '         "mango": "p0q8"}', '', 'name = "robot"', 'print(name in saved)', 'print(saved[name])', '', 'print("tiger" in saved)'],
    typing: [{ from: 5.6, to: 9.2, a: 1, b: 9 }],
    steps: [
      { at: 9.4, line: 1, watch: [['keys', '1']] }, { at: 10.2, line: 2, watch: [['keys', '2']] }, { at: 11, line: 3, watch: [['keys', '3']] },
      { at: 14.4, line: 5, watch: [['keys', '3'], ['name', 'robot']] },
      { at: 16.6, line: 6, out: 'True', watch: [['name', 'robot'], ['looks', '1']] },
      { at: 19.2, line: 7, out: 'k3b7', watch: [['name', 'robot'], ['value', 'k3b7']] },
      { at: 22.6, line: 9, out: 'False', watch: [['key', 'tiger'], ['looks', '1']] },
    ],
  },
  {
    from: 28, to: 68, file: 'count_words.py',
    code: ['text = "go cat go dog go cat"', '', 'count = {}', 'for w in text.split():', '    if w in count:', '        count[w] += 1', '    else:', '        count[w] = 1', '', 'print(count)', 'print(max(count, key=count.get))'],
    typing: [{ from: 29.6, to: 33.2, a: 1, b: 11 }],
    steps: [
      { at: 33.6, line: 1, watch: [['words', '6']] }, { at: 35, line: 3, watch: [['count', 'empty']] },
      ...HEARD.map((at, i): Step => ({ at, line: TALLY[i]![WORDS[i]!] === 1 ? 8 : 6, watch: tally(i) })),
      { at: 53.4, line: 10, out: "{'go': 3, 'cat': 2, 'dog': 1}", watch: tally(5) },
      { at: 56.6, line: 11, out: 'go', watch: tally(5) },
    ],
  },
  {
    from: 68, to: 102, file: 'no_doubles.py',
    code: ['seen = set()', 'for song in [7, 3, 7, 9, 3, 5]:', '    if song in seen:', '        print(song, "again? skip")', '    else:', '        seen.add(song)', '', 'print(len(seen), "songs")'],
    typing: [{ from: 68.4, to: 71.8, a: 1, b: 8 }],
    steps: [
      { at: 73.6, line: 1, watch: [['seen', 'empty']] },
      ...SONGS.map((s, i): Step => ({ at: ARRIVE[i]!, line: FRESH[i] ? 6 : 4, ...(FRESH[i] ? {} : { out: `${s} again? skip` }), watch: [['song', String(s)], ['seen', kept(i)]] })),
      { at: 93.4, line: 8, out: '4 songs', watch: [['seen', kept(5)]] },
    ],
  },
  {
    from: 102, to: 142, file: 'voucher.py',
    code: ['prices = [8, 5, 11, 2, 7]', 'voucher = 9', '', 'seen = {}   # price: position', 'for i, p in enumerate(prices):', '    need = voucher - p', '    if need in seen:', '        print(seen[need], "and", i)', '        break', '    seen[p] = i'],
    typing: [{ from: 102.4, to: 107, a: 1, b: 10 }],
    steps: [
      { at: 107.4, line: 1, watch: [['prices', '5']] }, { at: 108.6, line: 2, watch: [['prices', '5'], ['voucher', '9']] }, { at: 110.2, line: 4, watch: [['voucher', '9'], ['seen', 'empty']] },
      ...PRICES.flatMap((p, i): Step[] => { const w: Watch = [['i', String(i)], ['p', String(p)], ['need', String(9 - p)]], at = STOP[i]!; return i < 4 ? [{ at, line: 6, watch: w }, { at: at + 0.8, line: 7, watch: w }, { at: at + 1.7, line: 10, watch: w }] : [{ at, line: 6, watch: w }, { at: at + 1.2, line: 7, watch: w }, { at: at + 3, line: 8, out: '3 and 4', watch: w }]; }),
    ],
  },
  {
    from: 142, to: 186, file: 'cache.py',
    code: ['cache = {}', '', 'def load(page):', '    if page in cache:', '        return "from cache"', '    # slow: ask a far away computer', '    cache[page] = "copy of " + page', '    return "from far away"', '', 'print(load("news"))', 'print(load("news"))'],
    typing: [{ from: 142.2, to: 146.2, a: 1, b: 11 }],
    steps: [
      { at: 146.6, line: 10, watch: [['page', 'news'], ['in cache', 'no']] },
      { at: 152.6, line: 7, watch: [['page', 'news'], ['in cache', 'yes']] },
      { at: 154.4, line: 10, out: 'from far away', watch: [['page', 'news'], ['in cache', 'yes']] },
      { at: 156.4, line: 11, watch: [['page', 'news'], ['in cache', 'yes']] },
      { at: 157.4, line: 5, watch: [['page', 'news'], ['in cache', 'yes']] },
      { at: 158.8, line: 11, out: 'from cache', watch: [['page', 'news'], ['in cache', 'yes']] },
      { at: 161.4, line: 0, in: 'load("news")', out: "'from cache'", watch: [['page', 'news'], ['in cache', 'yes']] },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 27.6, 'How a login finds you'],
    [28.4, 67.6, 'Use 1: counting'],
    [68.4, 101.6, 'Use 2: no doubles'],
    [102.4, 141.6, 'Use 3: find the partner'],
    [142.4, 166.6, 'Use 4: remember it'],
    [167, 185.4, 'Search or jump?'],
  ],
  captions: [
    [4.8, 9, 'Millions of accounts. Look at them [r:one by one]?'],
    [9.4, 14, 'No! Every [o:key] gets a place of its own.'],
    [14.4, 18.8, 'Log in as robot: jump [s:straight there].'],
    [19.2, 22.2, 'And there lies the [s:value] for that key.'],
    [22.6, 27.6, 'No tiger? One look at an [r:empty place] tells.'],
    [28.4, 33, 'That is a [t:hash map]. In Python: a [t:dict].'],
    [33.4, 36.6, 'Which word is used the most here?'],
    [37, 41.8, 'A new word starts its own pile, with [o:1].'],
    [42.2, 47, 'A known word? [t:Add one] to its pile.'],
    [47.4, 53, 'We never search for the pile. We [s:jump] to it.'],
    [53.4, 59.4, 'One walk through the text, and we know.'],
    [59.6, 67.6, 'This is how [r:trending topics] are found.'],
    [68.4, 73.4, 'Now a playlist with songs in it [r:twice].'],
    [73.8, 80.6, 'A [t:set] remembers which ones it has seen.'],
    [81, 86.6, '7 again? The set knows [s:at once]. Skip!'],
    [87, 92.8, 'New ones may pass, doubles [r:bounce off].'],
    [93.2, 101.6, 'Four songs left. No long comparing at all.'],
    [102.4, 106.8, 'You have a [o:voucher for 9]. Buy exactly two.'],
    [107, 111.6, 'Try every pair? Better: ask [p:who is missing].'],
    [112, 115.2, 'At 8 we need a 1. [r:Not seen]. Remember the 8.'],
    [115.4, 118.6, 'At 5 we need a 4. Not seen either.'],
    [118.8, 125.2, 'We keep a note of [p:every price] we pass.'],
    [125.6, 128.6, 'At 7 we need a 2. [s:Seen it!]'],
    [129, 134.4, 'It was at position 3. [s:One walk], and done.'],
    [134.6, 141.6, 'Banks match payments and bills like this.'],
    [142.4, 146.8, 'Open a page for the first time...'],
    [147.2, 152.2, '...and it must travel from [r:far away].'],
    [152.6, 156.8, 'Keep a [t:copy] under its name: a [s:cache].'],
    [157.2, 161, 'Next time it is [s:right here]. Instant!'],
    [161.2, 166.6, 'So the second visit always feels faster.'],
    [167, 172.8, 'A list must look at [r:item after item].'],
    [173, 178.4, 'A hash map [s:jumps]: O(1) on average.'],
    [178.6, 185.4, 'How does it know where? Next, we [t:build one].'],
  ],
  shots: [
    [0, 0, 0, 5, 0, 22, 8, 36, 1.17],
    [4.4, 0, 0, 5.2, 0, 14, 10, 37, 1.17],
    [14, 0, 0, 4.9, 0, -8, 12, 37, 1.17],
    [27, 0, 0, 5, 0, -20, 9, 37, 1.17],
    [31, 1, 0, 5, 0, 16, 12, 37, 1.15],
    [42, 1, 0, 5, 0, -6, 15, 37, 1.15],
    [54, 1, -0.4, 5, 0, 10, 12, 36, 1.15],
    [67, 1, 0, 5, 0, -14, 14, 37, 1.15],
    [71, 2, 0, 4.4, 0, 14, 11, 37, 1.12],
    [84, 2, 0, 4.4, 0, -8, 14, 37, 1.12],
    [101, 2, 0.4, 4.4, 0, 12, 12, 37, 1.12],
    [105, 3, 0, 4.4, 0.6, -14, 12, 38, 1.15],
    [116, 3, 0, 4.4, 0.8, 6, 16, 38, 1.15],
    [127, 3, 0, 4.4, 0.8, -8, 14, 38, 1.15],
    [141, 3, 0, 4.4, 0.8, 10, 16, 38, 1.15],
    [145, 4, 0, 4.6, 0, -12, 12, 37, 1.15],
    [156, 4, 0, 4.6, 0, 8, 15, 37, 1.15],
    [166, 4, 0, 4.8, 0, -6, 12, 37, 1.15],
    [172, 4, 0, 5, 0, 8, 10, 38, 1.15],
    [186, 4, 0, 5, 0, -10, 13, 38, 1.15],
  ],
  build: (ctx) => playBeats(ctx, [login, counting, doorman, twoSum, cache]),
};
