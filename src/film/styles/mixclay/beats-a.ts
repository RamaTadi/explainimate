import * as THREE from 'three';
import { bounce, C, clamp, CLAYS, hold, lerp, outBack, outCubic, rnd, seg, smooth } from './ease';
import { arc, col, hop, link, pop, type Kit, type V3 } from './kit';
import { PUSH_AT, PUSH_COST } from './program';

/** One stop on the tabletop. `update` sets every animated property from t alone; `focus` is the spot the running line acts on. */
export interface Beat { from: number; to: number; g: THREE.Group; update: (t: number) => void; focus: (t: number) => V3 | null }

const K = new THREE.Color();
/** The last entry of a [time, point] list that has started. */
export const track = (t: number, list: [number, V3 | null][]) => {
  let v: V3 | null = null;
  for (const [a, p] of list) if (t >= a) v = p;
  return v;
};

/** Small drawings carved into app icons, on a 100 x 100 grid. */
const DOODLES: number[][][] = [
  [[50, 22, 38, 26, 34, 38, 39, 49, 50, 53, 61, 49, 66, 38, 62, 26, 50, 22], [20, 82, 26, 66, 40, 59, 60, 59, 74, 66, 80, 82]],
  [[24, 40, 58, 38, 76, 50, 74, 68, 56, 78, 36, 76], [40, 24, 22, 40, 40, 56]],
  [[50, 84, 30, 54, 28, 36, 38, 22, 50, 18, 62, 22, 72, 36, 70, 54, 50, 84], [50, 34, 44, 40, 50, 46, 56, 40, 50, 34]],
];

/* ============ 0 · hook: a phone whose apps turn into data structures ============ */
export function hook(k: Kit): Beat {
  const g = new THREE.Group();
  const phone = new THREE.Group();
  phone.add(k.box(5.2, 9, 0.8, C.deep, 0.38));
  const screen = k.box(4.6, 8.2, 0.16, C.paper, 0.08);
  screen.position.z = 0.4;
  phone.add(screen);
  phone.position.set(-6.8, 4.45, -0.6);
  phone.rotation.set(-0.2, 0.26, 0);
  phone.updateMatrix();
  g.add(phone);

  const spot = (i: number): V3 => [((i % 3) - 1) * 1.4, 2.9 - Math.floor(i / 3) * 1.46, 0.62];
  const heroes = [4, 6, 11];
  const heroCol = [C.teal, C.ochre, C.sage];
  const icons = Array.from({ length: 15 }, (_, i) => {
    const h = heroes.indexOf(i);
    const m = k.box(1.12, 1.12, 0.42, h < 0 ? [C.blush, C.stone, C.rust, C.plum, C.blush][i % 5]! : heroCol[h]!, 0.2);
    if (h < 0) { phone.add(m); return m; }
    g.add(m);
    for (const s of DOODLES[h]!) {
      const pts = [];
      for (let j = 0; j < s.length; j += 2) pts.push(new THREE.Vector3((s[j]! - 50) * 0.0095, (50 - s[j + 1]!) * 0.0095, 0.25));
      const line = new THREE.Mesh(k.own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.045, 6)), k.mat(C.ink));
      m.add(line);
    }
    return m;
  });

  const px = [-0.6, 5.7, 12];
  const at = [4.9, 7.6, 10.2];
  const pads = px.map((x) => { const m = k.box(5.4, 0.5, 4.6, C.cream, 0.24); m.position.set(x, 0.24, 0); g.add(m); return m; });
  const tags = ['contacts', 'undo', 'maps'].map((n, i) => { const l = k.tag(n, 1.5, heroCol[i]); l.position.set(px[i]!, 0.35, 4.5); g.add(l); return l; });

  const drawers = Array.from({ length: 12 }, (_, i) => {
    const b = k.block(1.14, 1.14, 1.14, i === 6 ? C.ochre : C.teal, i === 6 ? 'mia' : undefined, 0.85);
    g.add(b.g);
    return b.g;
  });
  const plates = ['type', 'bold'].map((s, i) => { const b = k.block(3.8, 1.3, 3, [C.plum, C.ochre][i]!, s, 1.15, i ? C.ink : C.cream); g.add(b.g); return b.g; });
  const gp = ([[-1.8, 1.3, 0.9], [-1, 3.8, -0.6], [0.3, 1.9, 0.4], [1.1, 4.5, -0.4], [2, 2.3, 0.7]] as V3[]).map((v) => new THREE.Vector3(v[0] + px[2]!, v[1], v[2]));
  const ge = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4]] as const;
  const balls = gp.map((p) => { const m = k.ball(0.55, C.stone); m.position.copy(p); g.add(m); return m; });
  const rod = k.geo('rod.12', () => new THREE.CylinderGeometry(0.12, 0.12, 1, 10));
  const wires = ge.map(() => { const m = k.mesh(rod, C.cream); g.add(m); return m; });
  const v = new THREE.Vector3();

  return {
    from: 0, to: 15, g,
    focus: (t) => track(t, [[5.6, [px[0]!, 4, 0.6]], [6.3, [px[0]! + 0.6, 2.3, 2.2]], [7, null], [8.2, [px[1]!, 2.6, 1.4]], [9.2, [px[1]! + 1.2, 4.6, 1]], [9.9, null], [11, [px[2]! - 1.8, 1.4, 1.4]], [11.8, [px[2]! + 0.3, 2, 1]], [14.2, null]]),
    update(t) {
      phone.position.y = 4.45 + Math.sin(t * 1.1) * 0.05;
      phone.updateMatrix();
      icons.forEach((m, i) => {
        const h = heroes.indexOf(i);
        const wob = Math.sin(t * 1.9 + i * 0.8) * 0.07;
        const s = spot(i);
        const show = outBack(seg(t, -0.6 + i * 0.05, 0.1 + i * 0.05));
        if (h < 0) { m.position.set(s[0], s[1], s[2] + wob); m.scale.setScalar(show); return; }
        const a = at[h]!;
        v.set(s[0], s[1], s[2] + wob + 0.7 * smooth(seg(t, a - 0.6, a))).applyMatrix4(phone.matrix);
        const p = smooth(seg(t, a, a + 1.1));
        hop(m, [v.x, v.y, v.z], [px[h]!, 0.7, 0], p, 2.8);
        m.rotation.set(lerp(-0.2, Math.PI * 2, p), lerp(0.26, 0, p), 0);
        m.scale.setScalar(Math.max(0.001, show * (1 + 0.7 * Math.sin(Math.PI * p) + 0.22 * hold(t, a - 0.6, a + 0.1, 0.3)) * (1 - seg(t, a + 1.05, a + 1.35))));
      });
      pads.forEach((m, i) => pop(m, t, at[i]! + 0.3));
      tags.forEach((m, i) => pop(m, t, at[i]! + 1.2));
      drawers.forEach((m, i) => {
        pop(m, t, 5.6 + i * 0.05);
        const out = i === 6 ? smooth(seg(t, 6.3, 7)) * (0.85 + 0.15 * Math.sin(t * 2)) : 0;
        m.position.set(px[0]! + ((i % 4) - 1.5) * 1.22, 1.1 + Math.floor(i / 4) * 1.22, -0.4 + out * 1.5);
      });
      plates.forEach((m, i) => {
        const a = 8.2 + i * 0.4;
        m.visible = t > a;
        const lift = i ? smooth(seg(t, 9.2, 10)) * (0.92 + 0.08 * Math.sin(t * 1.8)) : 0;
        m.position.set(px[1]! + lift * 0.9, lerp(9, 1.16 + i * 1.4, bounce(seg(t, a, a + 0.5))) + lift * 1.8, 0);
        m.rotation.z = -lift * 0.2;
      });
      balls.forEach((m, i) => {
        pop(m, t, 11 + i * 0.1);
        const r = [0, 2, 4, 3].indexOf(i);
        m.material.color.copy(col(C.stone)).lerp(col(C.rust), r < 0 ? 0 : seg(t, 11.8 + r * 0.5, 12.1 + r * 0.5));
      });
      wires.forEach((m, i) => {
        link(m, gp[ge[i]![0]]!, gp[ge[i]![1]]!, outCubic(seg(t, 11.2 + i * 0.08, 11.7 + i * 0.08)));
        const r = [1, 4, 5].indexOf(i);
        m.material.color.copy(col(C.cream)).lerp(col(C.rust), r < 0 ? 0 : seg(t, 12 + r * 0.5, 12.4 + r * 0.5));
      });
    },
  };
}

/* ============ 1 · RAM ============ */
export function ram(k: Kit): Beat {
  const g = new THREE.Group();
  const N = 16, ROWS = 8, PITCH = 1.72;
  const X = (i: number) => (i - 7.5) * PITCH;
  const slabs = k.mob(k.rounded(1.56, 1.6, 1.56, 0.26), N * ROWS);
  g.add(slabs.m);
  const rail = k.box(N * PITCH + 0.5, 1.1, 2, C.deep, 0.24);
  g.add(rail);
  const addr = Array.from({ length: N }, (_, i) => {
    const h = new THREE.Group();
    h.add(k.text(`$${i}`, 1.05, C.cream));
    h.position.set(X(i), 0.6, 1.1);
    g.add(h);
    return h;
  });
  // the byte that opens up: letter "a" = 01100001
  const A = 2;
  const letter = k.block(1.25, 1.25, 1.25, C.ochre, 'a', 1.35);
  g.add(letter.g);
  const bits = [...'01100001'].map((b) => {
    const o = k.block(1.24, 1.24, 1.24, b === '1' ? C.ochre : C.cream, b, 1.15);
    g.add(o.g);
    return o.g;
  });
  const byteTag = k.tag('1 byte = 8 bits', 1.5, C.ochre);
  g.add(byteTag);
  const ints = [1000, 7].map((n, j) => {
    const b = k.block(PITCH * 4 - 0.2, 1.4, 1.5, [C.teal, C.rust][j]!, String(n), 1.35, C.cream);
    g.add(b.g);
    return { g: b.g, x: X(4 + j * 4 + 1.5), at: [30.9, 33.8][j]!, c: [C.teal, C.rust][j]! };
  });
  const four = k.tag('4 bytes', 1.5, C.teal);
  four.position.set(ints[0]!.x, 5.7, 0);
  const jump = k.tube(arc([ints[0]!.x, 4.4, 0], [ints[1]!.x, 4.9, 0], 2.8), C.plum, 0.13);
  const plus = k.tag('+4', 1.6, C.plum);
  plus.position.set((ints[0]!.x + ints[1]!.x) / 2, 7.4, 0);
  g.add(four, jump.mesh, jump.tip, plus);

  return {
    from: 15, to: 40, g,
    focus: (t) => track(t, [[16.2, [X(0), 2.4, 0.8]], [17.6, [X(clamp((t - 17.6) / 0.16, 0, 15)), 1.2, 1.1]], [20.6, null], [22, [X(A), 3.4, 0.6]], [23.8, [X(A) + 1.6, 6.9, 1]], [27.6, null], [30.2, null], [30.9, [X(4), 3.6, 0.8]], [33.2, null], [33.8, [X(8), 3.6, 0.8]], [36.4, null]]),
    update(t) {
      const lift = hold(t, 23.4, 28.8, 0.8);
      rail.position.y = lerp(-0.8, 0.54, smooth(seg(t, 13.8, 15)));
      for (let r = 0; r < ROWS; r++) for (let i = 0; i < N; i++) {
        const a = r === 0 ? 15 + i * 0.09 : 35.6 + r * 0.14 + i * 0.03;
        const p = outBack(seg(t, a, a + 0.7));
        const breathe = Math.sin(t * 1.5 - i * 0.45 - r * 0.6) * 0.05;
        K.copy(col(C.blush)).lerp(col(C.cream), 0.35 + 0.25 * rnd(i + r * 31));
        if (r === 0) {
          const n = ints[Math.floor((i - 4) / 4)];
          if (n) K.lerp(col(n.c), 0.55 * seg(t, n.at + 0.4 + ((i - 4) % 4) * 0.1, n.at + 0.7 + ((i - 4) % 4) * 0.1));
          if (i === A) K.lerp(col(C.ochre), 0.7 * seg(t, 22.4, 22.8));
          K.lerp(col(C.plum), hold(t, 17.4 + i * 0.16, 18.2 + i * 0.16, 0.3) * 0.85);
        } else {
          const tab = Math.floor(i / 4) + r * 7;
          K.lerp(col(CLAYS[tab % 5]!), smooth(seg(t, 36.6 + rnd(tab) * 2.2, 37 + rnd(tab) * 2.2)));
        }
        slabs.put(r * N + i, X(i), -0.95 + p * 1.75 + breathe + (r === 0 ? 1.05 : 0), -r * 2.05, p > 0 ? 1 : 0.001, undefined, K);
      }
      slabs.flush();
      addr.forEach((o, i) => pop(o, t, 17.4 + i * 0.16));
      letter.g.visible = t > 22;
      letter.g.position.set(X(A), lerp(11, 3.26, bounce(seg(t, 22, 22.7))) + lift * 1.1, 0);
      bits.forEach((o, i) => {
        const p = outBack(seg(t, 23.8 + i * 0.16, 24.6 + i * 0.16)) * (1 - smooth(seg(t, 27.9, 28.6)));
        o.visible = p > 0.01;
        o.scale.setScalar(Math.max(p, 0.001));
        o.position.set(lerp(X(A), X(A) + (i - 2.5) * 1.42, p), lerp(4.3, 7.1, p) + Math.sin(t * 2 + i * 0.7) * 0.07, 0.6);
        o.rotation.y = (1 - clamp(p)) * 3;
      });
      byteTag.position.set(X(A) + 6.4, 4.75, 0.6);
      pop(byteTag, t, 25.6, 28.4);
      ints.forEach((n) => {
        n.g.visible = t > n.at;
        n.g.position.set(n.x, lerp(13, 3.35, bounce(seg(t, n.at, n.at + 0.7))), 0);
      });
      pop(four, t, 31.8, 34.2);
      jump.draw(smooth(seg(t, 34.5, 35.3)));
      pop(plus, t, 35);
    },
  };
}

/* ============ 2 · arrays ============ */
export function arrays(k: Kit): Beat {
  const g = new THREE.Group();
  const vals = [5, 2, 9, 4, 7, 1, 8, 3];
  const X = (i: number) => (i - 3.5) * 2.2;
  const row = new THREE.Group();
  g.add(row);
  const shelf = k.box(8 * 2.2 + 0.5, 1.3, 2.6, C.deep, 0.28);
  row.add(shelf);
  const cells = vals.map((v, i) => {
    const b = k.block(2.02, 2.02, 2.02, C.ochre, String(v), 2);
    const idx = new THREE.Group();
    idx.add(k.text(String(i), 1.35, C.cream));
    idx.position.set(X(i), 0.66, 1.4);
    const ad = new THREE.Group();
    ad.add(k.text(`$${100 + i * 4}`, 1.05, '#7f3f72'));
    ad.position.set(X(i), 0.34, 3);
    ad.rotation.x = -0.7;
    row.add(b.g, idx, ad);
    return { ...b, idx, ad };
  });
  const jumps = [{ i: 5, at: 48, sum: '100 + 5×4 = $120' }, { i: 2, at: 52.5, sum: '100 + 2×4 = $108' }].map((j) => {
    const tb = k.tube(arc([X(0), 3.6, 0], [X(j.i), 5.1, 0], j.i === 5 ? 3.6 : 2.8), C.rust, 0.15);
    const l = k.tag(j.sum, 1.55, C.plum);
    l.position.set(j.i === 5 ? 0.6 : 0.4, 8.6, 0);
    row.add(tb.mesh, tb.tip, l);
    return { ...j, tb, l };
  });

  // a photo: 18 x 11 pixels, a sun setting over hills
  const W = 18, H = 11, PX = 0.92;
  const wall = k.mob(k.rounded(0.84, 0.84, 0.84, 0.18), W * H);
  g.add(wall.m);
  const pixel = (r: number, c: number) => {
    const sun = Math.hypot(c - 12, r - 4.6);
    const hill1 = 7.2 - 2.4 * Math.exp(-(((c - 4) / 3) ** 2));
    const hill2 = 8.6 - 1.6 * Math.exp(-(((c - 13) / 4) ** 2));
    if (r >= hill2) return '#6fa06a';
    if (r >= hill1) return '#b06aa4';
    if (sun < 2.3) return '#ffdf8a';
    return ['#4fb0ad', '#74c2b4', '#a9d0b4', '#ecdcae', '#ffcf9a', '#ffb07c', '#ff946a', '#f57f58'][Math.min(7, r)]!;
  };
  const wx = (c: number) => (c - (W - 1) / 2) * PX;
  const wy = (r: number) => 0.6 + (H - 1 - r) * PX;
  const PICK = 137, pc = PICK % W, pr = Math.floor(PICK / W);
  const pickTag = k.tag('pixel 137', 1.55, C.rust);
  pickTag.position.set(wx(pc) + 0.2, wy(pr) - 1.75, 2.4);
  const verdict = k.plaque('O(1)', 'constant time', C.sage);
  verdict.position.set(wx(1.6), 0, 3.4);
  verdict.rotation.y = 0.18;
  g.add(pickTag, verdict);

  return {
    from: 40, to: 65, g,
    focus: (t) => track(t, [[41, [X(0), 3.5, 0.8]], [44.4, null], [47.4, [X(5), 1, 1.5]], [49.1, [X(5) - 0.8, 4, 1]], [51.1, null], [52.1, [X(2), 1, 1.5]], [53.5, [X(2) - 0.8, 4, 1]], [54.8, null], [56.2, [wx(0), wy(3), 0]], [59.6, null], [60.4, [wx(pc) - 0.4, wy(pr), 1.6]], [64.2, null]]),
    update(t) {
      const gone = smooth(seg(t, 54.8, 56));
      row.position.y = -gone * 10;
      row.visible = gone < 1;
      shelf.position.y = lerp(-0.8, 0.64, smooth(seg(t, 38.9, 40.2)));
      cells.forEach((c, i) => {
        const a = 40.6 + i * 0.27;
        c.g.visible = t > a;
        const chosen = jumps.reduce((m, j) => Math.max(m, j.i === i ? hold(t, j.at + 0.8, j.at + (j.i === 5 ? 3.3 : 2.3), 0.35) : 0), 0);
        const roll = Math.sin(clamp((t - 44.2 - i * 0.12) / 0.6) * Math.PI) * 0.4;
        c.g.position.set(X(i), lerp(13, 2.36, bounce(seg(t, a, a + 0.75))) + chosen * 0.7 + roll, chosen * 0.4);
        c.mat.color.copy(col(C.ochre)).lerp(col(C.sage), chosen);
        pop(c.idx, t, 43.2 + i * 0.1);
        pop(c.ad, t, 44.8 + i * 0.1);
      });
      jumps.forEach((j) => {
        const end = j.at + (j.i === 5 ? 3.2 : 2.3);
        j.tb.draw(t > end ? 0 : smooth(seg(t, j.at + 0.2, j.at + 1)));
        pop(j.l, t, j.at - 0.4, end);
      });
      const pick = hold(t, 60.4, 66, 0.5);
      for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
        const a = 55.9 + c * 0.07 + (H - r) * 0.06;
        const p = outCubic(seg(t, a, a + 0.9));
        const me = r === pr && c === pc ? pick : 0;
        const wave = Math.sin(t * 1.7 - c * 0.5 + r * 0.3) * 0.09;
        K.set(pixel(r, c)).lerp(col(me ? C.ochre : C.cream), me ? me : pick * 0.12);
        wall.put(r * W + c, wx(c), lerp(-9, wy(r), p), -1 + wave + me * 2.2, p > 0 ? 1 + me * 0.4 : 0, undefined, K);
      }
      wall.show(t > 55.4);
      wall.flush();
      pop(pickTag, t, 60.8);
      pop(verdict, t, 61.8);
    },
  };
}

/* ============ 3 · dynamic arrays ============ */
export function growth(k: Kit): Beat {
  const g = new THREE.Group();
  const X = (i: number) => (i - 3.5) * 2.2;
  const zOld = 3, zNew = -1.9, Y = 1.6;
  const rowG = new THREE.Group();
  g.add(rowG);
  const tray = (i: number, z: number) => { const m = k.box(2.12, 0.55, 2.4, C.stone, 0.22); rowG.add(m); m.position.set(X(i), 0.2, z); return m; };
  const oldT = [0, 1, 2, 3].map((i) => tray(i, zOld));
  const newT = Array.from({ length: 8 }, (_, i) => tray(i, zNew));
  const items = [3, 8, 1, 6].map((v) => { const b = k.block(1.9, 1.9, 1.9, C.ochre, String(v), 1.85); rowG.add(b.g); return b; });
  const extra = k.block(1.9, 1.9, 1.9, C.teal, '9', 1.85, C.cream);
  rowG.add(extra.g);
  const full = k.tag('full!', 1.6, C.rust);
  full.position.set(X(4) + 0.6, 0.9, zOld + 0.8);
  const twice = k.tag('twice as big', 1.5, C.sage);
  twice.position.set(X(6), 0.7, zNew + 3.6);
  rowG.add(full, twice);

  const chart = new THREE.Group();
  g.add(chart);
  const U = 0.74;
  const bx = (i: number) => (i - 7.5) * 1.16;
  const bars = PUSH_COST.map((c, i) => {
    const h = c * U;
    const m = k.box(1, h, 1.4, c > 1 ? C.rust : C.sage, 0.2);
    chart.add(m);
    const l = c > 1 ? k.tag(String(c), 1.3) : null;
    if (l) { l.position.set(bx(i), h + 0.75, 0); chart.add(l); }
    return { m, l, h, at: PUSH_AT(i) };
  });
  const avg = k.box(19, 0.16, 0.3, C.teal, 0.07);
  chart.add(avg);
  const avgL = k.tag('average: about 2', 1.45, C.teal);
  avgL.position.set(bx(11.5), 0.5, 3.4);
  const verdict = k.plaque('O(1)', 'on average', C.sage);
  verdict.position.set(bx(12.6), 0, -4.6);
  verdict.rotation.y = 0.15;
  chart.add(avgL, verdict);

  return {
    from: 65, to: 90, g,
    focus(t) {
      if (t >= 81.4 && t < 85.9) { const i = clamp(Math.floor((t - 81.4) / 0.26), 0, 15); return [bx(i), bars[i]!.h + 0.1, 0.4]; }
      return track(t, [[65.7, [X(0), 0.6, zOld + 1]], [66.1, [X(0), 2.7, zOld + 0.6]], [67.6, null], [69.4, [X(4), 5.4, zOld]], [70, [X(3), 2.7, zOld + 0.6]], [71.7, null], [72.3, [X(0), 0.6, zNew + 0.8]], [73.6, [X(clamp(Math.floor((t - 73.6) / 0.88), 0, 3)), 2.8, zNew + 0.5]], [77.2, null], [77.8, [X(4), 2.8, zNew + 0.5]], [79.6, null]]);
    },
    update(t) {
      const gone = smooth(seg(t, 79.6, 80.8));
      rowG.position.y = -gone * 9;
      rowG.visible = gone < 1;
      const bump = hold(t, 70, 70.8, 0.3) + hold(t, 70.8, 71.5, 0.3);
      oldT.forEach((m, i) => {
        const p = outBack(seg(t, 64.7 + i * 0.13, 65.4 + i * 0.13)) * (1 - smooth(seg(t, 77.2, 78.2)));
        m.position.y = -1.1 + p * 1.35;
        m.material.color.copy(col(C.stone)).lerp(col(C.rust), bump);
      });
      newT.forEach((m, i) => {
        const p = outBack(seg(t, 72.2 + i * 0.12, 72.9 + i * 0.12));
        m.position.y = -1.1 + p * 1.35;
        m.material.color.copy(col(C.stone)).lerp(col(C.sage), 0.85);
      });
      items.forEach((b, i) => {
        const a = 66 + i * 0.35;
        b.g.visible = t > a;
        const h = smooth(seg(t, 73.6 + i * 0.88, 74.4 + i * 0.88));
        hop(b.g, [X(i), lerp(12, Y, bounce(seg(t, a, a + 0.7))), zOld], [X(i), Y, zNew], h, 3);
        b.g.rotation.x = -h * Math.PI * 2;
        b.g.position.x += Math.sin(t * 40) * 0.05 * bump;
      });
      // the new value arrives, bumps against the full row twice, waits, then drops into its slot
      const come = smooth(seg(t, 68.6, 69.7)), wait = smooth(seg(t, 71.6, 72.6));
      extra.g.visible = t > 68.6;
      hop(extra.g, [lerp(16, X(4) + 0.5 + 1.7 * wait, come) - bump * 0.4, 3.9 + 1.2 * wait + Math.sin(t * 2.2) * 0.14, zOld], [X(4), Y, zNew], smooth(seg(t, 77.8, 78.7)), 1.6);
      extra.mat.color.copy(col(C.teal)).lerp(col(C.rust), bump * 0.8);
      pop(full, t, 70.2, 71.9);
      pop(twice, t, 73, 76);
      chart.visible = t > 80.6;
      bars.forEach((b, i) => {
        const p = outBack(seg(t, b.at, b.at + 0.5)) * (1 + 0.04 * Math.sin(t * 3 - i * 0.5) * seg(t, 86, 87));
        b.m.visible = p > 0.001;
        b.m.scale.set(1, Math.max(0.001, p), 1);
        b.m.position.set(bx(i), (b.h * p) / 2, 0);
        if (b.l) pop(b.l, t, b.at + 0.3);
      });
      const w = smooth(seg(t, 85.9, 87));
      avg.visible = w > 0.01;
      avg.scale.x = Math.max(0.01, w);
      avg.position.set(-9.5 + w * 9.5, 2 * U, 0.95);
      pop(avgL, t, 86.6);
      pop(verdict, t, 87.2);
    },
  };
}
