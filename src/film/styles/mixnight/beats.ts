import * as THREE from 'three';
import { arc, bounce, C, clamp, col, hold, hop, Kit, lerp, outBack, outCubic, PASTELS, pop, rnd, seg, smooth, TX, type V3 } from './kit';

/** One stop on the tabletop. `update` sets every animated property from t alone. */
export interface Beat { from: number; to: number; g: THREE.Group; update: (t: number) => void }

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

/* ============ 0 · hook: a phone whose apps turn into data structures ============ */
function hook(k: Kit): Beat {
  const g = new THREE.Group();
  const phone = new THREE.Group();
  phone.add(k.box(4.7, 8.4, 0.6, C.slate, 0.3));
  const screen = k.box(4.2, 7.8, 0.12, C.ink, 0.06);
  screen.position.z = 0.29;
  phone.add(screen);
  phone.position.set(-8.6, 4.1, 0);
  phone.rotation.set(-0.24, 0.3, 0);
  phone.updateMatrix();
  g.add(phone);

  const spot = (i: number): V3 => [((i % 3) - 1) * 1.28, 2.75 - Math.floor(i / 3) * 1.38, 0.5];
  const heroes = [4, 7, 11];
  const icons = Array.from({ length: 15 }, (_, i) => {
    const m = k.box(0.98, 0.98, 0.34, PASTELS[(i * 5 + Math.floor(i / 3)) % 6]!, 0.16);
    if (!heroes.includes(i)) phone.add(m); else g.add(m);
    return m;
  });
  const ring = k.glow(C.white, 3);
  g.add(ring);

  const px = [-1.6, 4.3, 10.4];
  const at = [3.4, 5.8, 8.2];
  const names = ['contacts', 'undo', 'maps'];
  const heroCol = [C.blue, C.amber, C.mint];
  const pads = px.map((x) => { const m = k.box(5, 0.4, 4.4, C.deep, 0.18); m.position.set(x, 0.2, 0); g.add(m); return m; });
  const tags = names.map((n, i) => { const l = k.label(n, { h: 1.35, pill: heroCol[i] }); l.position.set(px[i]!, 0.9, 3.4); g.add(l); return l; });

  // contacts: a small wall, one drawer slides out
  const drawers = Array.from({ length: 12 }, (_, i) => {
    const m = k.box(1.1, 1.1, 1.1, i === 6 ? C.mint : C.blue, 0.14);
    g.add(m);
    return m;
  });
  // undo: plates
  const plates = Array.from({ length: 5 }, (_, i) => {
    const m = k.box(3.4, 0.68, 2.7, PASTELS[(i + 1) % 6]!, 0.2);
    g.add(m);
    return m;
  });
  // maps: tiny graph
  const gp = ([[-1.7, 1.3, 0.9], [-0.9, 3.7, -0.6], [0.3, 1.9, 0.4], [1.0, 4.4, -0.4], [1.9, 2.3, 0.7]] as V3[]).map((v) => new THREE.Vector3(v[0] + px[2]!, v[1], v[2]));
  const ge = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4]] as const;
  const balls = gp.map((p) => { const m = k.sphere(0.5, C.blue); m.position.copy(p); g.add(m); return m; });
  const cyl = k.geo('cyl.1', () => new THREE.CylinderGeometry(0.1, 0.1, 1, 10));
  const wires = ge.map(() => { const m = k.mesh(cyl, C.grey); g.add(m); return m; });
  const v = new THREE.Vector3();

  return {
    from: 0, to: 15, g,
    update(t) {
      phone.position.y = 4.1 + Math.sin(t * 1.1) * 0.06;
      phone.updateMatrix();
      let ringOn = 0;
      icons.forEach((m, i) => {
        const h = heroes.indexOf(i);
        const wob = Math.sin(t * 1.6 + i * 0.8) * 0.05;
        const s = spot(i);
        if (h < 0) { m.position.set(s[0], s[1], s[2] + wob); return; }
        const a = at[h]!;
        v.set(s[0], s[1], s[2] + wob + 0.5 * smooth(seg(t, a - 0.5, a))).applyMatrix4(phone.matrix);
        const tap = hold(t, a - 0.7, a + 0.2, 0.35);
        if (tap > ringOn) { ringOn = tap; ring.position.copy(v); ring.position.z += 0.5; ring.scale.setScalar(2 + (t - a + 0.7) * 3); }
        const p = smooth(seg(t, a, a + 1.1));
        hop(m, [v.x, v.y, v.z], [px[h]!, 0.7, 0], p, 2.6);
        m.rotation.set(lerp(-0.24, Math.PI * 2, p), lerp(0.3, 0, p), 0);
        m.scale.setScalar(Math.max(0.001, (1 + 0.7 * Math.sin(Math.PI * p)) * (1 - seg(t, a + 1.05, a + 1.35))));
      });
      (ring.material as THREE.SpriteMaterial).opacity = ringOn * 0.9;
      pads.forEach((m, i) => pop(m, t, at[i]! + 0.3));
      tags.forEach((m, i) => pop(m, t, at[i]! + 1.4));
      drawers.forEach((m, i) => {
        pop(m, t, at[0]! + 1.1 + i * 0.06);
        const out = i === 6 ? smooth(seg(t, 5.8, 6.6)) * (0.8 + 0.2 * Math.sin(t * 2)) : 0;
        m.position.set(px[0]! + ((i % 4) - 1.5) * 1.18, 1 + Math.floor(i / 4) * 1.18, -0.4 + out * 1.2);
      });
      plates.forEach((m, i) => {
        const a = at[1]! + 1.1 + i * 0.22;
        m.visible = t > a;
        const lift = i === 4 ? hold(t, 8.8, 11, 0.6) + hold(t, 12, 14.4, 0.6) : 0;
        m.position.set(px[1]! + lift * 0.7, lerp(8, 0.78 + i * 0.76, bounce(seg(t, a, a + 0.5))) + lift * 1.5, 0);
        m.rotation.z = -lift * 0.16;
      });
      balls.forEach((m, i) => {
        pop(m, t, at[2]! + 1.1 + i * 0.12);
        const onRoute = [0, 2, 4, 3].indexOf(i);
        m.material.color.copy(col(C.blue)).lerp(col(C.mint), onRoute < 0 ? 0 : seg(t, 10.6 + onRoute * 0.5, 10.9 + onRoute * 0.5));
      });
      wires.forEach((m, i) => {
        link(m, gp[ge[i]![0]]!, gp[ge[i]![1]]!, outCubic(seg(t, 9.7 + i * 0.08, 10.2 + i * 0.08)));
        const r = [1, 4, 5].indexOf(i);
        m.material.color.copy(col(C.grey)).lerp(col(C.mint), r < 0 ? 0 : seg(t, 10.8 + r * 0.5, 11.2 + r * 0.5));
      });
    },
  };
}

/* ============ 1 · RAM ============ */
function ram(k: Kit): Beat {
  const g = new THREE.Group();
  const N = 22, ROWS = 8, PITCH = 1.7;
  const X = (i: number) => (i - 6) * PITCH;
  const slabs = k.instanced(k.rounded(1.52, 1.7, 1.52, 0.16), N * ROWS);
  g.add(slabs);
  const addr = Array.from({ length: N }, (_, i) => {
    const h = new THREE.Group();
    h.add(k.text(`$${i}`, { h: 0.95, color: TX.purple }));
    h.position.set(X(i), 0.52, 0.94);
    g.add(h);
    return h;
  });
  const rail = k.box(N * PITCH + 0.3, 1.02, 1.84, C.deep, 0.14);
  rail.position.x = X((N - 1) / 2);
  g.add(rail);
  // the byte that opens up: letter "a" = 01100001
  const A = 2;
  const letter = k.text('a', { h: 1.4, color: TX.amber });
  g.add(letter);
  const bits = [...'01100001'].map((b) => {
    const o = k.block(1.12, 1.12, 1.12, b === '1' ? C.amber : C.slate, b, 0.95, b === '1' ? C.ink : C.grey);
    g.add(o.g);
    return o.g;
  });
  const halo = k.glow(C.amber, 7);
  g.add(halo);
  // whole numbers: 4 slabs each
  const ints = [5, 3, 9].map((n, j) => {
    const b = k.block(PITCH * 4 - 0.2, 1.25, 1.4, C.amber, String(n), 1.2);
    g.add(b.g);
    return { g: b.g, x: X(4 + j * 4 + 1.5), at: 29.6 + j * 1.2 };
  });
  const four = k.label('4 bytes', { h: 1.35, pill: C.purple });
  four.position.set(ints[0]!.x, 5.4, 0);
  g.add(four);
  const jumps = [0, 1].map((j) => {
    const a = ints[j]!.x, b = ints[j + 1]!.x;
    const tb = k.tube(arc([a + 0.6, 4.15, 0], [b - 0.6, 4.5, 0], 2.4), C.purple, 0.09);
    g.add(tb.mesh, tb.tip);
    const l = k.label('+4', { h: 1.2, color: TX.purple });
    l.position.set((a + b) / 2, 6.95, 0);
    g.add(l);
    return { tb, l, at: 33 + j * 1 };
  });
  const tabCols = [C.purple, C.blue, C.mint, C.coral, C.amber];

  return {
    from: 15, to: 40, g,
    update(t) {
      const lift = hold(t, 21.6, 28.9, 0.9);
      for (let r = 0; r < ROWS; r++) for (let i = 0; i < N; i++) {
        const id = r * N + i;
        const a = r === 0 ? 14.4 + i * 0.12 : 35.4 + r * 0.16 + i * 0.03;
        const p = outBack(seg(t, a, a + 0.7));
        const breathe = Math.sin(t * 1.5 - i * 0.45 - r * 0.6) * 0.07;
        const up = r === 0 && i === A ? lift * 2.4 : 0;
        put(slabs, id, X(i), -0.95 + p * 1.82 + breathe + up + (r === 0 ? 1 : 0), -r * 2.05, p > 0 ? 1 : 0.001);
        K.set(C.slate);
        if (r === 0) {
          if (i === A) K.lerp(col(C.deep), lift);
          const j = Math.floor((i - 4) / 4);
          const n = ints[j];
          if (n) K.lerp(col(C.purple), seg(t, n.at + 0.4 + ((i - 4) % 4) * 0.1, n.at + 0.7 + ((i - 4) % 4) * 0.1));
          // reading wave as the addresses are counted
          K.lerp(col(C.blue), hold(t, 17.4 + i * 0.16, 18.1 + i * 0.16, 0.3) * 0.8);
        } else {
          const tab = Math.floor(i / 4) + r * 7;
          K.lerp(col(tabCols[tab % 5]!), smooth(seg(t, 36.4 + rnd(tab) * 2.4, 36.8 + rnd(tab) * 2.4)) * 0.9);
        }
        slabs.setColorAt(id, K);
      }
      flush(slabs);
      rail.position.y = lerp(-0.6, 0.51, smooth(seg(t, 14, 15.2)));
      addr.forEach((o, i) => { pop(o, t, 17.3 + i * 0.16); });
      letter.visible = lift > 0.3;
      letter.position.set(X(A), 1.87 + lift * 2.4, 0.8);
      halo.position.set(X(A), 4, 0);
      (halo.material as THREE.SpriteMaterial).opacity = lift * 0.28;
      bits.forEach((o, i) => {
        const p = outBack(seg(t, 22.7 + i * 0.14, 23.4 + i * 0.14)) * (1 - smooth(seg(t, 27.8, 28.5)));
        o.visible = p > 0.01;
        o.scale.setScalar(Math.max(p, 0.001));
        o.position.set(lerp(X(A), X(A) + (i - 3.5) * 1.3, p), lerp(4.3, 6.7, p) + Math.sin(t * 2 + i * 0.7) * 0.07, 0.4);
        o.rotation.y = (1 - clamp(p)) * 3;
      });
      ints.forEach((n) => {
        const p = bounce(seg(t, n.at, n.at + 0.7));
        n.g.visible = t > n.at;
        n.g.position.set(n.x, lerp(13, 3.42, p), 0);
      });
      pop(four, t, 31.4, 33.2);
      jumps.forEach((o) => { o.tb.draw(smooth(seg(t, o.at, o.at + 0.9)) * (t < 40.5 ? 1 : 0)); pop(o.l, t, o.at + 0.6); });
    },
  };
}

/* ============ 2 · arrays ============ */
function arrays(k: Kit): Beat {
  const g = new THREE.Group();
  const vals = [5, 2, 9, 4, 7, 1, 8, 3];
  const X = (i: number) => (i - 3.5) * 2.15;
  const row = new THREE.Group();
  g.add(row);
  const cells = vals.map((v, i) => {
    const b = k.block(1.98, 1.98, 1.98, C.amber, String(v), 1.75);
    const idx = new THREE.Group();
    idx.add(k.text(String(i), { h: 1.2, color: TX.blue }));
    idx.position.set(X(i), 0.62, 1.2);
    const ad = new THREE.Group();
    ad.add(k.text(`$${100 + i * 4}`, { h: 0.86, color: TX.purple }));
    ad.position.set(X(i), 0.35, 3.1);
    ad.rotation.x = -0.6;
    row.add(b.g, idx, ad);
    return { ...b, idx, ad };
  });
  const shelf = k.box(8 * 2.15 + 0.3, 1.2, 2.36, C.deep, 0.16);
  row.add(shelf);
  const jumps = [{ i: 5, at: 48 }, { i: 2, at: 52 }].map((j) => {
    const tb = k.tube(arc([X(0), 3.3, 0], [X(j.i), 4.9, 0], j.i === 5 ? 4.2 : 3), C.mint, 0.12);
    const l = k.label('1 step', { h: 1.3, pill: C.mint });
    l.position.set((X(0) + X(j.i)) / 2, j.i === 5 ? 7.2 : 7.5, 0.4);
    row.add(tb.mesh, tb.tip, l);
    return { ...j, tb, l };
  });

  // a photo: 18 x 11 pixels, a sunset over hills
  const W = 18, H = 11, PX = 0.82;
  const wall = k.instanced(k.rounded(0.76, 0.76, 0.76, 0.12), W * H, 0.22, 0.6);
  g.add(wall);
  const pixel = (r: number, c: number) => {
    const sun = Math.hypot(c - 12, r - 4.6);
    const hill1 = 7.2 - 2.4 * Math.exp(-(((c - 4) / 3) ** 2));
    const hill2 = 8.6 - 1.6 * Math.exp(-(((c - 13) / 4) ** 2));
    if (r >= hill2) return '#1f8460';
    if (r >= hill1) return '#24626e';
    if (sun < 2.3) return '#fff1c4';
    return ['#2b2f6b', '#3d3f8f', '#5a4fae', '#7d5cc0', '#b36bb8', '#e07f9b', '#f59a76', '#ffbe6b'][Math.min(7, r)]!;
  };
  const wx = (c: number) => (c - (W - 1) / 2) * PX;
  const wy = (r: number) => 0.55 + (H - 1 - r) * PX;
  const picks = [{ n: 3, at: 59.2, to: 61 }, { n: 137, at: 61.4, to: 63.4 }].map((p) => {
    const c = p.n % W, r = Math.floor(p.n / W);
    const l = k.label(`pixel ${p.n}`, { h: 1.35, pill: C.mint });
    l.position.set(wx(c) + 0.6, wy(r) - 1.6, 1.8);
    const gl = k.glow(C.mint, 5);
    gl.position.set(wx(c), wy(r), 1.4);
    g.add(l, gl);
    return { ...p, l, gl };
  });

  return {
    from: 40, to: 65, g,
    update(t) {
      const gone = smooth(seg(t, 55, 56.4));
      row.position.y = -gone * 9;
      row.visible = gone < 1;
      shelf.position.y = lerp(-0.7, 0.6, smooth(seg(t, 39.2, 40.6)));
      cells.forEach((c, i) => {
        const a = 40 + i * 0.28;
        c.g.visible = t > a;
        const chosen = jumps.reduce((m, j) => Math.max(m, j.i === i ? hold(t, j.at + 0.8, j.at + 3.1, 0.35) : 0), 0);
        const roll = Math.sin(clamp((t - 44 - i * 0.12) / 0.6) * Math.PI) * 0.35;
        c.g.position.set(X(i), lerp(12, 2.2, bounce(seg(t, a, a + 0.75))) + chosen * 0.75 + roll, 0);
        c.mat.color.copy(col(C.amber)).lerp(col(C.mint), chosen);
        pop(c.idx, t, 43.2 + i * 0.1);
        pop(c.ad, t, 45 + i * 0.1);
      });
      jumps.forEach((j) => {
        j.tb.draw(t > j.at + 3.3 ? 0 : smooth(seg(t, j.at, j.at + 0.85)));
        pop(j.l, t, j.at + 0.9, j.at + 3.3);
      });
      for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
        const id = r * W + c;
        const a = 55.6 + c * 0.08 + (H - r) * 0.06;
        const p = outCubic(seg(t, a, a + 0.9));
        const pick = picks.reduce((m, q) => Math.max(m, q.n === id ? hold(t, q.at, q.to, 0.4) : 0), 0);
        const wave = Math.sin(t * 1.7 - c * 0.5 + r * 0.3) * 0.09;
        put(wall, id, wx(c), lerp(-9, wy(r), p), -1 + wave + pick * 1.9, p > 0 ? 1 + pick * 0.35 : 0);
        const dim = picks.reduce((m, q) => Math.max(m, hold(t, q.at, q.to, 0.4)), 0) * (1 - pick) * 0.35;
        K.set(pixel(r, c)).lerp(col(C.deep), dim);
        wall.setColorAt(id, K);
      }
      wall.visible = t > 55;
      flush(wall);
      picks.forEach((q) => { pop(q.l, t, q.at + 0.3, q.to); (q.gl.material as THREE.SpriteMaterial).opacity = hold(t, q.at, q.to, 0.4) * 0.6; });
    },
  };
}

/* ============ 3 · dynamic arrays ============ */
const PUSH_COST = [1, 2, 3, 1, 5, 1, 1, 1, 9, 1, 1, 1, 1, 1, 1, 1];
function growth(k: Kit): Beat {
  const g = new THREE.Group();
  const X = (i: number) => (i - 3.5) * 2.2;
  const zOld = 2.8, zNew = -1.8, Y = 1.4;
  const rowG = new THREE.Group();
  g.add(rowG);
  const tray = (i: number, z: number, c: string) => { const m = k.box(2.12, 0.4, 2.3, c, 0.14); rowG.add(m); m.position.set(X(i), 0.2, z); return m; };
  const oldT = [0, 1, 2, 3].map((i) => tray(i, zOld, C.slate));
  const newT = Array.from({ length: 8 }, (_, i) => tray(i, zNew, C.mint));
  const items = [3, 8, 1, 6].map((v) => { const b = k.block(1.85, 1.85, 1.85, C.amber, String(v), 1.6); rowG.add(b.g); return b; });
  const extra = k.block(1.85, 1.85, 1.85, C.blue, '9', 1.6);
  rowG.add(extra.g);
  const full = k.label('full!', { h: 1.4, pill: C.coral });
  full.position.set(X(4) + 0.3, 0.9, zOld + 0.6);
  rowG.add(full);
  const twice = k.label('twice as big', { h: 1.35, pill: C.mint });
  twice.position.set(X(6), 0.6, zNew + 3.6);
  rowG.add(twice);

  // cost chart
  const chart = new THREE.Group();
  g.add(chart);
  const U = 0.66;
  const bx = (i: number) => (i - 7.5) * 1.2;
  const bars = PUSH_COST.map((c, i) => {
    const m = k.mesh(k.rounded(0.96, 1, 1.2, 0.1), c > 1 ? C.coral : C.mint);
    chart.add(m);
    const l = c > 1 ? k.label(String(c), { h: 1.25, color: TX.coral }) : null;
    if (l) { l.position.set(bx(i), c * U + 0.75, 0); chart.add(l); }
    return { m, l, h: c * U, at: 80.8 + i * 0.27 };
  });
  const avg = k.box(1, 0.1, 1.9, C.amber, 0.05);
  avg.material.emissiveIntensity = 0.35;
  avg.material.transparent = true;
  avg.material.opacity = 0.85;
  chart.add(avg);
  const avgL = k.label('about 2 each', { h: 1.35, pill: C.amber });
  avgL.position.set(bx(13), 2.55, 0.5);
  chart.add(avgL);

  return {
    from: 65, to: 90, g,
    update(t) {
      const gone = smooth(seg(t, 79.4, 80.8));
      rowG.position.y = -gone * 8;
      rowG.visible = gone < 1;
      const bump = hold(t, 69.2, 70.1, 0.3) + hold(t, 70.1, 70.9, 0.3);
      oldT.forEach((m, i) => {
        const p = outBack(seg(t, 64.9 + i * 0.15, 65.6 + i * 0.15)) * (1 - smooth(seg(t, 77.4, 78.4)));
        m.position.y = -1 + p * 1.2;
        m.material.color.copy(col(C.slate)).lerp(col(C.coral), bump);
      });
      newT.forEach((m, i) => {
        const p = outBack(seg(t, 71.2 + i * 0.13, 71.9 + i * 0.13));
        m.position.y = -1 + p * 1.2;
        m.material.color.copy(col(C.slate)).lerp(col(C.mint), 0.55 * (1 - seg(t, 72.4, 74)) + 0.15);
      });
      items.forEach((b, i) => {
        const a = 66 + i * 0.35;
        b.g.visible = t > a;
        const h = smooth(seg(t, 73.2 + i * 0.85, 74 + i * 0.85));
        hop(b.g, [X(i), lerp(11, Y, bounce(seg(t, a, a + 0.7))), zOld], [X(i), Y, zNew], h, 3);
        b.g.rotation.x = -h * Math.PI * 2;
        b.g.position.x += Math.sin(t * 40) * 0.05 * bump;
      });
      // the new value arrives, bumps against the full row twice, waits, then drops into its slot
      const come = smooth(seg(t, 67.8, 69));
      extra.g.visible = t > 67.8;
      const drop = smooth(seg(t, 77.2, 78.2));
      hop(extra.g, [lerp(16, X(4) + 0.5 + 1.7 * smooth(seg(t, 71, 72)), come) - bump * 0.35, 3.6 + 1.3 * smooth(seg(t, 71, 72)) + Math.sin(t * 2.2) * 0.14, zOld], [X(4), Y, zNew], drop, 1.6);
      extra.mat.color.copy(col(C.blue)).lerp(col(C.coral), bump * 0.8);
      pop(full, t, 69.4, 71.4);
      pop(twice, t, 72.3, 75.2);
      chart.visible = t > 80;
      bars.forEach((b, i) => {
        const p = outBack(seg(t, b.at, b.at + 0.55));
        const pulse = 1 + 0.05 * Math.sin(t * 3 - i * 0.5) * seg(t, 86, 87);
        const h = Math.max(0.001, b.h * p * pulse);
        b.m.scale.set(1, h, 1);
        b.m.visible = p > 0;
        b.m.position.set(bx(i), h / 2, 0);
        if (b.l) pop(b.l, t, b.at + 0.4);
      });
      const w = smooth(seg(t, 85.6, 86.8));
      avg.visible = w > 0.01;
      avg.scale.x = Math.max(0.01, w * 19.4);
      avg.position.set(-9.7 + w * 9.7, 2 * U, 0);
      pop(avgL, t, 86.6);
    },
  };
}

/* ============ 4 · linked list ============ */
function linked(k: Kit): Beat {
  const g = new THREE.Group();
  const spots: V3[] = [[-9.2, 0, 2.2], [-4.6, 0, -2.8], [0.1, 0, 2.4], [4.7, 0, -2.6], [9.3, 0, 1.6]];
  const vals = [12, 7, 31, 5, 20];
  const addrs = ['$340', '$64', '$512', '$128', '$800'];
  const head: V3 = [-14.4, 0, -1.6];
  const node = (v: number, a: string, p: V3, c: string) => {
    const o = new THREE.Group();
    const b = k.block(2.3, 1.9, 1.9, c, String(v), 1.5);
    const ptr = k.box(1, 1.9, 1.9, C.purple);
    const foot = k.box(3.7, 0.95, 2.1, C.deep, 0.14);
    foot.position.set(0, 0.47, 0);
    o.add(foot);
    b.g.position.set(-0.5, 1.9, 0);
    ptr.position.set(1.2, 1.9, 0);
    const eye = k.sphere(0.26, C.ink);
    eye.position.set(1.2, 2.88, 0);
    const ad = new THREE.Group();
    ad.add(k.text(a, { h: 0.95, color: TX.purple }));
    ad.position.set(0, 0.48, 1.07);
    const disc = k.mesh(k.geo('disc', () => new THREE.CylinderGeometry(0.98, 0.98, 0.14, 40)), C.ink);
    const hub = k.mesh(k.geo('hub', () => new THREE.CylinderGeometry(0.42, 0.42, 0.17, 24)), c === C.mint ? C.mint : C.coral);
    const dot = k.mesh(k.geo('dot', () => new THREE.BoxGeometry(0.7, 0.16, 0.08)), C.grey);
    dot.position.set(0.62, 0.01, 0);
    disc.add(hub, dot);
    o.add(b.g, ptr, eye, ad, disc);
    o.position.set(...p);
    g.add(o);
    return { o, b, disc, p };
  };
  const nodes = spots.map((p, i) => node(vals[i]!, addrs[i]!, p, C.blue));
  const first = node(99, '$256', head, C.mint);
  const mk = (a: V3, b: V3, c: string) => {
    const tb = k.tube(arc([a[0] + 1.2, 3.05, a[2]], [b[0] - 0.5, 3.3, b[2]], 3), c, 0.1);
    g.add(tb.mesh, tb.tip);
    return tb;
  };
  const arcs = spots.slice(1).map((p, i) => mk(spots[i]!, p, C.purple));
  const headArc = mk(head, spots[0]!, C.mint);
  const end = k.label('end', { h: 1.2, pill: C.grey });
  end.position.set(12.1, 4, 1.6);
  g.add(end);
  const walker = k.sphere(0.42, C.amber, 0.8);
  const wg = k.glow(C.amber, 4.4);
  // the names used in the code, following what they point at
  const nodeL = k.label('node', { h: 1.5, pill: C.amber });
  const headL = k.label('head', { h: 1.5, pill: C.mint });
  g.add(walker, wg, nodeL, headL);

  return {
    from: 90, to: 115, g,
    update(t) {
      const reached = (i: number) => (i === 0 ? 97.2 : 97.2 + i * 1.9);
      nodes.forEach((n, i) => {
        pop(n.o, t, 90.2 + [0, 0.9, 0.35, 1.5, 1.2][i]!, Infinity, 0.7);
        const lit = hold(t, reached(i), reached(i) + (i === 4 ? 2.4 : 1.4), 0.3);
        n.o.position.y = lit * 0.35 + Math.sin(t * 1.3 + i * 1.7) * 0.05;
        n.b.mat.color.copy(col(C.blue)).lerp(col(C.amber), lit);
      });
      arcs.forEach((a, i) => {
        a.draw(smooth(seg(t, 93 + i * 0.7, 93.9 + i * 0.7)));
        const lit = hold(t, reached(i) + 0.3, reached(i + 1) + 0.3, 0.3);
        a.mesh.material.emissiveIntensity = 0.35 + lit * 0.7;
      });
      pop(end, t, 96);
      const w = clamp((t - 97.5) / 1.9, 0, 4);
      const i = Math.min(3, Math.floor(w));
      const u = smooth(clamp((w - i) / 0.72));
      const on = hold(t, 96.6, 106.4, 0.4);
      const q = arcs[i]!.curve.getPoint(u);
      walker.visible = wg.visible = on > 0.01;
      walker.position.copy(q);
      walker.position.y += 0.35;
      wg.position.copy(walker.position);
      walker.scale.setScalar(Math.max(on, 0.001));
      (wg.material as THREE.SpriteMaterial).opacity = on * 0.75;
      nodeL.visible = on > 0.01;
      nodeL.scale.setScalar(Math.max(on, 0.001));
      nodeL.position.copy(walker.position);
      nodeL.position.y += 1.5;
      pop(headL, t, 95.6);
      const hm = smooth(seg(t, 109.2, 110.2));
      headL.position.set(lerp(spots[0]![0], head[0], hm) - 1.1, 4.9 + Math.sin(Math.PI * hm) * 1.4, lerp(spots[0]![2], head[2], hm));
      first.o.visible = t > 107;
      first.o.scale.setScalar(1);
      first.o.position.set(head[0], lerp(11, 0, bounce(seg(t, 107, 107.8))), head[2]);
      headArc.draw(smooth(seg(t, 108, 109)));
      headArc.mesh.material.emissiveIntensity = 0.5 + 0.4 * hold(t, 108, 111);
      [first, ...nodes].forEach((n, j) => {
        const p = outBack(seg(t, 110.9 + j * 0.22, 111.6 + j * 0.22));
        n.disc.visible = p > 0.01;
        n.disc.scale.setScalar(Math.max(p, 0.001));
        n.disc.position.set(-0.5, 1.95, 1.04);
        n.disc.rotation.set(Math.PI / 2, t * 1.8 + j, 0, 'XYZ');
      });
    },
  };
}

/* ============ 5 · stack and queue ============ */
function orders(k: Kit): Beat {
  const g = new THREE.Group();
  const SX = -5;
  const base = k.box(6, 0.4, 4.4, C.deep, 0.18);
  base.position.set(SX, 0.2, 0);
  g.add(base);
  const PH = 1.3;
  const plates = ['type', 'bold', 'paste', 'crop'].map((s, i) => {
    const b = k.block(5, 1.2, 3.5, [C.blue, C.purple, C.amber, C.coral][i]!, s, 1.1);
    g.add(b.g);
    return { ...b, inAt: 115.6 + i * 1.25, outAt: i === 3 ? 121.7 : i === 2 ? 123.3 : Infinity };
  });
  const key = k.block(4.2, 1.1, 2.2, C.white, 'undo', 1.05);
  key.g.rotation.x = 0.0;
  const keyBase = k.box(4.7, 0.5, 2.7, C.deep, 0.16);
  keyBase.position.set(2.6, 0.25, 2.2);
  g.add(key.g, keyBase);
  const topL = k.label('top', { h: 1.2, pill: C.mint });
  g.add(topL);

  // conveyor
  const QX = 18, L = 19;
  const belt = new THREE.Group();
  g.add(belt);
  const bed = k.box(L, 0.7, 3, C.deep, 0.3);
  bed.position.set(QX, 0.85, 0);
  belt.add(bed);
  const slats = k.instanced(k.rounded(0.9, 0.16, 2.6, 0.07), 17);
  (slats.material as THREE.MeshLambertMaterial).color.set(C.slate);
  belt.add(slats);
  [-7, 0, 7].forEach((x) => { const leg = k.box(0.7, 0.9, 2.2, C.slate, 0.12); leg.position.set(QX + x, 0.3, 0); belt.add(leg); });
  const GAP = 3.1, FRONT = QX + 7.4;
  const people = Array.from({ length: 12 }, (_, i) => {
    const b = k.block(2, 2, 2, PASTELS[(i + 1) % 6]!, String(i + 1), 1.7);
    g.add(b.g);
    return b;
  });
  const front = k.label('front', { h: 1.3, pill: C.mint });
  front.position.set(FRONT, 4.7, 0);
  const back = k.label('back', { h: 1.3, pill: C.coral });
  back.position.set(QX - 8, 4.7, 0);
  g.add(front, back);
  const STEP0 = 126.6, STEP = 1.5;

  return {
    from: 115, to: 135, g,
    update(t) {
      pop(base, t, 114.8);
      let top = 0;
      plates.forEach((p, i) => {
        const inn = seg(t, p.inAt, p.inAt + 0.7);
        const out = smooth(seg(t, p.outAt, p.outAt + 1));
        p.g.visible = inn > 0 && out < 1;
        top += outCubic(inn) - out;
        const y = 1.02 + i * PH;
        p.g.position.set(SX + out * 7, lerp(11, y, bounce(inn)) + Math.sin(out * Math.PI * 0.7) * 1.7, out * 1);
        p.g.rotation.z = -out * 0.9;
        p.g.scale.setScalar(Math.max(0.001, 1 - out ** 3));
      });
      pop(topL, t, 116.6);
      topL.position.set(SX - 4, 0.6 + Math.max(0.4, top) * PH - 0.2, 1);
      pop(keyBase, t, 119.8);
      const press = hold(t, 121.4, 121.9, 0.18) + hold(t, 123, 123.5, 0.18);
      pop(key.g, t, 119.9);
      key.g.position.set(2.6, 1.02 - press * 0.42, 2.2);
      key.mat.color.copy(col(C.white)).lerp(col(C.mint), press);

      const bp = outBack(seg(t, 123.8, 124.8));
      belt.position.y = -3 + bp * 3;
      belt.visible = bp > 0;
      let moved = 0;
      for (let s = 0; s < 6; s++) moved += smooth(seg(t, STEP0 + s * STEP, STEP0 + s * STEP + 0.8));
      const span = 17 * 1.1;
      for (let i = 0; i < 17; i++) put(slats, i, QX - span / 2 + 0.55 + (((i * 1.1 + moved * GAP) % span) + span) % span, 1.24, 0);
      slats.visible = bp > 0.1;
      flush(slats);
      people.forEach((b, i) => {
        const x = FRONT - (i - moved) * GAP;
        const arrive = outBack(seg(t, 124.6 + i * 0.25, 125.2 + i * 0.25)) * smooth(clamp((x - (QX - 10.2)) / 1.6));
        const served = clamp((x - FRONT) / GAP);
        const s = arrive * (1 - served ** 4);
        b.g.visible = s > 0.01;
        b.g.scale.setScalar(Math.max(s, 0.001));
        b.g.position.set(Math.min(x, FRONT + GAP), 2.36 + Math.sin(served * Math.PI * 0.75) * 3, 0);
        b.g.rotation.z = -served * 1.2;
      });
      pop(front, t, 125.6);
      pop(back, t, 126);
    },
  };
}

/* ============ 6 · hash map ============ */
export const KEYS = [{ k: 'alice', v: '1', b: 6 }, { k: 'brad', v: '2', b: 1 }, { k: 'cleo', v: '3', b: 3 }] as const;
function hash(k: Kit): Beat {
  const g = new THREE.Group();
  const CW = 3.5, CH = 3.1, WX = 5.4, D0 = 2.2;
  const cx = (b: number) => WX + ((b % 4) - 1.5) * CW;
  const cy = (b: number) => 0.35 + (b < 4 ? CH : 0) + CH / 2;
  const wall = new THREE.Group();
  g.add(wall);
  const backP = k.box(CW * 4 + 0.3, CH * 2 + 0.3, 0.25, C.deep, 0.1);
  backP.position.set(WX, 0.35 + CH, -D0 / 2);
  wall.add(backP);
  for (let i = 0; i < 3; i++) { const m = k.box(CW * 4 + 0.35, 0.26, D0, C.slate, 0.1); m.position.set(WX, 0.35 + i * CH, 0); wall.add(m); }
  for (let i = 0; i < 5; i++) { const m = k.box(0.26, CH * 2 + 0.2, D0, C.slate, 0.1); m.position.set(WX + (i - 2) * CW, 0.35 + CH, 0); wall.add(m); }
  const nums = Array.from({ length: 8 }, (_, b) => {
    const o = new THREE.Group();
    o.add(k.text(String(b), { h: 0.96, color: TX.blue }));
    o.position.set(cx(b), cy(b) - CH / 2 + 0.12, D0 / 2 + 0.24);
    wall.add(o);
    if (b % 4 === 0) { const lip = k.box(CW * 4 + 0.35, 0.86, 0.4, C.deep, 0.1); lip.position.set(WX, cy(b) - CH / 2 + 0.1, D0 / 2); wall.add(lip); }
    return o;
  });
  // the hash machine
  const MX = -6.6;
  const machine = new THREE.Group();
  const body = k.block(4.4, 3.4, 3.2, C.purple, 'hash', 1.5);
  body.g.position.y = 1.75;
  const funnel = k.mesh(k.geo('fun', () => new THREE.CylinderGeometry(1.75, 0.95, 1.1, 32, 1, true)), C.slate);
  funnel.material.side = THREE.DoubleSide;
  funnel.position.y = 3.95;
  const lamp = k.sphere(0.3, C.mint, 0.3);
  lamp.position.set(1.6, 2.9, 1.55);
  machine.add(body.g, funnel, lamp);
  machine.position.x = MX;
  g.add(machine);
  const T = [138, 141, 144];
  const LOOK = 147.6;
  const entries = KEYS.map((e, i) => {
    const b = k.block(3, 1.35, 1.4, [C.blue, C.amber, C.coral][i]!, e.k, 1);
    const n = k.label(`bucket ${e.b}`, { h: 1.5, pill: C.blue });
    n.position.set(MX, 6.3, 0.6);
    g.add(b.g, n);
    return { ...e, ...b, n, at: T[i]! };
  });
  const ask = k.block(3.2, 1.35, 1.4, C.mint, 'alice?', 1.1);
  const askN = k.label('bucket 6', { h: 1.5, pill: C.mint });
  askN.position.set(MX, 6.3, 0.6);
  g.add(ask.g, askN);
  const beam = k.tube(arc([MX + 1.6, 3.6, 1.4], [cx(6), cy(6) + 0.62, 2.6], 1.6), C.mint, 0.12);
  g.add(beam.mesh, beam.tip);
  const gl = k.glow(C.mint, 8);
  gl.position.set(cx(6), cy(6), 2);
  g.add(gl);
  // millions of other accounts, waiting behind the wall
  const NX = 30, NZ = 12;
  const crowd = k.instanced(k.geo('crowd', () => new THREE.BoxGeometry(0.95, 1, 0.95)), NX * NZ);
  g.add(crowd);

  return {
    from: 135, to: 155, g,
    update(t) {
      const wp = outCubic(seg(t, 134.8, 136.4));
      wall.position.y = -7 + wp * 7;
      nums.forEach((o, i) => pop(o, t, 136.2 + i * 0.1));
      let work = 0;
      const drop = (o: THREE.Object3D, a: number) => {
        const p = seg(t, a, a + 0.9);
        o.position.set(MX, lerp(10.5, 3.4, p * p), 0);
        o.scale.setScalar(lerp(1, 0.6, seg(p, 0.75, 1)));
        work = Math.max(work, hold(t, a + 0.8, a + 1.7, 0.25));
      };
      entries.forEach((e) => {
        e.g.visible = t > e.at;
        drop(e.g, e.at);
        const fly = smooth(seg(t, e.at + 1.6, e.at + 2.5));
        const found = e.b === 6 ? smooth(seg(t, 149.7, 150.3)) : 0;
        if (t > e.at + 0.9 && t < e.at + 1.6) e.g.visible = false;
        if (fly > 0) {
          // travel in front of the wall, then slide back into the bucket
          const inn = smooth(seg(fly, 0.72, 1));
          hop(e.g, [MX + 2.9, 2.6, 1.8], [cx(e.b), cy(e.b) - 0.28, 0], smooth(seg(fly, 0, 0.78)), 1.2);
          e.g.position.z = lerp(2.6, 0.2, inn) + found * 2.3;
          e.g.scale.setScalar(lerp(0.5, 1, fly) + found * 0.12);
        }
        e.mat.color.copy(col(e.b === 6 ? C.blue : e.b === 1 ? C.amber : C.coral)).lerp(col(C.mint), found);
        pop(e.n, t, e.at + 1.3, e.at + 2.8);
      });
      ask.g.visible = t > LOOK && t < LOOK + 0.9;
      drop(ask.g, LOOK);
      pop(askN, t, LOOK + 1.2, 155);
      beam.draw(smooth(seg(t, LOOK + 1.3, LOOK + 2.1)));
      (gl.material as THREE.SpriteMaterial).opacity = seg(t, 149.6, 150.2) * (0.4 + 0.12 * Math.sin(t * 3));
      const mp = outBack(seg(t, 135.2, 136));
      machine.position.y = -6 + mp * 6;
      machine.rotation.z = Math.sin(t * 38) * 0.018 * work;
      machine.scale.set(1 + work * 0.05, 1 - work * 0.05, 1 + work * 0.05);
      lamp.material.emissiveIntensity = 0.2 + work * 1.2;
      crowd.visible = t > 150.4;
      if (!crowd.visible) return;
      for (let i = 0; i < NX * NZ; i++) {
        const x = (i % NX) - NX / 2, z = Math.floor(i / NX);
        const h = (0.5 + rnd(i) * 1.6) * outCubic(seg(t, 150.6 + z * 0.12 + rnd(i + 9) * 0.4, 151.5 + z * 0.12 + rnd(i + 9) * 0.4));
        put(crowd, i, 2 + x * 1.3, h / 2 + 0.01, -5 - z * 1.3, h > 0 ? 1 : 0, h * (1 + 0.12 * Math.sin(t * 2 + x * 0.6 + z)));
        crowd.setColorAt(i, K.copy(col(C.slate)).lerp(col(PASTELS[Math.floor(rnd(i + 3) * 6)]!), 0.45));
      }
      flush(crowd);
    },
  };
}

/* ============ 7 · tree, then the same nodes become a road map ============ */
function graph(k: Kit): Beat {
  const g = new THREE.Group();
  const tree: V3[] = [[0, 8, 0], [-4.7, 5, 0], [4.7, 5, 0], [-7.1, 1.9, 0], [-2.4, 1.9, 0], [2.4, 1.9, 0], [7.1, 1.9, 0]];
  const map: V3[] = [[0.6, 1.1, -0.4], [-5, 1.1, -3.6], [5.2, 1.1, -4.4], [-9, 1.1, 2.6], [-3.4, 1.1, 4.2], [4, 1.1, 3.6], [9.6, 1.1, 0.8]];
  const vals = [4, 2, 6, 1, 3, 5, 7];
  const pos = tree.map(() => new THREE.Vector3());
  const nodes = vals.map((v) => {
    const m = k.sphere(1.05, C.blue);
    const l = k.label(String(v), { h: 1.6, color: C.ink }, true);
    g.add(m, l);
    return { m, l };
  });
  const cyl = k.geo('cyl.15', () => new THREE.CylinderGeometry(0.15, 0.15, 1, 12));
  const edges = ([[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6], [3, 4], [4, 5], [5, 6], [0, 4], [0, 5], [1, 2]] as const).map(([a, b], i) => {
    const m = k.mesh(cyl, C.grey);
    g.add(m);
    return { a, b, m, extra: i > 5, i };
  });
  const dfs = [0, 1, 3, 4, 2, 5, 6]; // order the nodes are visited, by node position
  const level = [0, 1, 1, 2, 2, 2, 2];
  const route = [3, 4, 5, 6]; // fewest stops from node 1 to node 7
  const routeEdges = [6, 7, 8];
  const town = k.instanced(k.rounded(1.1, 1, 1.1, 0.1), 40);
  g.add(town);
  const spots: V3[] = [];
  for (let i = 0; spots.length < 40 && i < 900; i++) {
    const x = (rnd(i) - 0.5) * 27, z = (rnd(i + 500) - 0.5) * 15;
    const clear = edges.every((e) => {
      const p = map[e.a]!, q = map[e.b]!;
      const dx = q[0] - p[0], dz = q[2] - p[2];
      const u = clamp(((x - p[0]) * dx + (z - p[2]) * dz) / (dx * dx + dz * dz));
      return Math.hypot(x - p[0] - u * dx, z - p[2] - u * dz) > 1.35;
    }) && map.every((p) => Math.hypot(x - p[0], z - p[2]) > 1.9) && spots.every((s) => Math.hypot(x - s[0], z - s[2]) > 1.25);
    if (clear) spots.push([x, z > 2 ? 0.5 : 0.7 + rnd(i + 77) * 1.1, z]);
  }
  const car = k.sphere(0.5, C.amber, 0.9);
  const cg = k.glow(C.amber, 3.6);
  g.add(car, cg);

  return {
    from: 155, to: 170, g,
    update(t) {
      const mo = smooth(seg(t, 163.6, 165.2));
      const f = (i: number) => (t < 155 ? 0 : Math.sin(t * 1.4 + i) * 0.08 * (1 - mo));
      nodes.forEach(({ m, l }, i) => {
        const a = tree[i]!, b = map[i]!;
        pos[i]!.set(lerp(a[0], b[0], mo), lerp(a[1], b[1], mo) + f(i), lerp(a[2], b[2], mo));
        m.position.copy(pos[i]!);
        l.position.copy(pos[i]!);
        const at = 155 + level[i]! * 0.55 + (i % 2) * 0.12;
        pop(m, t, at);
        pop(l, t, at + 0.15, 170); // drawn on top of everything, so it must be gone before the nodes sink
        const c = m.material.color.copy(col(C.blue));
        const d = 157.6 + dfs.indexOf(i) * 0.36;
        c.lerp(col(C.amber), seg(t, d, d + 0.2) * (1 - seg(t, 160.5, 160.9)));
        const bf = 161.1 + i * 0.36;
        c.lerp(col(C.mint), seg(t, bf, bf + 0.2) * (1 - seg(t, 163.4, 164)));
        const r = route.indexOf(i);
        if (r >= 0) c.lerp(col(C.amber), seg(t, 166 + r * 0.75 - 0.1, 166 + r * 0.75 + 0.15));
      });
      edges.forEach((e) => {
        const at = e.extra ? 164.8 + (e.i - 6) * 0.1 : 155.5 + level[e.b]! * 0.5;
        link(e.m, pos[e.a]!, pos[e.b]!, outCubic(seg(t, at, at + 0.5)));
        const r = routeEdges.indexOf(e.i);
        e.m.material.color.copy(col(C.grey)).lerp(col(C.amber), r < 0 ? 0 : seg(t, 166.3 + r * 0.75, 166.7 + r * 0.75));
      });
      town.visible = t > 164.5;
      spots.forEach((s, i) => {
        const h = s[1] * outBack(seg(t, 164.7 + i * 0.03, 165.4 + i * 0.03));
        put(town, i, s[0], h / 2, s[2], h > 0 ? 1 : 0, h);
        town.setColorAt(i, K.copy(col(C.slate)).lerp(col(i % 4 === 0 ? C.mint : C.purple), i % 4 === 0 ? 0.35 : 0.12));
      });
      town.count = spots.length;
      flush(town);
      const w = clamp((t - 166) / 0.75, 0, 3);
      const j = Math.min(2, Math.floor(w));
      const on = hold(t, 165.6, 170, 0.3);
      car.visible = cg.visible = on > 0.01;
      car.position.lerpVectors(pos[route[j]!]!, pos[route[j + 1]!]!, smooth(w - j));
      car.position.y += 1.5;
      cg.position.copy(car.position);
      (cg.material as THREE.SpriteMaterial).opacity = on * 0.5;
    },
  };
}

/* ============ 8 · Big-O curves and what comes next ============ */
function bigO(k: Kit): Beat {
  const g = new THREE.Group();
  const W = 13, H = 8.4;
  const ax = k.box(W + 1, 0.24, 0.5, C.grey, 0.1);
  const ay = k.box(0.24, H + 0.6, 0.5, C.grey, 0.1);
  g.add(ax, ay);
  const mk = (f: (u: number) => number, umax: number, c: string, name: string, at: number, off: V3) => {
    const pts = Array.from({ length: 40 }, (_, i) => { const u = (i / 39) * umax; return new THREE.Vector3(u * W, 0.4 + f(u), 0.1); });
    const tb = k.tube(new THREE.CatmullRomCurve3(pts), c, 0.17, false, 90);
    const ball = k.sphere(0.42, c, 0.6);
    const gl = k.glow(c, 4);
    const l = k.label(name, { h: 1.6, pill: c });
    const e = pts[39]!;
    l.position.set(e.x + off[0], e.y + off[1], 0.4);
    // slim columns below the curve, so growth reads as "amount of work"
    g.add(tb.mesh, ball, gl, l);
    return { tb, ball, gl, l, at };
  };
  const curves = [
    mk(() => 0.7, 1, C.mint, 'O(1)', 170.4, [-1.6, 1.4, 0]),
    mk((u) => 0.3 + u * 4.8, 1, C.amber, 'O(n)', 171.4, [-1.4, 1.5, 0]),
    mk((u) => 0.2 + u * u * 20, 0.62, C.coral, 'O(n²)', 172.4, [-3, 0.1, 0]),
  ];
  const cols = k.instanced(k.rounded(0.7, 1, 0.7, 0.08), 24);
  g.add(cols);
  const topics = ['sorting', 'searching', 'heaps', 'recursion', 'bits'].map((s, i) => {
    const b = k.block(6.4, 1.5, 2.2, PASTELS[i]!, s, 1.3);
    g.add(b.g);
    return b;
  });

  return {
    from: 170, to: 200, g,
    update(t) {
      const a = smooth(seg(t, 169.6, 170.8));
      ax.scale.x = Math.max(0.01, a);
      ax.position.set(((W + 1) / 2) * a, 0.14, 0);
      ay.scale.y = Math.max(0.01, a);
      ay.position.set(0, ((H + 0.6) / 2) * a, 0);
      curves.forEach((c) => {
        const p = smooth(seg(t, c.at, c.at + 1.5));
        c.tb.draw(p);
        c.ball.visible = c.gl.visible = p > 0.01;
        c.ball.position.copy(c.tb.curve.getPointAt(p));
        c.ball.scale.setScalar(1 + 0.12 * Math.sin(t * 4 + c.at));
        c.gl.position.copy(c.ball.position);
        (c.gl.material as THREE.SpriteMaterial).opacity = 0.55;
        pop(c.l, t, c.at + 1.3);
      });
      // three little bar rows behind the curves: same n, very different work
      for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) {
        const u = (i + 1) / 8.4;
        const h = r === 0 ? 0.6 : r === 1 ? 0.3 + u * 4.4 : u < 0.62 ? 0.2 + u * u * 20 : 0;
        const p = h > 0 ? outBack(seg(t, 171.2 + r + i * 0.1, 171.9 + r + i * 0.1)) : 0;
        const hh = h * p * (1 + 0.03 * Math.sin(t * 2.4 + i));
        put(cols, r * 8 + i, u * W - 0.5, hh / 2, -2 - r * 1.5, p > 0 ? 1 : 0, Math.max(hh, 0.001));
        cols.setColorAt(r * 8 + i, K.copy(col(C.deep)).lerp(col([C.mint, C.amber, C.coral][r]!), 0.42));
      }
      flush(cols);
      topics.forEach((b, i) => {
        const at = 174.6 + i * 0.5;
        b.g.visible = t > at;
        b.g.position.set(20.2 + (i % 2 ? 0.35 : -0.35), lerp(13, 0.78 + i * 1.56, bounce(seg(t, at, at + 0.7))), 0);
        b.g.rotation.y = (i % 2 ? -1 : 1) * 0.05 + Math.sin(t * 1.2 + i) * 0.02;
      });
    },
  };
}

export const buildBeats = (k: Kit): Beat[] => [hook, ram, arrays, growth, linked, orders, hash, graph, bigO].map((f) => f(k));
