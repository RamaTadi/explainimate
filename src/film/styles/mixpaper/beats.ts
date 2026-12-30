import * as THREE from 'three';
import { arc, bounce, C, clamp, col, hold, hop, Kit, lerp, MARKERS, outBack, outCubic, pop, rnd, seg, smooth, type V3 } from './kit';
import { C as PEN } from './pen';
import { BAR, BAR0, BFS, CITY, COST, DFS, KEYS, LINK, LOOK, TAP } from './script';

/** One stop on the paper. `update` sets every animated property from t alone and returns the point the running code line is touching, if any. */
export interface Beat { from: number; to: number; g: THREE.Group; update: (t: number) => V3 | null }

const M = new THREE.Matrix4();
const Q = new THREE.Quaternion();
const P = new THREE.Vector3();
const S = new THREE.Vector3();
const K = new THREE.Color();
const put = (m: THREE.InstancedMesh, i: number, x: number, y: number, z: number, s = 1, sy = s) => {
  M.compose(P.set(x, y, z), Q, S.set(Math.max(s, 0.001), Math.max(sy, 0.001), Math.max(s, 0.001)));
  m.setMatrixAt(i, M);
};
const flush = (m: THREE.InstancedMesh) => {
  m.instanceMatrix.needsUpdate = true;
  if (m.instanceColor) m.instanceColor.needsUpdate = true;
};
const UP = new THREE.Vector3(0, 1, 0);
const D = new THREE.Vector3();
/** Stretch a unit-high cylinder between two points; p draws it from a towards b. */
const link = (m: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, p: number) => {
  m.visible = p > 0.01;
  if (!m.visible) return;
  D.subVectors(b, a);
  const len = D.length() * p;
  m.position.copy(a).addScaledVector(D, p / 2);
  m.scale.set(1, len, 1);
  m.quaternion.setFromUnitVectors(UP, D.normalize());
};
const fade = (o: THREE.Sprite, a: number) => { o.visible = a > 0.01; o.material.opacity = Math.min(1, a); };
const face = (k: Kit, s: string, h: number, color: string, x: number, y: number, z: number, tilt = 0) => {
  const g = new THREE.Group();
  g.add(k.text(s, { h, color }));
  g.position.set(x, y, z);
  g.rotation.x = tilt;
  return g;
};

/* ============ 0 · a phone whose apps turn into data structures ============ */
function hook(k: Kit): Beat {
  const g = new THREE.Group();
  const phone = new THREE.Group();
  phone.add(k.box(5, 8.8, 0.6, C.ink, 0.3));
  const screen = k.box(4.45, 8.1, 0.12, C.white, 0.06);
  screen.position.z = 0.29;
  phone.add(screen);
  phone.position.set(0, 5.6, -5);
  phone.rotation.set(-0.16, 0.12, 0);
  phone.updateMatrix();
  const stand = k.box(9.8, 1.5, 3, C.card, 0.2);
  stand.position.set(1.7, 0.75, -5);
  g.add(phone, stand);

  const spot = (i: number): V3 => [((i % 3) - 1) * 1.36, 2.95 - Math.floor(i / 3) * 1.46, 0.52];
  const heroes = [3, 4, 5], names = ['find', 'undo', 'map'], cols = [C.blue, C.amber, C.mint];
  const icons = Array.from({ length: 15 }, (_, i) => {
    const h = heroes.indexOf(i);
    const b = k.block(1.12, 1.12, 0.34, h < 0 ? [C.coral, C.yellow, C.purple, C.pink, C.blue][(i * 3 + Math.floor(i / 3)) % 5]! : cols[h]!, h < 0 ? undefined : names[h], 0.62);
    if (h < 0) phone.add(b.g); else g.add(b.g);
    return b.g;
  });
  const ring = k.burst(PEN.coral, 3);
  g.add(ring);

  const px = [-6, 0, 6], Z = 2;
  const pads = px.map((x) => { const m = k.box(5, 0.4, 4, C.card, 0.18); m.position.set(x, 0.2, Z); g.add(m); return m; });
  const tags = ['contacts', 'undo', 'map'].map((n, i) => { const l = k.label(n, { h: 1.2, tag: cols[i] }, true); l.position.set(px[i]!, 0.35, Z + 2.6); g.add(l); return l; });
  const drawers = Array.from({ length: 12 }, (_, i) => { const m = k.box(1.06, 1.06, 1.06, i === 6 ? C.mint : C.blue); g.add(m); return m; });
  const card = k.label('maya', { h: 1, tag: C.white }, true);
  g.add(card);
  const plates = ['type', 'bold', 'crop'].map((s, i) => { const b = k.block(3.5, 1, 2.6, [C.yellow, C.coral, C.amber][i]!, s, 0.98); g.add(b.g); return b.g; });
  const gp = ([[-1.7, 1.3, 0.9], [-0.9, 3.5, -0.6], [0.3, 1.9, 0.4], [1.0, 4.2, -0.4], [1.9, 2.3, 0.7]] as V3[]).map((v) => new THREE.Vector3(v[0] + px[2]!, v[1], v[2] + Z));
  const ge = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4]] as const;
  const balls = gp.map((p) => { const m = k.sphere(0.5, C.white); m.position.copy(p); g.add(m); return m; });
  const cyl = k.geo('cyl.1', () => new THREE.CylinderGeometry(0.1, 0.1, 1, 10));
  const wires = ge.map(() => { const m = k.mesh(cyl, C.white); g.add(m); return m; });
  const v = new THREE.Vector3();
  const bit = k.buddy();
  g.add(bit.g);

  return {
    from: 0, to: 15, g,
    update(t) {
      phone.position.y = 5.6 + Math.sin(t * 1.1) * 0.06;
      phone.updateMatrix();
      let ringOn = 0;
      icons.forEach((m, i) => {
        const h = heroes.indexOf(i);
        const wob = Math.sin(t * 1.6 + i * 0.8) * 0.06;
        const s = spot(i);
        const up = outBack(seg(t, -0.6 + i * 0.05, i * 0.05));
        if (h < 0) { m.position.set(s[0], s[1], s[2] + wob); m.scale.setScalar(Math.max(0.001, up)); return; }
        const a = TAP[h]! + 0.4;
        v.set(s[0], s[1], s[2] + wob + 0.5 * smooth(seg(t, a - 0.5, a))).applyMatrix4(phone.matrix);
        const tap = hold(t, a - 0.6, a + 0.3, 0.3);
        if (tap > ringOn) { ringOn = tap; ring.position.copy(v); ring.position.z += 0.6; ring.scale.setScalar(2.4 + (t - a + 0.6) * 2.2); }
        const p = smooth(seg(t, a, a + 0.9));
        hop(m, [v.x, v.y, v.z], [px[h]!, 0.8, Z], p, 1.6);
        m.rotation.set(lerp(-0.16, Math.PI * 2, p), lerp(0.12, 0, p), 0);
        m.scale.setScalar(Math.max(0.001, (1 + 0.7 * Math.sin(Math.PI * p)) * (1 - seg(t, a + 0.85, a + 1.1))));
      });
      fade(ring, ringOn);
      // Bit shares the phone's stand and waves; it hops at every tap
      const jump = TAP.reduce((m, a) => m + Math.sin(Math.PI * seg(t, a + 0.3, a + 0.9)), 0);
      bit.g.position.set(4.9, 1.5 + jump * 1.1, -4.6);
      bit.g.scale.setScalar(1.45);
      bit.pose(t, 0);
      pads.forEach((m, i) => pop(m, t, 3.4 + i * 0.2));
      tags.forEach((m, i) => pop(m, t, TAP[i]! + 1.5));
      const out = smooth(seg(t, 6, 6.6));
      drawers.forEach((m, i) => {
        pop(m, t, TAP[0]! + 1.05 + i * 0.03);
        m.position.set(px[0]! + ((i % 4) - 1.5) * 1.14, 0.95 + Math.floor(i / 4) * 1.14, Z - 0.4 + (i === 6 ? out * (1.05 + 0.12 * Math.sin(t * 2)) : 0));
      });
      pop(card, t, 6.4);
      card.position.set(px[0]! + 0.6, 4.6 + Math.sin(t * 2) * 0.08, Z + 0.6);
      plates.forEach((m, i) => {
        const a = TAP[1]! + 1.05 + i * 0.12;
        const gone = i === 2 ? smooth(seg(t, 9, 9.9)) : 0;
        m.visible = t > a && gone < 1;
        m.position.set(px[1]! + gone * 2.6, lerp(8, 0.92 + i * 1.08, bounce(seg(t, a, a + 0.4))) + Math.sin(gone * 2.4) * 3.4, Z + gone);
        m.rotation.z = -gone * 0.9;
        m.scale.setScalar(Math.max(0.001, 1 - gone ** 3));
      });
      balls.forEach((m, i) => {
        pop(m, t, TAP[2]! + 1.05 + i * 0.08);
        const r = [0, 2, 4, 3].indexOf(i);
        m.material.color.copy(col(C.white)).lerp(col(C.mint), r < 0 ? 0 : seg(t, 12 + r * 0.4, 12.2 + r * 0.4));
      });
      wires.forEach((m, i) => {
        link(m, gp[ge[i]![0]]!, gp[ge[i]![1]]!, outCubic(seg(t, 11.3 + i * 0.06, 11.7 + i * 0.06)));
        const r = [1, 4, 5].indexOf(i);
        m.material.color.copy(col(C.white)).lerp(col(C.mint), r < 0 ? 0 : seg(t, 12.2 + r * 0.4, 12.5 + r * 0.4));
      });
      return t < 7.4 ? [px[0]! + 2.2, 3.6, Z] : t < 10 ? [px[1]! + 1.7, 3.2, Z] : [px[2]! + 1, 4.4, Z];
    },
  };
}

/* ============ 1 · RAM ============ */
function ram(k: Kit): Beat {
  const g = new THREE.Group();
  const N = 16, ROWS = 8, PITCH = 1.75;
  const X = (i: number) => i * PITCH;
  const slabs = k.instanced(k.rounded(1.58, 1.7, 1.52), N * ROWS);
  g.add(slabs);
  const addr = Array.from({ length: N }, (_, i) => { const h = face(k, `$${i}`, 1, PEN.purple, X(i), 0.5, 1); g.add(h); return h; });
  const rail = k.box(N * PITCH + 0.3, 1, 1.9, C.card, 0.12);
  rail.position.x = X((N - 1) / 2);
  g.add(rail);
  const A = 2;
  const letter = k.block(1.2, 1.2, 1.2, C.amber, 'a', 1.25);
  g.add(letter.g);
  const bits = [...'01100001'].map((b) => { const o = k.block(1.24, 1.24, 1.24, b === '1' ? C.amber : C.white, b, 1.15, b === '1' ? C.ink : PEN.soft); g.add(o.g); return o.g; });
  const ints = [5, 3].map((n, j) => {
    const b = k.block(PITCH * 4 - 0.24, 1.4, 1.5, C.amber, String(n), 1.4);
    g.add(b.g);
    return { g: b.g, x: X(4 + j * 4 + 1.5), at: 30.4 + j * 1.8 };
  });
  const four = k.label('4 bytes', { h: 1.3, tag: '#dcc8ff' });
  four.position.set(ints[0]!.x, 5.5, 0);
  g.add(four);
  const jump = k.tube(arc([ints[0]!.x + 0.4, 4.4, 0], [ints[1]!.x - 0.4, 4.7, 0], 2.6), C.purple, 0.12);
  const plus = k.label('+4', { h: 1.4, tag: '#dcc8ff' }, true);
  plus.position.set((ints[0]!.x + ints[1]!.x) / 2, 6.5, 0);
  g.add(jump.mesh, jump.tip, plus);
  const tabCols = [C.purple, C.blue, C.mint, C.coral, C.yellow];

  return {
    from: 15, to: 40, g,
    update(t) {
      const lift = hold(t, 21.7, 28.7, 0.8);
      for (let r = 0; r < ROWS; r++) for (let i = 0; i < N; i++) {
        const a = r === 0 ? 14.2 + i * 0.13 : 35.4 + r * 0.16 + i * 0.03;
        const p = outBack(seg(t, a, a + 0.7));
        const breathe = Math.sin(t * 1.5 - i * 0.45 - r * 0.6) * 0.06;
        const up = r === 0 && i === A ? lift * 1.6 : 0;
        put(slabs, r * N + i, X(i), -0.95 + p * 1.82 + breathe + up + (r === 0 ? 1 : 0), -r * 2.05, p > 0 ? 1 : 0.001);
        K.copy(col(C.white));
        if (r === 0) {
          const n = ints[Math.floor((i - 4) / 4)];
          if (n && i > 3) K.lerp(col(C.purple), seg(t, n.at + 0.4 + (i % 4) * 0.1, n.at + 0.7 + (i % 4) * 0.1));
          K.lerp(col(C.blue), hold(t, 17.3 + i * 0.2, 18.1 + i * 0.2, 0.3) * 0.9);
        } else {
          const tab = Math.floor(i / 4) + r * 7;
          K.lerp(col(tabCols[tab % 5]!), smooth(seg(t, 36.2 + rnd(tab) * 2.2, 36.6 + rnd(tab) * 2.2)));
        }
        slabs.setColorAt(r * N + i, K);
      }
      flush(slabs);
      rail.position.y = lerp(-0.6, 0.5, smooth(seg(t, 14, 14.9)));
      addr.forEach((o, i) => pop(o, t, 17.2 + i * 0.2));
      const drop = bounce(seg(t, 22, 22.7));
      letter.g.visible = t > 22;
      letter.g.scale.setScalar(1 - 0.12 * seg(t, 28, 28.7));
      letter.g.position.set(X(A), lerp(11, 3.35 + Math.sin(t * 1.5 - A * 0.45) * 0.06, drop) + lift * 1.6, 0);
      bits.forEach((o, i) => {
        const p = outBack(seg(t, 24.2 + i * 0.14, 24.9 + i * 0.14)) * (1 - smooth(seg(t, 27.8, 28.5)));
        o.visible = p > 0.01;
        o.scale.setScalar(Math.max(p, 0.001));
        o.position.set(lerp(X(A), X(A) + (i - 3.5) * 1.42, p), lerp(5, 7.3, p) + Math.sin(t * 2 + i * 0.7) * 0.07, 0.4);
        o.rotation.y = (1 - clamp(p)) * 3;
      });
      ints.forEach((n) => { n.g.visible = t > n.at; n.g.position.set(n.x, lerp(13, 3.55, bounce(seg(t, n.at, n.at + 0.7))), 0); });
      pop(four, t, 31.2, 32.9);
      jump.draw(smooth(seg(t, 33, 33.9)));
      pop(plus, t, 33.6);
      return t < 17 ? [X(5), 2.6, 0] : t < 24 ? [X(A) + 0.7, 4.8, 0.6] : t < 29 ? [X(A) + (clamp((t - 24.5) / 0.14, 0, 7) - 3) * 1.42 + 0.2, 7.3, 0.6] : t < 32.2 ? [ints[0]!.x + 2, 4.2, 0.6] : [ints[1]!.x + 1.8, 4.2, 0.6];
    },
  };
}

/* ============ 2 · arrays ============ */
function arrays(k: Kit): Beat {
  const g = new THREE.Group();
  const vals = [5, 2, 9, 4, 7, 1];
  const X = (i: number) => (i - 2.5) * 2.3;
  const row = new THREE.Group();
  g.add(row);
  const cells = vals.map((v, i) => {
    const b = k.block(2.1, 2.1, 2.1, C.amber, String(v), 1.9);
    const idx = face(k, String(i), 1.3, PEN.blue, X(i), 0.6, 1.29);
    const ad = face(k, `$${100 + i * 4}`, 1.05, PEN.purple, X(i), 0.1, 2.5, -1.1);
    const slot = k.box(2.1, 0.1, 2.1, C.white, 0.05);
    slot.position.set(X(i), 1.24, 0);
    row.add(b.g, idx, ad, slot);
    return { ...b, idx, ad };
  });
  const shelf = k.box(6 * 2.3 + 0.3, 1.2, 2.5, C.card);
  row.add(shelf);
  const jumps = [{ i: 4, at: 48.8, to: 51.8 }, { i: 1, at: 53, to: 55.2 }].map((j) => {
    const tb = k.tube(arc([X(0) - (j.i === 1 ? 0.5 : 0), 3.5, 0], [X(j.i), 5, 0], j.i === 4 ? 3.6 : 2.4), C.mint, 0.14);
    const l = k.label('1 jump', { h: 1.3, tag: '#b4f0c4' }, true);
    l.position.set((X(0) + X(j.i)) / 2, j.i === 4 ? 7 : 6.7, 0.4);
    row.add(tb.mesh, tb.tip, l);
    return { ...j, tb, l };
  });

  // a photo: 18 x 11 pixels, a sunset over hills
  const W = 18, H = 11, PX = 0.9;
  const wall = k.instanced(k.rounded(0.84, 0.84, 0.84, 0.09), W * H);
  g.add(wall);
  const pixel = (r: number, c: number) => {
    const sun = Math.hypot(c - 12, r - 4.6);
    if (r >= 8.6 - 1.6 * Math.exp(-(((c - 13) / 4) ** 2))) return C.mint;
    if (r >= 7.2 - 2.4 * Math.exp(-(((c - 4) / 3) ** 2))) return C.purple;
    if (sun < 2.3) return C.yellow;
    return ['#8fb9ff', '#a7bcff', '#c3b6fb', '#e2b3ec', '#ffb8c9', '#ffb49f', '#ffc07a', C.amber][Math.min(7, r)]!;
  };
  const wx = (c: number) => (c - (W - 1) / 2) * PX;
  const wy = (r: number) => 0.6 + (H - 1 - r) * PX;
  const picks = [{ n: 3, at: 59.4, to: 61.6 }, { n: 137, at: 61.8, to: 64 }].map((p) => {
    const c = p.n % W, r = Math.floor(p.n / W);
    const l = k.label(`pixel ${p.n}`, { h: 1.35, tag: C.white }, true);
    l.position.set(wx(c) + 0.6, wy(r) - 2, 1.8);
    const gl = k.burst(PEN.coral, 3.4);
    gl.position.set(wx(c), wy(r), 1.8);
    g.add(l, gl);
    return { ...p, l, gl, x: wx(c), y: wy(r) };
  });

  return {
    from: 40, to: 65, g,
    update(t) {
      const gone = smooth(seg(t, 55, 56.2));
      row.position.y = -gone * 10;
      row.visible = gone < 1;
      shelf.position.y = lerp(-0.7, 0.6, smooth(seg(t, 39, 39.8)));
      let f: V3 | null = [X(3), 3.4, 1];
      cells.forEach((c, i) => {
        const a = 41.1 + i * 0.22;
        c.g.visible = t > a;
        const chosen = jumps.reduce((m, j) => Math.max(m, j.i === i ? hold(t, j.at + 0.7, j.to, 0.35) : 0), 0);
        const roll = Math.sin(clamp((t - 44 - i * 0.12) / 0.6) * Math.PI) * 0.35;
        c.g.position.set(X(i), lerp(12, 2.32, bounce(seg(t, a, a + 0.75))) + chosen * 0.8 + roll, 0);
        c.mat.color.copy(col(C.amber)).lerp(col(C.mint), chosen);
        pop(c.idx, t, 39.6 + i * 0.08);
        pop(c.ad, t, 42.8 + i * 0.12);
      });
      jumps.forEach((j) => {
        j.tb.draw(t > j.to ? 0 : smooth(seg(t, j.at, j.at + 0.8)));
        pop(j.l, t, j.at + 0.8, j.to);
        if (t > j.at - 0.1 && t < j.to) f = [X(j.i) + 1, 3.2, 1.2];
      });
      for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
        const id = r * W + c;
        const a = 56.4 + c * 0.07 + (H - r) * 0.06;
        const p = outCubic(seg(t, a, a + 0.8));
        const pick = picks.reduce((m, q) => Math.max(m, q.n === id ? hold(t, q.at, q.to, 0.4) : 0), 0);
        const wave = Math.sin(t * 1.7 - c * 0.5 + r * 0.3) * 0.09;
        put(wall, id, wx(c), lerp(-9, wy(r), p), -1 + wave + pick * 1.7, p > 0 ? 1 + pick * 0.35 : 0);
        const dim = picks.reduce((m, q) => Math.max(m, hold(t, q.at, q.to, 0.4)), 0) * (1 - pick) * 0.5;
        wall.setColorAt(id, K.set(pixel(r, c)).lerp(col(C.white), dim));
      }
      wall.visible = t > 56.3;
      flush(wall);
      picks.forEach((q) => {
        pop(q.l, t, q.at + 0.3, q.to);
        fade(q.gl, hold(t, q.at, q.to, 0.4));
        if (t > q.at) f = [q.x + 0.6, q.y, 1];
      });
      if (t > 55 && t < 59.4) f = [wx(17), 5, 0];
      return f;
    },
  };
}

/* ============ 3 · dynamic arrays ============ */
function growth(k: Kit): Beat {
  const g = new THREE.Group();
  const X = (i: number) => (i - 3.5) * 2.25;
  const zOld = 2.8, zNew = -1.8, Y = 1.42;
  const rowG = new THREE.Group();
  g.add(rowG);
  const tray = (i: number, z: number) => { const m = k.box(2.15, 0.45, 2.3, C.card, 0.12); rowG.add(m); m.position.set(X(i), 0.2, z); return m; };
  const oldT = [0, 1, 2, 3].map((i) => tray(i, zOld));
  const newT = Array.from({ length: 8 }, (_, i) => tray(i, zNew));
  const items = [3, 8, 1, 6].map((v) => { const b = k.block(1.9, 1.9, 1.9, C.amber, String(v), 1.75); rowG.add(b.g); return b; });
  const extra = k.block(1.9, 1.9, 1.9, C.blue, '9', 1.75);
  const next = k.block(1.9, 1.9, 1.9, C.blue, '2', 1.75);
  rowG.add(extra.g, next.g);
  const full = k.label('full!', { h: 1.6, tag: '#ffc4d2' }, true);
  full.position.set(X(4) + 0.2, 0.9, zOld + 0.6);
  const twice = k.label('twice as big', { h: 1.5, tag: '#b4f0c4' }, true);
  twice.position.set(X(5.6), 0.5, zNew + 3.4);
  rowG.add(full, twice);

  const chart = new THREE.Group();
  g.add(chart);
  const U = 0.7;
  const bx = (i: number) => (i - 7.5) * 1.22;
  const bars = COST.map((c, i) => {
    const m = k.mesh(k.rounded(1, 1, 1.2, 0.1), c > 1 ? C.coral : C.mint, true);
    const l = k.label(String(c), { h: 1.15, color: c > 1 ? PEN.coral : PEN.green });
    l.position.set(bx(i), c * U + 0.65, 0);
    chart.add(m, l);
    return { m, l, h: c * U, at: BAR0 + i * BAR };
  });
  const avg = k.box(1, 0.14, 0.16, C.amber, 0.05);
  chart.add(avg);
  const avgL = k.label('average: about 2', { h: 1.35, tag: C.yellow }, true);
  avgL.position.set(bx(12), 3.4, 0.5);
  chart.add(avgL);

  return {
    from: 65, to: 90, g,
    update(t) {
      const gone = smooth(seg(t, 81, 82));
      rowG.position.y = -gone * 8;
      rowG.visible = gone < 1;
      const bump = hold(t, 70.6, 71.2, 0.25) + hold(t, 71.2, 71.8, 0.25);
      oldT.forEach((m, i) => {
        const p = outBack(seg(t, 64 + i * 0.12, 64.6 + i * 0.12)) * (1 - smooth(seg(t, 77, 77.8)));
        m.position.y = -1 + p * 1.2;
        m.material.color.copy(col(C.card)).lerp(col(C.coral), bump);
      });
      newT.forEach((m, i) => {
        m.position.y = -1 + outBack(seg(t, 72.2 + i * 0.12, 72.8 + i * 0.12)) * 1.2;
        m.material.color.copy(col(C.card)).lerp(col(C.mint), 1 - 0.75 * seg(t, 74, 75.5));
      });
      items.forEach((b, i) => {
        const a = 65.6 + i * 0.3;
        b.g.visible = t > a;
        const h = smooth(seg(t, 74 + i * 0.7, 74.75 + i * 0.7));
        hop(b.g, [X(i), lerp(11, Y, bounce(seg(t, a, a + 0.7))), zOld], [X(i), Y, zNew], h, 3);
        b.g.rotation.x = -h * Math.PI * 2;
        b.g.position.x += Math.sin(t * 40) * 0.05 * bump;
      });
      // the new value arrives, bumps against the full row twice, waits, then drops into its slot
      const come = smooth(seg(t, 69.6, 70.5)), aside = smooth(seg(t, 71.9, 72.8)), drop = smooth(seg(t, 77.8, 78.5));
      extra.g.visible = t > 69.6;
      hop(extra.g, [lerp(16, X(4) + 0.5 + 1.7 * aside, come) - bump * 0.4, 3.4 + 1.2 * aside + Math.sin(t * 2.2) * 0.14, zOld], [X(4), Y, zNew], drop, 1.6);
      extra.mat.color.copy(col(C.blue)).lerp(col(C.coral), bump);
      const d2 = bounce(seg(t, 79.4, 80));
      next.g.visible = t > 79.2;
      next.g.position.set(X(5), lerp(12, Y, d2), zNew);
      pop(full, t, 70.7, 72.4);
      pop(twice, t, 73.1, 76.6);
      chart.visible = t > 82;
      bars.forEach((b, i) => {
        const p = outBack(seg(t, b.at, b.at + 0.45));
        const h = Math.max(0.001, b.h * p * (1 + 0.05 * Math.sin(t * 3 - i * 0.5) * seg(t, 86, 87)));
        b.m.scale.set(1, h, 1);
        b.m.visible = p > 0;
        b.m.position.set(bx(i), h / 2, 0);
        pop(b.l, t, b.at + 0.2, COST[i] === 1 ? 86.4 : Infinity);
      });
      const w = smooth(seg(t, 86.2, 87.2));
      avg.visible = w > 0.01;
      avg.scale.x = Math.max(0.01, w * 19.8);
      avg.position.set(-9.9 + w * 9.9, 2 * U, 0.8);
      pop(avgL, t, 87);
      if (t > 82) { const i = clamp(Math.floor((t - BAR0) / BAR), 0, 15); return t < 86.4 ? [bx(i) + 0.4, COST[i]! * U + 0.3, 0.6] : null; }
      if (t < 69.6) return [X(3) + 0.8, 1.8, zOld];
      if (t < 72.2) return [X(4) + 1.4, 3.4, zOld];
      if (t < 74) return [X(7), 0.5, zNew + 1];
      if (t < 77) return [X(clamp(Math.floor((t - 74) / 0.7), 0, 3)) + 0.8, 3, zNew + 1];
      return t < 79.2 ? [X(4) + 0.9, 2, zNew + 1] : [X(5) + 0.9, 2, zNew + 1];
    },
  };
}

/* ============ 4 · linked list ============ */
function linked(k: Kit): Beat {
  const g = new THREE.Group();
  const spots: V3[] = [[-7.2, 0, 2.6], [-2.6, 0, -3], [2.4, 0, 2.4], [7, 0, -2.6]];
  const vals = ['sun', 'moon', 'rain', 'star'], addrs = ['$160', '$96', '$212', '$48'];
  const head: V3 = [-11.8, 0, -2.4];
  // memory is a big sheet of numbered plots; most are taken by something else
  const NX = 9, NZ = 5;
  const plots = k.instanced(k.rounded(3.9, 0.3, 2.5, 0.1), NX * NZ);
  g.add(plots);
  const node = (v: string, a: string, p: V3, c: string) => {
    const o = new THREE.Group();
    const b = k.block(2.8, 1.8, 1.9, c, v, 1.35);
    const ptr = k.box(0.95, 1.8, 1.9, C.purple);
    const foot = k.box(4.1, 1, 2.1, C.white, 0.12);
    foot.position.set(0, 0.5, 0);
    b.g.position.set(-0.5, 1.9, 0);
    ptr.position.set(1.4, 1.9, 0);
    const eye = k.sphere(0.24, C.white);
    eye.position.set(1.4, 2.85, 0);
    const disc = k.mesh(k.geo('disc', () => new THREE.CylinderGeometry(1.05, 1.05, 0.14, 40)), C.ink);
    const hub = k.mesh(k.geo('hub', () => new THREE.CylinderGeometry(0.44, 0.44, 0.18, 24)), c === C.mint ? C.mint : C.coral);
    const dot = k.box(0.6, 0.18, 0.1, C.white, 0.04);
    dot.position.set(0.7, 0.01, 0);
    disc.add(hub, dot);
    o.add(foot, b.g, ptr, eye, face(k, a, 1.05, PEN.purple, 0, 0.48, 1.09), disc);
    o.position.set(...p);
    g.add(o);
    return { o, b, disc };
  };
  const nodes = spots.map((p, i) => node(vals[i]!, addrs[i]!, p, C.blue));
  const first = node('dawn', '$20', head, C.mint);
  const mk = (a: V3, b: V3, c: string) => {
    const tb = k.tube(arc([a[0] + 1.4, 3.05, a[2]], [b[0] - 0.5, 3.2, b[2]], 3), c, 0.12);
    g.add(tb.mesh, tb.tip);
    return tb;
  };
  const arcs = spots.slice(1).map((p, i) => mk(spots[i]!, p, C.purple));
  const headArc = mk(head, spots[0]!, C.mint);
  const end = k.label('None', { h: 1.2, tag: C.grey }, true);
  end.position.set(8.4, 4, -2.6);
  g.add(end);
  const bit = k.buddy();
  g.add(bit.g);

  return {
    from: 90, to: 115, g,
    update(t) {
      const { walk: w0, step } = LINK;
      for (let i = 0; i < NX * NZ; i++) {
        const x = (i % NX) - 4, z = Math.floor(i / NX) - 2;
        const p = outBack(seg(t, 89 + rnd(i) * 0.9, 89.6 + rnd(i) * 0.9));
        put(plots, i, x * 4.3 - 1.6 + (z % 2) * 1.2, -0.07 + Math.sin(t * 1.1 + i) * 0.03, z * 2.95 - 0.2, p > 0.01 ? p : 0);
        plots.setColorAt(i, K.copy(col(C.white)).lerp(col(MARKERS[Math.floor(rnd(i + 40) * 6)]!), rnd(i + 7) > 0.55 ? 0.45 : 0));
      }
      flush(plots);
      const hopAt = (i: number) => w0 + 0.7 + i * step;
      let f: V3 | null = null;
      nodes.forEach((n, i) => {
        const at = LINK.build + (3 - i) * LINK.gap;
        const p = bounce(seg(t, at, at + 0.6));
        n.o.visible = t > at;
        const lit = hold(t, w0 + i * step - 0.1, w0 + i * step + 1.1, 0.25);
        n.o.position.y = lerp(11, 0, p) + lit * 0.3;
        n.b.mat.color.copy(col(C.blue)).lerp(col(C.amber), lit);
        if (t > at && t < 96.5 && !f) f = [spots[i]![0] + 1.6, 2.2, spots[i]![2] + 1];
        if (i < 3) arcs[i]!.draw(smooth(seg(t, at + 0.35, at + 0.85)));
      });
      pop(end, t, LINK.build + 0.6);
      let i = 0;
      while (i < 3 && t >= hopAt(i)) i++;
      const u = i > 0 ? seg(t, hopAt(i - 1), hopAt(i - 1) + 0.85) : 1;
      const on = hold(t, 97.8, 106.6, 0.4);
      bit.g.visible = on > 0.01;
      bit.g.scale.setScalar(Math.max(0.001, on));
      if (i > 0 && u < 1) bit.g.position.copy(arcs[i - 1]!.curve.getPoint(smooth(u))).add(D.set(0, 0.1 - 0.25 * u, 0));
      else bit.g.position.set(spots[i]![0] - 0.5, 2.82 + nodes[i]!.o.position.y, spots[i]![2]);
      bit.pose(t, u < 1 ? 1 : 0);
      if (t > 98) f = [bit.g.position.x + 0.7, bit.g.position.y + 1.2, bit.g.position.z];
      first.o.visible = t > LINK.front;
      first.o.position.set(head[0], lerp(11, 0, bounce(seg(t, LINK.front, LINK.front + 0.7))), head[2]);
      headArc.draw(smooth(seg(t, 108.5, 109.4)));
      if (t > 107) f = [head[0] + 1.6, 2.6, head[2] + 1];
      [first, ...nodes].forEach((n, j) => {
        const p = outBack(seg(t, 110.9 + j * 0.22, 111.6 + j * 0.22));
        n.disc.visible = p > 0.01;
        n.disc.scale.setScalar(Math.max(p, 0.001));
        n.disc.position.set(-0.5, 1.95, 1.06);
        n.disc.rotation.set(Math.PI / 2, t * 1.8 + j, 0, 'XYZ');
      });
      return f;
    },
  };
}

/* ============ 5 · stack and queue ============ */
function orders(k: Kit): Beat {
  const g = new THREE.Group();
  const SX = -1.2;
  const base = k.box(6, 0.5, 4.2, C.card, 0.18);
  base.position.set(SX, 0.25, 0);
  g.add(base);
  const PH = 1.42;
  const plates = ['type', 'bold', 'crop'].map((s, i) => {
    const b = k.block(5, 1.32, 3.4, [C.blue, C.coral, C.amber][i]!, s, 1.3);
    g.add(b.g);
    return { ...b, inAt: 116.8 + i, outAt: [Infinity, 122.4, 120.8][i]! };
  });
  const key = k.block(4, 1.1, 2.2, C.white, 'undo', 1.15);
  const keyBase = k.box(4.5, 0.5, 2.7, C.kraft, 0.16);
  keyBase.position.set(5.8, 0.25, 2);
  g.add(key.g, keyBase);
  const topL = k.label('top', { h: 1.25, tag: '#b4f0c4' }, true);
  g.add(topL);

  // conveyor
  const QX = 20, L = 18;
  const belt = new THREE.Group();
  g.add(belt);
  const bed = k.box(L, 0.7, 3, C.kraft, 0.3);
  bed.position.set(QX, 0.85, 0);
  belt.add(bed);
  const slats = k.instanced(k.rounded(0.9, 0.16, 2.6, 0.05), 16);
  belt.add(slats);
  [-7, 0, 7].forEach((x) => { const leg = k.box(0.7, 0.9, 2.2, C.card, 0.12); leg.position.set(QX + x, 0.3, 0); belt.add(leg); });
  const STEP = 3.6, FRONT = QX + 6;
  const people = [['tea', 125.4], ['rice', 125.7], ['soup', 127], ['cake', 130.6]].map(([s, at], i) => {
    const b = k.block(3, 2.1, 2, [C.mint, C.amber, C.blue, C.pink][i]!, s as string, 1.45);
    g.add(b.g);
    return { ...b, at: at as number };
  });
  const LEAVE = [128.8, 132.2];
  const front = k.label('front', { h: 1.35, tag: '#b4f0c4' }, true);
  front.position.set(FRONT, 5, 0);
  const back = k.label('back', { h: 1.35, tag: '#ffc4d2' }, true);
  back.position.set(FRONT - STEP * 3, 5, 0);
  g.add(front, back);

  return {
    from: 115, to: 135, g,
    update(t) {
      pop(base, t, 114.1);
      let top = 0;
      plates.forEach((p, i) => {
        const inn = seg(t, p.inAt, p.inAt + 0.7), out = smooth(seg(t, p.outAt, p.outAt + 1));
        p.g.visible = inn > 0 && out < 1;
        top += outCubic(inn) - out;
        p.g.position.set(SX + out * 7, lerp(11, 1.16 + i * PH, bounce(inn)) + Math.sin(out * Math.PI * 0.7) * 3.2, out);
        p.g.rotation.z = -out * 0.9;
        p.g.scale.setScalar(Math.max(0.001, 1 - out ** 3));
      });
      pop(topL, t, 117.2);
      topL.position.set(SX - 3.9, 0.55 + Math.max(0.5, top - 0.5) * PH, 1);
      pop(keyBase, t, 114.3);
      const press = hold(t, 120.5, 121.1, 0.2) + hold(t, 122.1, 122.7, 0.2);
      pop(key.g, t, 114.4);
      key.g.position.set(5.8, 1.02 - press * 0.42, 2);
      key.mat.color.copy(col(C.white)).lerp(col(C.mint), press);

      const bp = outBack(seg(t, 123.4, 124.4));
      belt.position.y = -3 + bp * 3;
      belt.visible = bp > 0;
      const moved = LEAVE.reduce((m, a) => m + smooth(seg(t, a + 0.1, a + 1)), 0);
      for (let i = 0; i < 16; i++) put(slats, i, QX - 8.25 + (i * 1.1 + moved * STEP) % 17.6, 1.24, 0);
      slats.visible = bp > 0.1;
      flush(slats);
      people.forEach((b, i) => {
        const home = FRONT - (i - moved) * STEP;
        const inn = bounce(seg(t, b.at, b.at + 0.7));
        const served = clamp((home - FRONT) / STEP), s = 1 - served ** 4;
        b.g.visible = t > b.at && s > 0.01;
        b.g.scale.setScalar(Math.max(s, 0.001));
        b.g.position.set(home, lerp(11, 2.4, inn) + Math.sin(served * Math.PI * 0.75) * 2.6 + Math.sin(t * 2.2 + i) * 0.04, 0);
        b.g.rotation.z = -served * 0.9;
      });
      pop(front, t, 126);
      pop(back, t, 126.3);
      if (t < 124) return [SX + 2.6, 0.6 + Math.max(0.5, top) * PH, 1.4];
      const joining = (t > 127 && t < 128.7) || (t > 130.6 && t < 132.1);
      return t < 127 ? [FRONT, 3.6, 1] : joining ? [FRONT - (t < 129 ? 2 : 3 - moved) * STEP + 1, 3.6, 1] : [FRONT + 1.2, 3.4, 1];
    },
  };
}

/* ============ 6 · hash map ============ */
function hash(k: Kit): Beat {
  const g = new THREE.Group();
  const CW = 3, CH = 3.1, WX = 3.6, D0 = 2.2;
  const cx = (b: number) => WX + ((b % 4) - 1.5) * CW;
  const cy = (b: number) => 0.35 + (b < 4 ? CH : 0) + CH / 2;
  const wall = new THREE.Group();
  g.add(wall);
  const backP = k.box(CW * 4 + 0.3, CH * 2 + 0.3, 0.25, C.kraft, 0.1);
  backP.position.set(WX, 0.35 + CH, -D0 / 2);
  wall.add(backP);
  for (let i = 0; i < 3; i++) { const m = k.box(CW * 4 + 0.35, 0.26, D0, C.card, 0.1); m.position.set(WX, 0.35 + i * CH, 0); wall.add(m); }
  for (let i = 0; i < 5; i++) { const m = k.box(0.26, CH * 2 + 0.2, D0, C.card, 0.1); m.position.set(WX + (i - 2) * CW, 0.35 + CH, 0); wall.add(m); }
  const nums = Array.from({ length: 8 }, (_, b) => {
    const o = face(k, String(b), 1.15, PEN.blue, cx(b), cy(b) - CH / 2 + 0.12, D0 / 2 + 0.24);
    wall.add(o);
    if (b % 4 === 0) { const lip = k.box(CW * 4 + 0.35, 0.95, 0.4, C.white, 0.1); lip.position.set(WX, cy(b) - CH / 2 + 0.1, D0 / 2); wall.add(lip); }
    return o;
  });
  // the hash machine
  const MX = -6.3;
  const machine = new THREE.Group();
  const body = k.block(4.3, 3.4, 3.2, C.purple, 'hash', 1.7);
  body.g.position.y = 1.75;
  const funnel = k.mesh(k.geo('fun', () => new THREE.CylinderGeometry(1.75, 0.95, 1.1, 32, 1)), C.card);
  funnel.position.y = 3.95;
  const lamp = k.sphere(0.3, C.white);
  lamp.position.set(1.55, 2.95, 1.6);
  machine.add(body.g, funnel, lamp);
  machine.position.x = MX;
  g.add(machine);
  const entries = KEYS.map((e, i) => {
    const b = k.block(2.6, 1.4, 1.4, [C.blue, C.amber, C.coral][i]!, e.k, 1.15);
    const n = k.label(`bucket ${e.b}`, { h: 1.45, tag: '#bfe0ff' }, true);
    n.position.set(MX, 6.2, 0.6);
    g.add(b.g, n);
    return { ...e, ...b, n };
  });
  const ask = k.block(2.8, 1.4, 1.4, C.mint, 'alice?', 1.15);
  const askN = k.label('bucket 6', { h: 1.45, tag: '#b4f0c4' }, true);
  askN.position.set(MX, 6.2, 0.6);
  g.add(ask.g, askN);
  const beam = k.tube(arc([MX + 1.6, 3.6, 1.4], [cx(6), cy(6) + 0.75, 2.6], 1.8), C.mint, 0.14);
  g.add(beam.mesh, beam.tip);
  const gl = k.burst(PEN.green, 5);
  gl.position.set(cx(6), cy(6) - 0.2, 2.8);
  g.add(gl);
  // millions of other accounts, waiting behind the wall
  const NX = 26, NZ = 10;
  const crowd = k.instanced(k.rounded(0.98, 1, 0.98, 0.07), NX * NZ);
  g.add(crowd);

  return {
    from: 135, to: 155, g,
    update(t) {
      wall.position.y = -7 + outCubic(seg(t, 133.9, 135.3)) * 7;
      nums.forEach((o, i) => pop(o, t, 135.2 + i * 0.08));
      let work = 0;
      let f: V3 | null = [cx(3) + 1, 5, 1];
      const drop = (o: THREE.Object3D, a: number) => {
        const p = seg(t, a, a + 0.8);
        o.position.set(MX, lerp(10.5, 3.4, p * p), 0);
        o.scale.setScalar(lerp(1, 0.6, seg(p, 0.75, 1)));
        work = Math.max(work, hold(t, a + 0.7, a + 1.6, 0.25));
        if (t > a && t < a + 1.8) f = [MX + 1.8, 3.4, 1.4];
      };
      entries.forEach((e) => {
        e.g.visible = t > e.at && !(t > e.at + 0.8 && t < e.at + 1.7);
        drop(e.g, e.at);
        const fly = smooth(seg(t, e.at + 1.7, e.at + 2.5));
        const found = e.b === 6 ? smooth(seg(t, LOOK + 2.2, LOOK + 2.8)) : 0;
        if (fly > 0) {
          // travel in front of the wall, then slide back into the bucket
          const inn = smooth(seg(fly, 0.72, 1));
          hop(e.g, [MX + 2.9, 2.6, 1.8], [cx(e.b), cy(e.b) - 0.06, 0], smooth(seg(fly, 0, 0.78)), 1.2);
          e.g.position.z = lerp(2.6, 0.3, inn) + found * 1.9;
          e.g.scale.setScalar(lerp(0.5, 1, fly) + found * 0.1);
        }
        e.mat.color.copy(col(e.b === 6 ? C.blue : e.b === 1 ? C.amber : C.coral)).lerp(col(C.mint), found);
        pop(e.n, t, e.at + 1.3, e.at + 2.6);
        if (t > e.at + 1.8) f = [cx(e.b) + 1.1, cy(e.b) + 0.3, 1.2];
      });
      ask.g.visible = t > LOOK && t < LOOK + 0.8;
      drop(ask.g, LOOK);
      if (t > LOOK + 2) f = [cx(6) + 1.2, cy(6) + 0.3, 2.2];
      pop(askN, t, LOOK + 1.3, 154.2);
      beam.draw(smooth(seg(t, LOOK + 1.4, LOOK + 2.2)));
      fade(gl, seg(t, LOOK + 2.2, LOOK + 2.6));
      gl.scale.setScalar(5 + 0.25 * Math.sin(t * 5));
      machine.position.y = -6 + outBack(seg(t, 134.1, 135)) * 6;
      machine.rotation.z = Math.sin(t * 38) * 0.018 * work;
      machine.scale.set(1 + work * 0.05, 1 - work * 0.05, 1 + work * 0.05);
      lamp.material.color.copy(col(C.white)).lerp(col(C.mint), work);
      crowd.visible = t > 150.2;
      if (!crowd.visible) return f;
      for (let i = 0; i < NX * NZ; i++) {
        const x = (i % NX) - NX / 2, z = Math.floor(i / NX);
        const h = (0.6 + rnd(i) * 1.6) * outCubic(seg(t, 150.4 + z * 0.12 + rnd(i + 9) * 0.4, 151.3 + z * 0.12 + rnd(i + 9) * 0.4));
        put(crowd, i, 1 + x * 1.35, h / 2 + 0.01, -5 - z * 1.45, h > 0 ? 1 : 0, h * (1 + 0.12 * Math.sin(t * 2 + x * 0.6 + z)));
        crowd.setColorAt(i, K.copy(col(MARKERS[Math.floor(rnd(i + 3) * 6)]!)).lerp(col(C.white), 0.35));
      }
      flush(crowd);
      return f;
    },
  };
}

/* ============ 7 · tree, then the same nodes become a road map ============ */
function graph(k: Kit): Beat {
  const g = new THREE.Group();
  const tree: V3[] = [[0, 8.2, 0], [-4.4, 5.2, 0], [4.4, 5.2, 0], [-6.7, 2, 0], [-2.2, 2, 0], [2.2, 2, 0], [6.7, 2, 0]];
  const map: V3[] = [[0.6, 1.1, -0.4], [-4.6, 1.1, -3.6], [5, 1.1, -4.4], [-8.4, 1.1, 2.6], [-3.4, 1.1, 4.2], [3.6, 1.1, 3.8], [8.8, 1.1, 0.8]];
  const pos = tree.map(() => new THREE.Vector3());
  const nodes = [...'ABCDEFG'].map((v) => {
    const m = k.sphere(1.1, C.blue);
    const l = k.label(v, { h: 1.6 }, true);
    g.add(m, l);
    return { m, l };
  });
  const cyl = k.geo('cyl.16', () => new THREE.CylinderGeometry(0.16, 0.16, 1, 12));
  const edges = ([[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6], [3, 4], [4, 5], [5, 6], [0, 4], [0, 5], [1, 2]] as const).map(([a, b], i) => {
    const m = k.mesh(cyl, C.white);
    g.add(m);
    return { a, b, m, i };
  });
  const level = [0, 1, 1, 2, 2, 2, 2];
  const route = [3, 4, 5, 6], routeEdges = [6, 7, 8];
  const town = k.instanced(k.rounded(1.1, 1, 1.1, 0.08), 36);
  g.add(town);
  const spots: V3[] = [];
  for (let i = 0; spots.length < 36 && i < 900; i++) {
    const x = (rnd(i) - 0.5) * 25, z = (rnd(i + 500) - 0.5) * 15;
    const clear = edges.every((e) => {
      const p = map[e.a]!, q = map[e.b]!, dx = q[0] - p[0], dz = q[2] - p[2];
      const u = clamp(((x - p[0]) * dx + (z - p[2]) * dz) / (dx * dx + dz * dz));
      return Math.hypot(x - p[0] - u * dx, z - p[2] - u * dz) > 1.4;
    }) && map.every((p) => Math.hypot(x - p[0], z - p[2]) > 2) && spots.every((s) => Math.hypot(x - s[0], z - s[2]) > 1.3);
    if (clear) spots.push([x, z > 2 ? 0.6 : 0.8 + rnd(i + 77) * 1.1, z]);
  }
  const bit = k.buddy();
  g.add(bit.g);
  const WALK = 167.2, LEG = 0.6;

  return {
    from: 155, to: 170, g,
    update(t) {
      const mo = smooth(seg(t, 164.1, 165.4));
      const turn = (o: typeof DFS, i: number) => seg(t, o.at + o.order.indexOf(i) * o.gap, o.at + o.order.indexOf(i) * o.gap + 0.18);
      nodes.forEach(({ m, l }, i) => {
        const a = tree[i]!, b = map[i]!;
        const at = 154.2 + level[i]! * 0.35 + (i % 2) * 0.1;
        pos[i]!.set(lerp(a[0], b[0], mo), lerp(a[1], b[1], mo) + Math.sin(t * 1.4 + i) * 0.08 * (1 - mo), lerp(a[2], b[2], mo));
        m.position.copy(pos[i]!);
        l.position.copy(pos[i]!);
        pop(m, t, at);
        pop(l, t, at + 0.15, 169.7); // drawn on top of everything, so it must be gone before the nodes sink
        const c = m.material.color.copy(col(C.blue));
        c.lerp(col(C.amber), turn(DFS, i) * (1 - seg(t, 160.7, 161.1)));
        c.lerp(col(C.mint), turn(BFS, i) * (1 - seg(t, 164.2, 164.7)));
        c.lerp(col(C.mint), turn(CITY, i) * (1 - seg(t, WALK - 0.2, WALK + 0.1)));
        const r = route.indexOf(i);
        if (r >= 0) c.lerp(col(C.amber), seg(t, WALK + r * LEG - 0.1, WALK + r * LEG + 0.1));
      });
      edges.forEach((e) => {
        const at = e.i > 5 ? 165 + (e.i - 6) * 0.07 : 154.5 + level[e.b]! * 0.35;
        link(e.m, pos[e.a]!, pos[e.b]!, outCubic(seg(t, at, at + 0.4)));
        const r = routeEdges.indexOf(e.i);
        e.m.material.color.copy(col(C.white)).lerp(col(C.amber), r < 0 ? 0 : seg(t, WALK + r * LEG + 0.1, WALK + r * LEG + 0.5));
      });
      town.visible = t > 164.8;
      spots.forEach((s, i) => {
        const h = s[1] * outBack(seg(t, 164.9 + i * 0.02, 165.5 + i * 0.02));
        put(town, i, s[0], h / 2, s[2], h > 0 ? 1 : 0, h);
        town.setColorAt(i, K.copy(col([C.white, C.card, C.pink, C.white, C.mint][i % 5]!)));
      });
      flush(town);
      const w = clamp((t - WALK) / LEG, 0, 3), j = Math.min(2, Math.floor(w));
      const on = outBack(seg(t, 166.6, 167.1));
      bit.g.visible = on > 0.01;
      bit.g.scale.setScalar(Math.max(on, 0.001));
      bit.g.position.lerpVectors(pos[route[j]!]!, pos[route[j + 1]!]!, smooth(w - j));
      bit.g.position.y += 1.05 + Math.sin(Math.PI * (w - j)) * 0.7;
      bit.pose(t, w > 0 && w < 3 ? 1 : 0);
      const o = t < 160.9 ? DFS : t < 165 ? BFS : CITY;
      if (t > WALK) return [bit.g.position.x + 0.7, bit.g.position.y + 1.4, bit.g.position.z];
      const n = pos[o.order[clamp(Math.floor((t - o.at) / o.gap), 0, 6)]!]!;
      return [n.x + 0.9, n.y + 0.4, n.z + 0.5];
    },
  };
}

/* ============ 8 · Big-O curves and what comes next ============ */
function bigO(k: Kit): Beat {
  const g = new THREE.Group();
  const W = 13, H = 8.4;
  const ax = k.box(W + 1, 0.24, 0.5, C.ink, 0.08), ay = k.box(0.24, H + 0.6, 0.5, C.ink, 0.08);
  g.add(ax, ay);
  const mk = (f: (u: number) => number, umax: number, c: string, tag: string, name: string, at: number, off: V3) => {
    const pts = Array.from({ length: 40 }, (_, i) => { const u = (i / 39) * umax; return new THREE.Vector3(u * W, 0.4 + f(u), 0.1); });
    const tb = k.tube(new THREE.CatmullRomCurve3(pts), c, 0.17, false, 90);
    const ball = k.sphere(0.42, c);
    const l = k.label(name, { h: 1.6, tag }, true);
    const e = pts[39]!;
    l.position.set(e.x + off[0], e.y + off[1], 0.4);
    g.add(tb.mesh, ball, l);
    return { tb, ball, l, at, e };
  };
  const curves = [
    mk(() => 0.7, 1, C.mint, '#b4f0c4', 'O(1)', 170.7, [-1.6, 1.4, 0]),
    mk((u) => 0.3 + u * 4.8, 1, C.amber, '#ffd49a', 'O(n)', 171.8, [-1.4, 1.5, 0]),
    mk((u) => 0.2 + u * u * 20, 0.62, C.coral, '#ffc4d2', 'O(n²)', 172.9, [-3, 0.1, 0]),
  ];
  const cols = k.instanced(k.rounded(0.8, 1, 0.8, 0.07), 24);
  g.add(cols);
  const topics = ['sorting', 'searching', 'heaps', 'recursion', 'bits'].map((s, i) => {
    const b = k.block(6.4, 1.5, 2.2, MARKERS[i]!, s, 1.45);
    g.add(b.g);
    return b;
  });
  const bit = k.buddy();
  g.add(bit.g);

  return {
    from: 170, to: 200, g,
    update(t) {
      const a = smooth(seg(t, 169.2, 170));
      ax.scale.x = Math.max(0.01, a);
      ax.position.set(((W + 1) / 2) * a, 0.14, 0);
      ay.scale.y = Math.max(0.01, a);
      ay.position.set(0, ((H + 0.6) / 2) * a, 0);
      let f: V3 | null = null;
      curves.forEach((c) => {
        const p = smooth(seg(t, c.at, c.at + 1.1));
        c.tb.draw(p);
        c.ball.visible = p > 0.01;
        c.ball.position.copy(c.tb.curve.getPointAt(p));
        c.ball.scale.setScalar(1 + 0.12 * Math.sin(t * 4 + c.at));
        pop(c.l, t, c.at + 0.9);
        if (t > c.at) f = [c.ball.position.x + 0.4, c.ball.position.y, 0.3];
      });
      // three little bar rows behind the curves: same n, very different work
      for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) {
        const u = (i + 1) / 8.4;
        const h = r === 0 ? 0.6 : r === 1 ? 0.3 + u * 4.4 : u < 0.62 ? 0.2 + u * u * 20 : 0;
        const p = h > 0 ? outBack(seg(t, 170.9 + r * 1.1 + i * 0.08, 171.5 + r * 1.1 + i * 0.08)) : 0;
        put(cols, r * 8 + i, u * W - 0.5, (h * p) / 2, -2 - r * 1.5, p > 0 ? 1 : 0, Math.max(h * p, 0.001));
        cols.setColorAt(r * 8 + i, K.copy(col(C.white)).lerp(col([C.mint, C.amber, C.coral][r]!), 0.5));
      }
      flush(cols);
      topics.forEach((b, i) => {
        const at = 175 + i * 0.42;
        b.g.visible = t > at;
        b.g.position.set(20.6 + (i % 2 ? 0.35 : -0.35), lerp(13, 0.78 + i * 1.56, bounce(seg(t, at, at + 0.7))), 0);
        b.g.rotation.y = (i % 2 ? -1 : 1) * 0.05 + Math.sin(t * 1.2 + i) * 0.02;
      });
      const q = seg(t, 177.2, 177.9);
      bit.g.visible = q > 0;
      bit.g.position.set(20.3, lerp(15, 7.8, bounce(q)), 0);
      bit.pose(t, q < 1 ? 1 : 0);
      return f;
    },
  };
}

export const buildBeats = (k: Kit): Beat[] => [hook, ram, arrays, growth, linked, orders, hash, graph, bigO].map((f) => f(k));
