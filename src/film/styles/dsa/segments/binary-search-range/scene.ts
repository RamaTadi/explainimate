import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { bounce, C, clamp, hold, keys, lerp, outBack, outCubic, seg, smooth, stepAt } from '../../ease';
import { col, pop, type Kit, type V3 } from '../../kit';
import { flip, grid, pointer } from '../../pieces';
import type { Program, SegmentScene, Step, Watch } from '../../segment';

const K = new THREE.Color();

/* ---------- the backup problem, worked out once and used by the code panel and by the clay ---------- */
const ALBUMS = [3, 2, 2, 4, 1, 4];
interface Pack { i: number; gb: number; night: number; used: number; before: number; full: boolean }
/** Which night each album goes to when a night can take `limit` GB. */
const pack = (limit: number): Pack[] => {
  let night = 1, used = 0;
  return ALBUMS.map((gb, i) => {
    const before = used, full = used + gb > limit;
    if (full) { night++; used = 0; }
    used += gb;
    return { i, gb, night, used, before, full };
  });
};
const nights = (limit: number) => pack(limit)[ALBUMS.length - 1]!.night;
const LIMITS = Array.from({ length: 13 }, (_, i) => i + 4);

/* ---------- 1 · the biggest text that still fits ---------- */
const SIZES = [1, 2, 3, 4, 5, 6, 7, 8];
const TRY = SIZES.map((_, i) => 10.6 + i * 1.2);
const fits = (s: number) => 5 * s <= 28;
function screenFit(k: Kit): Beat {
  const g = new THREE.Group(), U = 0.41;
  const back = k.box(13.6, 5.6, 0.7, C.deep, 0.4), glass = k.box(28 * U + 0.25, 4.3, 0.3, C.paper, 0.2);
  back.position.set(0, 5.9, -1.2);
  glass.position.set(0, 5.9, -0.85);
  const stand = k.box(3.4, 3.2, 0.6, C.deep, 0.2);
  stand.position.set(0, 1.6, -1.9);
  g.add(back, glass, stand);
  const letters = [...'hello'].map((s) => { const b = k.block(1, 1, 0.7, C.teal, s, 1.05, C.cream); g.add(b.g); return b; });
  const X = (i: number) => (i - 3.5) * 1.75;
  const lamps = SIZES.map((s) => { const b = k.block(1.5, 1.5, 1.4, C.cream, String(s), 1.35); g.add(b.g); return b; });
  const wall = k.box(0.3, 3.6, 1.9, C.plum, 0.12), yes = k.tag('fits', 1.5, C.sage), no = k.tag('too big', 1.5, C.rust);
  yes.position.set(X(2), 3.1, 5.4);
  no.position.set(X(6), 3.1, 5.4);
  g.add(wall, yes, no);
  return {
    from: 0, to: 26, g,
    focus: (t) => { const i = stepAt(t, TRY); return i >= 0 && t < 20.6 ? [X(i), 1.4, 5.2] : track(t, [[8, [0, 5.9, 0]], [9.2, [28 * U / 2, 5, -0.4]], [10.4, null]]); },
    update(t) {
      const i = stepAt(t, TRY);
      const size = t < 4.6 ? 3.2 + 2 * Math.sin((t - 0.4) * 1.7) : t < 21
        ? keys(t, [[0, 3.2 + 2 * Math.sin(4.2 * 1.7)], [4.6, 1], ...TRY.map((a, n) => [a - 0.1, SIZES[n]!] as const)], 0.45)
        : keys(t, [[0, 8], [21, 5]], 0.9) + Math.sin(clamp(t - 22.4) * Math.PI) * 0.35;
      const over = clamp((size - 5.6) * 3);
      back.position.y = lerp(-6, 5.9, outCubic(seg(t, 0, 0.9)));
      glass.position.y = back.position.y;
      stand.position.y = back.position.y - 4.3;
      letters.forEach((b, n) => {
        const w = size * U;
        b.g.position.set((n - 2) * w, back.position.y + Math.sin(t * 2 - n * 0.7) * 0.06, -0.35);
        b.g.scale.set(w * 0.95, w * 0.95, 1);
        b.mat.color.copy(col(C.teal)).lerp(col(C.rust), over);
      });
      lamps.forEach((b, n) => {
        const p = smooth(seg(t, TRY[n]! + 0.35, TRY[n]! + 0.6)), here = n === i && t < 20.6 ? 1 : 0;
        pop(b.g, t, 1 + n * 0.16);
        b.g.position.set(X(n), 0.76 + Math.sin(Math.PI * seg(t, TRY[n]!, TRY[n]! + 0.6)) * 0.7 + Math.sin(t * 1.7 - n * 0.6) * 0.04 + here * 0.1, 4.6);
        b.mat.color.copy(col(C.cream)).lerp(col(fits(SIZES[n]!) ? C.sage : C.rust), p);
      });
      wall.visible = t > 21;
      wall.position.set((X(4) + X(5)) / 2, lerp(11, 1.6, bounce(seg(t, 21, 21.7))), 4.6);
      pop(yes, t, 21.8, 25.6);
      pop(no, t, 22.1, 25.6);
    },
  };
}

/* ---------- 2 · the backup: one limit, how many nights? ---------- */
/** Times of the packing steps: the check of `full` nights and the moment an album is added. */
const packTimes = (limit: number, from: number, gap: number, extra: number) => {
  let t = from;
  return pack(limit).map((p) => { const open = p.full ? t : null; if (p.full) t += extra; const at = t; t += gap; return { ...p, open, at }; });
};
const RUN10 = packTimes(10, 35.4, 1.15, 0.9), RUN5 = packTimes(5, 48.6, 1.05, 0.85);
const RETURN = 45.6;
function backup(k: Kit): Beat {
  const g = new THREE.Group(), S = 0.56, NX = (n: number) => (n - 2.5) * 4.3;
  const COLS = [C.teal, C.ochre, C.blush, C.plum, C.sage, C.ochre];
  const trays = [1, 2, 3, 4].map((n) => {
    const base = k.block(3.5, 1.05, 2.6, n === 4 ? C.rust : C.deep, `night ${n}`, 0.95, C.cream), pole = k.box(0.24, 6.6, 0.24, C.deep, 0.1);
    base.g.position.set(NX(n), 0.53, 0);
    pole.position.set(NX(n) - 1.45, 3.4, -0.5);
    const bar = k.box(3.3, 0.18, 0.5, C.rust, 0.08);
    g.add(base.g, pole, bar);
    return { base, pole, bar };
  });
  const limitTag = flip(k, ['10 GB', '5 GB'], 1.3, '#bb3d20');
  g.add(limitTag.g);
  const total = ALBUMS.reduce((a, b) => a + b, 0) * S + 0.3 * 5;
  let run = -total / 2;
  const blocks = ALBUMS.map((gb, i) => {
    const len = gb * S, o = new THREE.Group(), mesh = k.box(len, 1.3, 1.3, COLS[i]!, 0.2), tx = k.text(String(gb), 1.25, i === 0 || i === 3 ? C.cream : C.ink);
    tx.position.z = 0.72;
    o.add(mesh, tx);
    g.add(o);
    const home: V3 = [run + len / 2, 0.7, 5];
    run += len + 0.3;
    return { o, mesh, home, len };
  });
  const flag = k.tag('too many!', 1.5, C.rust), ok = k.tag('done in 2 nights', 1.5, C.sage);
  flag.position.set(NX(4), 6, 0);
  ok.position.set(NX(3.5), 4.6, 0);
  g.add(flag, ok);
  const seat = (p: Pack): V3 => [NX(p.night) + 0.25, 1.08 + (p.used - p.gb / 2) * S, 0.1];
  return {
    from: 26, to: 66, g,
    focus: (t) => {
      for (const r of [RUN10, RUN5]) if (t >= r[0]!.at - 0.02 && t < r[5]!.at + 0.9) {
        const now = [...r].reverse().find((p) => t >= (p.open ?? p.at))!;
        return t < now.at ? [NX(now.night), 0.8, 1.3] : seat(now);
      }
      return track(t, [[27.8, blocks[2]!.home], [29.6, null], [33.4, [NX(1), 0.8, 1.3]], [34.8, null], [43.8, [NX(2), 0.8, 1.3]], [45, null], [47.4, [NX(1), 0.8, 1.3]], [48.4, null], [59.6, [NX(4), 0.8, 1.3]], [61, null]]);
    },
    update(t) {
      const limit = keys(t, [[0, 10], [46.7, 5]], 0.7);
      trays.forEach((r, i) => {
        const a = 26.4 + i * 0.25, p = outBack(seg(t, a, a + 0.6)), active = t < RETURN ? stepNight(t, RUN10) : stepNight(t, RUN5);
        r.base.g.position.y = lerp(-1.2, 0.53, p);
        r.pole.position.y = lerp(-4, 3.4, p);
        r.base.mat.color.copy(col(C.deep)).lerp(col(i === 3 && t > 57 ? C.rust : C.sage), i + 1 === active ? 0.75 : 0);
        r.bar.position.set(NX(i + 1) + 0.1, 1.08 + limit * S + 0.12, -0.4);
        r.bar.visible = t > 33.2;
        r.bar.scale.x = Math.max(0.001, smooth(seg(t, 33.4 + i * 0.1, 34 + i * 0.1)));
      });
      limitTag.g.position.set(NX(1) + 0.1, 1.08 + limit * S + 0.95, -0.4);
      limitTag.g.visible = t > 34;
      limitTag.show(t < 46.9 ? '10 GB' : '5 GB');
      blocks.forEach((b, i) => {
        const a = 27.8 + i * 0.2, r1 = RUN10[i]!, r2 = RUN5[i]!;
        const p1 = smooth(seg(t, r1.at, r1.at + 0.75)), back = smooth(seg(t, RETURN + i * 0.06, RETURN + 0.8 + i * 0.06)), p2 = smooth(seg(t, r2.at, r2.at + 0.75));
        const up = t < RETURN ? p1 : t < r2.at ? 1 - back : p2;
        const to = t < r2.at ? seat(r1) : seat(r2);
        b.o.visible = t > a;
        b.o.position.set(
          lerp(b.home[0], to[0], up),
          lerp(b.home[1], to[1], up) + Math.sin(Math.PI * up) * 2 + lerp(0, Math.sin(t * 1.7 - i) * 0.03, 1 - up),
          lerp(b.home[2], to[2], up) + (1 - outCubic(seg(t, a, a + 0.7))) * 9,
        );
        b.mesh.rotation.z = up * Math.PI / 2;
      });
      pop(ok, t, 44.2, 46.2);
      pop(flag, t, 60.4, 65.4);
    },
  };
}
const stepNight = (t: number, r: ReturnType<typeof packTimes>) => { let n = 0; for (const p of r) if (t >= (p.open ?? p.at)) n = p.night; return t > r[5]!.at + 1.6 ? 0 : n; };

/* ---------- a row of possible answers; a column over each one tells how many nights it needs ---------- */
const PX = 1.52, AX = (limit: number) => (limit - 10) * PX, UNIT = 1.05;
function answers(k: Kit) {
  const g = new THREE.Group();
  const shelf = k.box(13 * PX + 0.5, 0.7, 2.2, C.deep, 0.2);
  g.add(shelf);
  const cells = LIMITS.map((v) => { const b = k.block(1.38, 1.38, 1.38, C.cream, String(v), 1.2); g.add(b.g); return b; });
  const cols = k.mob(k.rounded(1.1, 1, 1, 0.16), 13);
  g.add(cols.m);
  return {
    g,
    render(t: number, at: number, look: { col: (v: number) => number; tint: (v: number) => readonly [string, number]; lift?: (v: number) => number }) {
      shelf.position.y = lerp(-0.6, 0.35, smooth(seg(t, at - 0.8, at)));
      cells.forEach((c, i) => {
        const v = LIMITS[i]!, a = at + i * 0.1, h = look.col(v) * nights(v) * UNIT, [hex, amt] = look.tint(v), lift = look.lift?.(v) ?? 0;
        pop(c.g, t, a);
        c.g.position.set(AX(v), 1.42 + lift + Math.sin(t * 1.6 - i * 0.5) * 0.03, 0.2);
        c.mat.color.copy(col(C.cream)).lerp(col(hex), amt);
        cols.put(i, AX(v), 2.15 + lift + h / 2, -0.1, h > 0.01 ? 1 : 0, h, K.copy(col(C.cream)).lerp(col(hex), Math.max(0.3, amt)));
      });
      cols.flush();
    },
  };
}

/* ---------- 3 · no, no, yes, yes, yes ---------- */
const ASK = LIMITS.map((_, i) => 78.4 + i * 0.8);
function pattern(k: Kit): Beat {
  const g = new THREE.Group();
  const a = answers(k);
  const bar = k.box(13 * PX + 1.4, 0.16, 0.3, C.plum, 0.07), allow = k.tag('3 nights', 1.35, C.plum), best = k.tag('first yes!', 1.5, C.sage);
  allow.position.set(AX(14.6), 2.15 + 3 * UNIT + 1.1, 0);
  best.position.set(AX(6), 7, 0.4);
  g.add(a.g, bar, allow, best);
  return {
    from: 66, to: 98, g,
    focus: (t) => { const i = stepAt(t, ASK); return i >= 0 && t < ASK[12]! + 0.9 ? [AX(LIMITS[i]!), 1.6, 1] : track(t, [[70.6, [AX(4), 1.6, 1]], [73, [AX(16), 1.6, 1]], [75, null]]); },
    update(t) {
      const wave = (t - 90.4) / 0.12;
      a.render(t, 67.2, {
        col: (v) => outBack(seg(t, ASK[v - 4]!, ASK[v - 4]! + 0.5)),
        tint: (v) => {
          const p = smooth(seg(t, ASK[v - 4]! + 0.2, ASK[v - 4]! + 0.5));
          if (p > 0) return [nights(v) <= 3 ? C.sage : C.rust, p];
          return [C.ochre, v === 4 ? hold(t, 70.6, 73) : v === 16 ? hold(t, 73, 75.6) : 0];
        },
        lift: (v) => Math.sin(Math.PI * clamp((wave - v) / 3)) * 0.4 + (v === 6 ? outBack(seg(t, 93.4, 94)) * 0.35 : 0),
      });
      bar.position.set(0, 2.15 + 3 * UNIT + 0.1, 0.75);
      bar.scale.x = Math.max(0.001, smooth(seg(t, 76.6, 77.6)));
      bar.visible = t > 76.6;
      pop(allow, t, 77.2, 97.4);
      pop(best, t, 93.6, 97.4);
    },
  };
}

/* ---------- 4 · cutting the range in half ---------- */
interface Round { mid: number; loop: number; at: number; ask: number; move: number }
const ROUNDS: Round[] = [
  { mid: 10, loop: 105, at: 106.4, ask: 109.4, move: 112 },
  { mid: 7, loop: 115.6, at: 116.6, ask: 118.6, move: 120.8 },
  { mid: 5, loop: 123.4, at: 124.4, ask: 126.6, move: 129 },
  { mid: 6, loop: 131.8, at: 132.8, ask: 134.6, move: 136.6 },
];
const LOW = [4, 4, 4, 6, 6], HIGH = [16, 10, 7, 7, 6];
/** Low and high after `n` rounds are done. */
const range = (t: number) => { const n = ROUNDS.filter((r) => t >= r.move).length; return { n, low: LOW[n]!, high: HIGH[n]! }; };
function halve(k: Kit): Beat {
  const g = new THREE.Group();
  const a = answers(k);
  const lowG = new THREE.Group(), lowCone = k.mesh(k.geo('up', () => new THREE.ConeGeometry(0.55, 1.2, 18)), C.teal), lowTag = k.tag('low', 1.4, C.teal);
  lowCone.position.set(0, 0.6, 0);
  lowCone.rotation.x = -0.5;
  lowTag.position.set(0, 0.2, 2);
  lowG.add(lowCone, lowTag);
  const high = pointer(k, 'high', C.rust), board = k.block(6.6, 1.9, 1, C.plum);
  const say = flip(k, ['mid ?', ...ROUNDS.map((r) => `${r.mid}: ${nights(r.mid)} nights`), 'answer 6'], 1.5, C.cream);
  say.g.position.z = 0.58;
  board.g.add(say.g);
  const crown = k.tag('smallest that works', 1.45, C.sage);
  crown.position.set(AX(6) + 1.2, 7.6, 0.4);
  const alone = k.mob(k.rounded(0.34, 0.34, 0.34, 0.1), 16, false);
  g.add(a.g, lowG, high.g, board.g, crown, alone.m);
  return {
    from: 98, to: 148, g,
    focus: (t) => {
      const r = [...ROUNDS].reverse().find((q) => t >= q.loop);
      if (r && t < 139) return t < r.at ? null : t < r.move ? [AX(r.mid), 1.5, 1] : r.mid === 5 ? [AX(6), 0.5, 2.6] : [AX(r.mid), 3.4, 0.6];
      return track(t, [[102.4, [AX(4), 0.6, 2.8]], [103.6, null], [139.4, [AX(6), 1.5, 1]], [141, null]]);
    },
    update(t) {
      const now = range(t), cur = [...ROUNDS].reverse().find((r) => t >= r.at), done = t >= 139;
      const colOf = (v: number) => { const r = ROUNDS.find((q) => q.mid === v); return r ? outBack(seg(t, r.ask + 0.2, r.ask + 0.8)) : 0; };
      const goneAt = (v: number) => { for (let n = 0; n < 4; n++) if (v < LOW[n + 1]! || v > HIGH[n + 1]!) return ROUNDS[n]!.move; return Infinity; };
      a.render(t, 98.8, {
        col: (v) => colOf(v),
        tint: (v) => {
          const out = smooth(seg(t, goneAt(v) + 0.1, goneAt(v) + 0.7));
          if (out > 0) return [C.stone, out * 0.9];
          const r = ROUNDS.find((q) => q.mid === v);
          if (v === 6 && done) return [C.sage, 1];
          if (r && t >= r.ask + 0.6) return [nights(v) <= 3 ? C.sage : C.rust, smooth(seg(t, r.ask + 0.6, r.ask + 0.9))];
          return [C.ochre, r ? smooth(seg(t, r.at, r.at + 0.3)) * 0.9 : 0.12];
        },
        lift: (v) => -0.22 * smooth(seg(t, goneAt(v) + 0.1, goneAt(v) + 0.8)) + (cur?.mid === v ? hold(t, cur.at, cur.move, 0.3) * 0.35 : 0) + (v === 6 ? outBack(seg(t, 139.4, 140)) * 0.5 : 0),
      });
      const lx = keys(t, [[0, AX(4)], [ROUNDS[2]!.move, AX(6)]], 0.8);
      pop(lowG, t, 102.4);
      lowG.position.set(lx, 0, 2.5 + Math.sin(t * 3) * 0.1);
      const hx = keys(t, [[0, AX(16)], ...ROUNDS.filter((r) => r.mid !== 5).map((r) => [r.move, AX(r.mid)] as const)], 0.8);
      const top = keys(t, [[0, 2.5], ...ROUNDS.filter((r) => r.mid !== 5).map((r) => [r.move, 2.75 + nights(r.mid) * UNIT] as const)], 0.8);
      pop(high.g, t, 102.7, 139.2);
      high.to(hx, top + Math.sin(t * 3) * 0.1, 0.2);
      pop(board.g, t, 104.6);
      board.g.position.set(AX(keys(t, [[0, 13.6], [120.8, 12.6]], 1)), 6.6 + Math.sin(t * 1.4) * 0.08, -1.6);
      say.show(done ? 'answer 6' : cur && t >= cur.ask + 0.7 ? `${cur.mid}: ${nights(cur.mid)} nights` : 'mid ?');
      board.mat.color.copy(col(C.plum)).lerp(col(C.sage), smooth(seg(t, 139, 139.5)));
      pop(crown, t, 140.4, 147.4);
      // clay crumbs dance around the answer
      for (let i = 0; i < 16; i++) {
        const p = seg(t, 139.6 + (i % 4) * 0.1, 140.4), w = i * 0.393 + t * 0.7;
        alone.put(i, AX(6) + Math.cos(w) * 1.7 * p, 2 + (i % 5) * 0.75 + Math.sin(t * 2 + i) * 0.2, Math.sin(w) * 1.7 * p, p * (1 - seg(t, 147, 147.6)), undefined, K.copy(col([C.ochre, C.sage, C.rust, C.teal][i % 4]!)));
      }
      alone.flush();
    },
  };
}

/* ---------- 5 · a million possible answers ---------- */
const SECRET = 271828;
const HUNT = (() => {
  let low = 1, high = 1000000, t = 154.4;
  const list: { at: number; left: number; low: number; high: number; up: boolean }[] = [];
  while (low < high) {
    const mid = Math.floor((low + high) / 2), up = mid < SECRET;
    if (up) low = mid + 1; else high = mid;
    list.push({ at: t, left: high - low + 1, low, high, up });
    t += Math.max(0.42, 1.1 - list.length * 0.09);
  }
  return list;
})();
const HUNT_END = HUNT[HUNT.length - 1]!.at + 0.6;
function million(k: Kit): Beat {
  const g = new THREE.Group(), R = 8, W = 16;
  const f = grid(k, R, W, { pitch: 1.12, depth: 0.7 });
  f.g.position.z = 0;
  g.add(f.g);
  const board = k.block(8.6, 2.2, 1.1, C.teal), left = flip(k, ['1000000', ...HUNT.map((h) => String(h.left))], 1.9, C.cream);
  left.g.position.z = 0.62;
  board.g.add(left.g);
  const unit = k.tag('possible answers left', 1.2, C.teal);
  unit.position.set(0, 3.4, -4.6);
  const beads = k.mob(k.geo('bead', () => new THREE.SphereGeometry(0.36, 18, 14)), 20);
  const verdict = k.plaque('O(log n)', 'halve it each time', C.sage);
  verdict.rotation.y = -0.08;
  const uses = (['text size', 'video quality', 'bug hunt'] as const).map((s, i) => { const b = k.block(5.4, 1.7, 1.4, [C.ochre, C.plum, C.rust][i]!, s, 1.35, i ? C.cream : C.ink); g.add(b.g); return b.g; });
  g.add(board.g, unit, beads.m, verdict);
  /** Tiles are the numbers 1 to a million, 7812.5 each, read like a page. */
  const lowHigh = (t: number) => { const i = stepAt(t, HUNT.map((h) => h.at)); return i < 0 ? { low: 1, high: 1000000 } : HUNT[i]!; };
  const spot = Math.floor((SECRET - 1) / 7812.5), sp = f.at(Math.floor(spot / W), spot % W);
  return {
    from: 148, to: 182, g,
    focus: (t) => track(t, [[151.8, [0, 5.5, -4]], [153, null], [HUNT[0]!.at, [sp[0], 1, sp[2]]], [HUNT_END, null], [HUNT_END + 0.2, [sp[0], 1, sp[2]]], [HUNT_END + 2, null]]),
    update(t) {
      const n = stepAt(t, HUNT.map((h) => h.at)), a = lowHigh(t), prev = n > 0 ? HUNT[n - 1]! : { low: 1, high: 1000000 }, p = n < 0 ? 1 : smooth(seg(t, HUNT[n]!.at, HUNT[n]!.at + 0.35));
      const alive = (i: number, o: { low: number; high: number }) => (i + 1) * 7812.5 >= o.low && i * 7812.5 < o.high ? 1 : 0;
      const away = smooth(seg(t, 169.6, 170.6));
      f.render((r, c) => {
        const i = r * W + c, on = lerp(alive(i, prev), alive(i, a), p), me = i === spot ? smooth(seg(t, HUNT[6]!.at, HUNT[6]!.at + 0.4)) : 0;
        return { show: outBack(seg(t, 148.4 + (r + c) * 0.05, 149 + (r + c) * 0.05)) * lerp(0.42, 1, on), tint: me ? [C.sage, me] : [C.ochre, on * 0.85], base: C.stone, lift: on * 0.3 + Math.sin(t * 1.7 - c * 0.4 - r * 0.4) * 0.06 + me * (0.8 + Math.sin(t * 5) * 0.12) };
      });
      f.g.position.y = -away * 3;
      pop(board.g, t, 151.6, 170.4);
      board.g.position.set(0, 5.5 + Math.sin(t * 1.5) * 0.08, -4.6);
      left.show(String(n < 0 ? 1000000 : HUNT[n]!.left));
      pop(unit, t, 152.2, 156);
      for (let i = 0; i < 20; i++) {
        const h = HUNT[i], q = h ? outBack(seg(t, h.at, h.at + 0.4)) : 0;
        beads.put(i, (i - 9.5) * 0.92, 0.4 + (1 - q) * 1.5, 5.7, q * (1 - away), undefined, K.copy(col(h?.up ? C.teal : C.rust)));
      }
      beads.flush();
      verdict.visible = t > 170.2;
      verdict.position.set(0, lerp(13, 0, bounce(seg(t, 170.2, 171))), -1.4);
      uses.forEach((u, i) => { pop(u, t, 173.2 + i * 0.9); u.position.set((i - 1) * 6.1, 0.95 + Math.sin(t * 1.8 + i) * 0.08, 4.4); });
    },
  };
}

/* ---------- the monitor ---------- */
const packSteps = (r: ReturnType<typeof packTimes>): Step[] => r.flatMap((p): Step[] => {
  const w = (used: number, count: number): Watch => [['gb', String(p.gb)], ['used', String(used)], ['count', String(count)]];
  return [...(p.open === null ? [] : [{ at: p.open, line: 7, watch: w(p.before, p.night) }]), { at: p.at, line: 9, watch: w(p.used, p.night) }];
});
const lh = (low: number, high: number, mid?: number): Watch => [['low', String(low)], ['high', String(high)], ...(mid ? [['mid', String(mid)] as [string, string]] : [])];

const program: Program[] = [
  {
    from: 0, to: 26, file: 'text_size.py',
    code: ['word = "hello"', 'wide = 28', '', 'def fits(size):', '    return len(word) * size <= wide', '', 'for size in range(1, 9):', '    print(size, fits(size))'],
    typing: [{ from: 4.9, to: 7.8, a: 1, b: 8 }],
    steps: [
      { at: 8, line: 1, watch: [['word', 'hello']] },
      { at: 9.2, line: 2, watch: [['word', 'hello'], ['wide', '28']] },
      ...SIZES.map((s, i): Step => ({ at: TRY[i]!, line: 8, out: `${s} ${fits(s) ? 'True' : 'False'}`, watch: [['size', String(s)], ['needs', String(5 * s)], ['wide', '28']] })),
    ],
  },
  {
    from: 26, to: 66, file: 'backup.py',
    code: ['albums = [3, 2, 2, 4, 1, 4]  # GB', '', 'def nights(limit):', '    count, used = 1, 0', '    for gb in albums:', '        if used + gb > limit:', '            count += 1', '            used = 0', '        used += gb', '    return count'],
    typing: [{ from: 26.2, to: 27.6, a: 1, b: 1 }, { from: 30, to: 32.8, a: 3, b: 10 }],
    steps: [
      { at: 27.8, line: 1, watch: [['albums', '6']] },
      { at: 33.4, line: 0, in: 'nights(10)', watch: [['limit', '10']] },
      { at: 34.4, line: 4, watch: [['limit', '10'], ['used', '0'], ['count', '1']] },
      ...packSteps(RUN10),
      { at: 43.8, line: 10, out: '2', watch: [['limit', '10'], ['count', '2']] },
      { at: 46.8, line: 0, in: 'nights(5)', watch: [['limit', '5']] },
      { at: 47.7, line: 4, watch: [['limit', '5'], ['used', '0'], ['count', '1']] },
      ...packSteps(RUN5),
      { at: 59.6, line: 10, out: '4', watch: [['limit', '5'], ['count', '4']] },
    ],
  },
  {
    from: 66, to: 98, file: 'every_limit.py',
    code: ['from backup import albums, nights', '', 'low = max(albums)   # biggest album', 'high = sum(albums)  # all at once', '', 'for limit in range(low, high + 1):', '    ok = nights(limit) <= 3', '    word = "yes" if ok else "no"', '    print(limit, word)'],
    typing: [{ from: 66.2, to: 70.2, a: 1, b: 9 }],
    steps: [
      { at: 70.6, line: 3, watch: [['low', '4']] },
      { at: 73, line: 4, watch: [['low', '4'], ['high', '16']] },
      ...LIMITS.map((v, i): Step => ({ at: ASK[i]!, line: 9, out: `${v} ${nights(v) <= 3 ? 'yes' : 'no'}`, watch: [['limit', String(v)], ['nights', String(nights(v))]] })),
    ],
  },
  {
    from: 98, to: 148, file: 'smallest.py',
    code: ['from backup import albums, nights', '', 'low, high = max(albums), sum(albums)', 'checks = 0', 'while low < high:', '    mid = (low + high) // 2', '    checks += 1', '    if nights(mid) <= 3:', '        high = mid     # works', '    else:', '        low = mid + 1  # too small', 'print(low, "in", checks, "checks")'],
    typing: [{ from: 98.2, to: 102, a: 1, b: 12 }],
    steps: [
      { at: 102.4, line: 3, watch: lh(4, 16) },
      ...ROUNDS.flatMap((r, i): Step[] => [
        { at: r.loop, line: 5, watch: lh(LOW[i]!, HIGH[i]!) },
        { at: r.at, line: 6, watch: lh(LOW[i]!, HIGH[i]!, r.mid) },
        { at: r.ask, line: 8, watch: [['mid', String(r.mid)], ['nights', String(nights(r.mid))]] },
        { at: r.move, line: r.mid === 5 ? 11 : 9, watch: lh(LOW[i + 1]!, HIGH[i + 1]!, r.mid) },
      ]),
      { at: 138.2, line: 5, watch: lh(6, 6) },
      { at: 139.4, line: 12, out: '6 in 4 checks', watch: [['low', '6'], ['checks', '4']] },
    ],
  },
  {
    from: 148, to: 182, file: 'million.py',
    code: ['secret = 271_828', 'low, high, checks = 1, 1_000_000, 0', '', 'while low < high:', '    mid = (low + high) // 2', '    checks += 1', '    if mid >= secret:', '        high = mid', '    else:', '        low = mid + 1', '', 'print(low, "in", checks, "checks")'],
    typing: [{ from: 148.2, to: 151.4, a: 1, b: 12 }],
    steps: [
      { at: 151.8, line: 2, watch: [['left', '1000000'], ['checks', '0']] },
      ...HUNT.map((h, i): Step => ({ at: h.at, line: h.up ? 10 : 8, watch: [['left', String(h.left)], ['checks', String(i + 1)]] })),
      { at: HUNT_END + 0.2, line: 12, out: `271828 in ${HUNT.length} checks`, watch: [['left', '1'], ['checks', String(HUNT.length)]] },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 25.6, 'Biggest text that fits'],
    [26.4, 65.6, 'One limit: enough or not?'],
    [66.4, 97.6, 'No, no, yes, yes, yes'],
    [98.4, 147.6, 'Cut the answers in half'],
    [148.4, 181.4, 'A million answers'],
  ],
  captions: [
    [4.8, 10.2, 'How big can text get and still [s:fit] the screen?'],
    [10.6, 16.2, 'Just try: size 1 fits, size 2 fits...'],
    [16.4, 20.6, 'Size 6 [r:spills over]. So do 7 and 8.'],
    [20.8, 25.6, 'One [p:border] splits yes from no. Can we jump to it?'],
    [26.4, 30.6, '[o:Six photo albums] wait for a nightly backup.'],
    [30.8, 34.2, 'Each night can copy only so many GB.'],
    [34.4, 38.8, 'Limit 10: fill night 1, album by album.'],
    [39, 43.6, 'The next album does not fit? [t:New night.]'],
    [43.8, 46.4, 'Done in [s:2 nights].'],
    [46.6, 53, 'Now a smaller limit: only 5 GB a night.'],
    [53.2, 59.4, 'Less room, so more nights...'],
    [59.6, 65.6, '4 nights. But it must be done in [r:3]!'],
    [66.4, 70.4, 'So what is the [s:smallest] limit that works?'],
    [70.6, 72.8, 'At least 4: the biggest album.'],
    [73, 77.6, 'At most 16: everything in one night.'],
    [78, 84.6, 'Ask every limit: done within [p:3 nights]?'],
    [84.8, 90, 'A bigger limit can only help...'],
    [90.2, 93.2, '...so after one [s:yes], all the rest are yes.'],
    [93.4, 97.6, 'The first yes is 6. But 13 checks is slow.'],
    [98.4, 102.2, 'Remember guessing a number by halves?'],
    [102.4, 106.2, 'The answer hides between [t:low] and [r:high].'],
    [106.4, 111.8, 'Try the middle: 10 GB needs 2 nights. [s:Works!]'],
    [112, 116.4, 'So anything above 10 is [r:gone]. Keep 10 itself.'],
    [116.6, 123.2, 'Middle is 7: 3 nights. [s:Works.] High moves in.'],
    [123.4, 128.8, 'Middle is 5: 4 nights. [r:Too small.]'],
    [129, 132.6, 'So 5 and below are out: low jumps to 6.'],
    [132.8, 138, 'Middle is 6: 3 nights. [s:Works!]'],
    [138.2, 142.4, 'Low meets high. The answer is [s:6 GB].'],
    [142.6, 147.6, '4 checks instead of 13. No list was needed!'],
    [148.4, 154.2, 'Now picture a [t:million] possible answers.'],
    [154.4, 159.2, 'Each check throws [r:half] of them away.'],
    [159.4, 165, 'A million, half a million, a quarter...'],
    [165.2, 169.8, 'Only [s:20 checks], and one answer is left.'],
    [170, 173, 'Double the answers? Just [s:one more check].'],
    [173.2, 177.4, 'Yes on one side, no on the other? Try this.'],
    [177.6, 181.4, 'Next: data that [t:branches], like a tree.'],
  ],
  shots: [
    [0, 0, 0, 4.2, 1, 20, 12, 35, 1.1],
    [4.4, 0, 0, 4.2, 1, 14, 14, 37, 1.1],
    [14, 0, 0, 4.2, 1, -6, 16, 36, 1.1],
    [21, 0, 0, 4, 1.2, -14, 18, 35, 1.1],
    [25.5, 0, 0, 4, 1.2, 4, 16, 37, 1.1],
    [28, 1, 0, 3.8, 1, 20, 17, 38, 1.08],
    [36, 1, 0, 3.8, 1, 8, 15, 36, 1.08],
    [46, 1, 0, 3.8, 1, -8, 18, 37, 1.08],
    [56, 1, 0, 3.8, 1, -16, 15, 36, 1.08],
    [65, 1, 0, 3.8, 1, 6, 17, 38, 1.08],
    [68.4, 2, 0, 3.6, 0, 18, 18, 40],
    [78, 2, 0, 4, 0, 8, 13, 40],
    [90, 2, 0, 4, 0, -10, 14, 40],
    [97.4, 2, 0, 4, 0, 6, 17, 40],
    [100.6, 3, 0, 3.8, 0.6, 14, 17, 41],
    [112, 3, 0, 3.8, 0.6, 0, 15, 41],
    [122, 3, -0.2, 3.8, 0.6, -10, 17, 40],
    [134, 3, -0.8, 3.8, 0.6, -2, 15, 38],
    [141, 3, -1.2, 3.8, 0.4, 9, 14, 37],
    [147.4, 3, 0, 3.8, 0.6, 16, 18, 39],
    [150.6, 4, 0, 2.6, 0, 13, 27, 41, 1.04],
    [159, 4, 0, 2.6, 0, 2, 24, 39, 1.04],
    [169, 4, 0, 2.6, 0, -11, 25, 40, 1.04],
    [173, 4, 0, 3.2, 0.6, -6, 15, 37],
    [182, 4, 0, 3.2, 0.6, 12, 17, 38],
  ],
  build: (ctx) => playBeats(ctx, [screenFit, backup, pattern, halve, million]),
};
