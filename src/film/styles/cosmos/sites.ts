import * as THREE from 'three';
import { C, cl, eo, flash, io, mix, pop, rng, ss, win } from './ease';
import { COSTS } from './costs';
import { col, type Kit, type P3 } from './kit';

/** One stop on the flight. `cam` keyframes are local: [time, px,py,pz, lookx,looky,lookz]. */
export interface Site { from: number; to: number; group: THREE.Group; cam: number[][]; update(t: number, amb: number): void }
type Obj = { obj: THREE.Object3D };
const D = 12.4;
const put = <T extends Obj>(g: THREE.Group, x: T): T => { g.add(x.obj); return x; };
const many = <T extends Obj>(g: THREE.Group, n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => put(g, f(i)));
const lerp3 = (a: P3, b: P3, k: number): P3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const bez = (a: P3, m: P3, b: P3, k: number): P3 => lerp3(lerp3(a, m, k), lerp3(m, b, k), k);
const PAL: [string, string, string][] = [
  ['#2a3f8f', '#6fa4ff', '#7fb6ff'], ['#7a2f5c', '#ff9a8a', '#ff9db0'], ['#1d5a5e', '#6fe0c8', '#6ff0da'],
  ['#5b3c9a', '#c9a2ff', '#c49bff'], ['#7c4a1e', '#ffc878', '#ffc861'], ['#28527e', '#a8e4ff', '#8fdcff'],
  ['#6b2747', '#ff8fd0', '#ff8fd0'], ['#36602c', '#c2ee8a', '#b6f08a'],
];
const pal = (i: number) => PAL[i % PAL.length] ?? ['#2a3f8f', '#6fa4ff', '#7fb6ff'];

/* ---------------------------------------------------------------- 0 · hook */
function hook(k: Kit): Site {
  const g = new THREE.Group();
  const sun = [put(g, k.glow('#ffb27a')), put(g, k.glow('#ff7fae')), put(g, k.glow('#fff1d8'))];
  const world = put(g, k.planet('#060d2a', '#173f86', '#7fb8ff', 4, { bands: 1.1, oct: 6, halo: 0.75 }));
  const moon = put(g, k.planet('#4a4668', '#b9aee0', '#c9bfff', 9));
  const phone = put(g, k.panel('#dfe6ff', 0.42)), notch = put(g, k.panel('#8390c8', 0.1));
  const apps = many(g, 12, (i) => k.panel(pal(i)[2], 0.16));
  const ripple = many(g, 3, () => k.beam(C.amber, { w: 0.09 }));
  const orbs = many(g, 3, (i) => { const p = pal([5, 6, 2][i] ?? 0); return k.planet(p[0], p[1], p[2], 20 + i); });
  const rays = many(g, 3, (i) => k.beam([C.blue, C.pink, C.mint][i] ?? C.blue, { w: 0.16, arrow: false }));
  const words = ['Search your contacts', 'Undo a mistake', 'Find the fastest route'].map((w) => put(g, k.label(w, C.ink, 0.52, { mono: false })));
  const subs = ['hash map', 'stack', 'graph'].map((w, i) => put(g, k.label(w, [C.blue, C.pink, C.mint][i], 0.42)));
  // Dust that sorts itself: 24 tidy clusters out of a swirl.
  const r = rng(5);
  const hues = [C.blue, C.purple, C.pink, C.amber, C.mint, C.teal];
  const N = 3000, cx = (c: number) => (c - 3.5) * 1.55, cy = (q: number) => 1.55 - q * 1.5;
  const dust = put(g, k.cloud(N, (i) => {
    const c = i % 24, a = r() * 6.283, R = 1 + Math.pow(r(), 0.6) * 8, b = r() * 6.283, q = Math.sqrt(r()) * 0.46;
    const arm = Math.floor(r() * 2) * Math.PI + R * 0.55 + (r() - 0.5) * 0.9;
    return { from: [Math.cos(arm) * R, (r() - 0.5) * (1.7 - R * 0.12) + Math.sin(a) * 0.3, Math.sin(arm) * R * 0.8], to: [cx(c % 8) + Math.cos(b) * q, cy(Math.floor(c / 8)) + Math.sin(b) * q, 0], color: hues[Math.floor(c / 4)] ?? C.blue, size: 0.1 + r() * 0.13, d: (c / 24) * 0.8 + r() * 0.2 };
  }));
  const steps = many(g, 5, () => k.beam(C.amber, { w: 0.14, arrow: true }));
  const spots = many(g, 6, () => k.panel(C.amber, 9));
  const route: [number, number][] = [[0, 1], [1, 0], [3, 1], [4, 2], [6, 1], [7, 0]];
  return {
    from: -5, to: 16.5, group: g,
    cam: [[0, 0, -0.6, 17, 0, 1.2, 0], [5, 0, 0.6, D, 0, 0.2, 0], [9.4, 0.7, 0.1, D, 0.2, 0, 0], [10.3, 0, 3.2, 13.5, 0, 0, 0], [12.4, 0, 0, D, 0, 0, 0], [16.5, 0, 0, D, 0, 0, 0]],
    update(t) {
      const o = 1 - ss(9, 10.2, t);
      const rise = eo(0, 7, t), sd = 1 - 0.75 * ss(4.4, 5.6, t);
      sun[0]?.set([5.2, -3.4 + rise * 1.9, -13], 26, 0.75 * o * sd); sun[1]?.set([2, -3.6 + rise * 1.2, -13], 40, 0.34 * o); sun[2]?.set([5.2, -3.4 + rise * 1.9, -12.9], 9, 0.95 * o * sd);
      world.set([0, -19.2, -10], 15.4, o, t * 0.012, 0.15);
      moon.set([-9.8 + t * 0.08, 4.6, -6], 0.75, o * ss(0.4, 2, t) * (1 - 0.6 * ss(4.4, 5.4, t)), t * 0.05);
      const ph = o * ss(4.4, 5.4, t), py = mix(-3, 0.1, eo(4.4, 5.8, t));
      phone.set([-4.3, py, 0], 2.7, 4.9, ph, { fill: '#0c1230', fa: 0.88, glow: 0.6 }); notch.set([-4.3, py + 2.16, 0.02], 0.7, 0.12, ph * 0.8);
      apps.forEach((a, i) => { const x = i % 3, y = Math.floor(i / 3); const hot = flash(t, 5.9, 1) * (i === 4 ? 1 : 0); a.set([-4.3 + (x - 1) * 0.78, py + 1.45 - y * 0.88, 0.05], 0.58 * (1 + hot * 0.2), 0.58 * (1 + hot * 0.2), ph * ss(4.8 + i * 0.05, 5.3 + i * 0.05, t), { fill: pal(i)[1], fa: 0.55 + hot * 0.4, glow: 0.4 + hot }); });
      const tap: P3 = [-4.3, py + 0.57, 0.2];
      ripple.forEach((b, i) => { const s = 5.9 + i * 0.28, q = eo(s, s + 1.5, t) * 1.9; b.ring(tap, [q, 0, 0], [0, q, 0], 1, o * (t > s ? 1 - cl((t - s) / 1.5) : 0)); });
      orbs.forEach((p, i) => {
        const s = 6.1 + i * 0.75, y = 1.95 - i * 1.95, e: P3 = [-0.9, y, 0], q = eo(s, s + 0.8, t);
        rays[i]?.set(tap, e, q, o * ss(s, s + 0.2, t) * 0.8, { mid: [-2.7, y * 0.9, 0], flow: t * 0.9 });
        p.set(e, 0.6 * pop(s + 0.45, s + 1.2, t), o, t * 0.3 + i, flash(t, s + 0.6) * 0.8);
        const la = o * ss(s + 0.6, s + 1.1, t); words[i]?.set([3.2, y + 0.25, 0], la); subs[i]?.set([3.2, y - 0.43, 0], la * 0.95);
      });
      dust.u.a.value = k.a * ss(9.2, 10.3, t) * 0.95; dust.obj.visible = dust.u.a.value > 0.01; dust.u.k.value = cl((t - 10.3) / 1.9); dust.u.spin.value = (t - 9) * 0.55; dust.u.time.value = t;
      route.forEach(([x, y], i) => {
        const s = 12.4 + i * 0.27; spots[i]?.set([cx(x), cy(y), 0.02], 1.24, 1.24, ss(s, s + 0.2, t), { fa: 0.08, glow: 0.9 });
        const n = route[i + 1]; if (!n) return; const a: P3 = [cx(x), cy(y), 0.1], b: P3 = [cx(n[0]), cy(n[1]), 0.1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), c = 0.64 / L;
        steps[i]?.set(lerp3(a, b, c), lerp3(a, b, 1 - c), eo(s, s + 0.28, t), 1);
      });
    },
  };
}

/* ---------------------------------------------------------------- 1 · RAM */
function ram(k: Kit): Site {
  const g = new THREE.Group(), R = 40, P = 1.12, N = 20, TOTAL = Math.round((2 * Math.PI * R) / P);
  const th = (i: number) => ((i - 5.5) * P) / R;
  const cellAt = (i: number, dy = 0, out = 0): P3 => { const a = th(i); return [Math.sin(a) * (R + out), dy, -R + Math.cos(a) * (R + out)]; };
  const cells = many(g, N, () => k.panel(C.blue)); cells.forEach((c, i) => { c.obj.rotation.y = th(i); });
  const addr = many(g, N, (i) => k.label(`$${i}`, C.purple, 0.36));
  // The rest of the ring: one instanced draw for ~200 stations.
  const boxes = k.mesh(new THREE.BoxGeometry(0.98, 0.98, 0.3), new THREE.MeshBasicMaterial({ transparent: true }));
  const inst = new THREE.InstancedMesh(boxes.geometry, boxes.material as THREE.MeshBasicMaterial, TOTAL); inst.frustumCulled = false; g.add(inst); k.own(inst);
  const mt = new THREE.Matrix4(), off = col('#1c2658'), on = col(C.amber), tmp = new THREE.Color();
  for (let i = 0; i < TOTAL; i++) { mt.makeRotationY(th(i)); mt.setPosition(...cellAt(i, 0, -0.4)); inst.setMatrixAt(i, mt); inst.setColorAt(i, off); }
  const rails = many(g, 2, () => k.beam(C.blue, { w: 0.35, core: 0.08 }));
  const hub = put(g, k.planet('#2b1d5c', '#7d5be0', '#a98bff', 31, { ring: '#d9c6ff', oct: 5, bands: 4 }));
  const letter = put(g, k.label('a', C.amber, 0.66)), bits = many(g, 8, () => k.panel(C.purple, 0.12));
  const bitVal = many(g, 8, () => k.label('0', C.ink, 0.6));
  const lens = many(g, 2, () => k.beam(C.purple, { w: 0.12 })), byteTag = put(g, k.label('1 byte = 8 bits', C.purple, 0.55, { mono: false }));
  const nums = ['1', '3', '5'].map((s) => put(g, k.label(s, C.amber, 0.95))), arcs = many(g, 2, () => k.beam(C.purple, { w: 0.15, arrow: true }));
  const plus = many(g, 2, () => k.label('+4', C.purple, 0.5)), four = put(g, k.label('4 bytes', C.purple, 0.5, { mono: false }));
  const brace = put(g, k.beam(C.purple, { w: 0.1 }));
  const scan = put(g, k.glow(C.teal));
  const word = [0, 1, 1, 0, 0, 0, 0, 1];
  return {
    from: 13.4, to: 41.6, group: g,
    cam: [[13.4, 0, 5, 30, 0, 0, 0], [16.4, 0, 1.1, D + 1, 0.4, 0.2, 0], [19.6, 1.6, 0.4, D, 0.8, 0.1, 0], [21, 0, 0.3, D, 0, 0.3, 0], [26, 0.2, 0.1, D, 0, 0.3, 0], [27.4, 0, 0, D, 0, 0, 0], [33.6, -0.2, 0.3, D - 0.4, 0, 0, 0], [37, 0, 34, 52, 0, -2, -R], [41.6, 10, 30, 44, 0, -2, -R]],
    update(t) {
      const far = ss(33.8, 35.4, t), fillN = Math.floor(TOTAL * io(34.6, 39.6, t));
      hub.set([0, -1, -R], 11, 0.3 + 0.7 * Math.max(far, 1 - ss(16, 17.6, t)), t * 0.03, 0.1);
      rails.forEach((b, i) => { const y = i ? 0.72 : -0.78; b.ring([0, y, -R], [R, 0, 0], [0, 0, R], 1, 0.55, t * 0.6); });
      const live = t > 34 && t < 42; for (let i = 0; i < TOTAL; i++) inst.setColorAt(i, live && (i < fillN) ? tmp.copy(on).multiplyScalar(0.72 + 0.28 * Math.sin(i * 2.4)) : off);
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true; (inst.material as THREE.MeshBasicMaterial).opacity = k.a * (0.55 + 0.45 * far); inst.visible = k.a > 0.01;
      const five = win(t, 19.6, 26.2);
      cells.forEach((c, i) => {
        const s = 15.4 + i * 0.13, a = ss(s, s + 0.5, t), grp = Math.floor(i / 4), ints = win(t, 26.4 + grp * 1.5, 35), used = grp < 3 ? ints : 0, hot = i === 5 ? five : 0;
        const f = i < fillN && t > 34;
        c.set(cellAt(i), 1, 1, a, { fill: f ? C.amber : used > 0.01 ? '#6a55a0' : hot > 0.01 ? '#6d4c1c' : '#141a3c', fa: f ? 0.85 : 0.6 + 0.3 * Math.max(used, hot), stroke: hot > 0.4 ? C.amber : used > 0.4 ? C.purple : C.blue, glow: 0.3 + flash(t, s + 0.2) * 1.2 + hot * 0.8 });
        addr[i]?.set(cellAt(i, -0.86, 0.1), a * (1 - far));
      });
      const q = (t - 17) / 2.4; scan.set(cellAt(mix(-1, 13, cl(q)), 0, 0.3), 2.4, q > 0 && q < 1 ? Math.sin(q * Math.PI) * 0.9 : 0);
      letter.set(cellAt(5, 0, 0.1), five, pop(19.8, 20.4, t));
      const w = 0.86, by = 2.05, open = eo(20.6, 21.8, t);
      lens[0]?.set(cellAt(5, 0.5).map((v, j) => (j === 0 ? v - 0.5 : v)) as P3, [-4 * w, by - 0.42, 0], open, five * 0.7); lens[1]?.set(cellAt(5, 0.5).map((v, j) => (j === 0 ? v + 0.5 : v)) as P3, [4 * w, by - 0.42, 0], open, five * 0.7);
      bits.forEach((b, i) => {
        const s = 21 + i * 0.12, a = five * ss(s, s + 0.4, t), set = 22.2 + i * 0.25, done = t > set, v = done ? word[i] ?? 0 : Math.floor(t * 9 + i * 3.7) % 2;
        b.set([(i - 3.5) * w, by, 0], 0.76, 0.86, a, { fill: v && done ? '#6d4c1c' : '#141a3c', stroke: v && done ? C.amber : C.purple, glow: 0.3 + flash(t, set) });
        bitVal[i]?.text(v ? '1' : '0', v ? C.amber : C.dim); bitVal[i]?.set([(i - 3.5) * w, by, 0.05], a);
      });
      byteTag.set([5.75, by, 0], five * ss(23, 23.6, t), 0.9);
      nums.forEach((n, i) => { const s = 26.8 + i * 1.5; n.set(cellAt(i * 4 + 1.5, 0, 0.2), win(t, s, 35), pop(s, s + 0.7, t)); });
      const ba = win(t, 27.4, 34); brace.set(cellAt(-0.45, 0.72), cellAt(3.45, 0.72), eo(27.4, 28.2, t), ba, { mid: cellAt(1.5, 1.15) }); four.set(cellAt(1.5, 1.35), ba);
      arcs.forEach((b, i) => { const s = 28.8 + i * 1.5, a = win(t, s, 34.2), p = cellAt(i * 4 + 0.05, -1.22, 0.1), e = cellAt(i * 4 + 4, -1.22, 0.1), m = cellAt(i * 4 + 2, -2.7, 0.1); b.set(p, e, eo(s, s + 0.9, t), a, { mid: m, pulse: ((t - s) * 0.6) % 1.6 }); plus[i]?.set([m[0], -2.42, m[2]], a * ss(s + 0.4, s + 0.9, t)); });
    },
  };
}

/* ---------------------------------------------------------------- 2 · arrays */
function arrays(k: Kit): Site {
  const g = new THREE.Group(), n = 6, X = (i: number) => (i - 2.5) * 2.3, Y = 0.05, vals = [7, 2, 9, 4, 8, 1];
  const orbit = put(g, k.beam(C.blue, { w: 0.2, core: 0.08 }));
  const ps = many(g, n, (i) => { const p = pal(i); return k.planet(p[0], p[1], p[2], i + 1, { bands: 2 + (i % 3), ring: i === 3 ? '#d9c6ff' : undefined }); });
  const idx = many(g, n, (i) => k.label(String(i), C.blue, 0.52)), val = many(g, n, (i) => k.label(String(vals[i]), '#ffe2a6', 0.78, { weight: 700 })), ad = many(g, n, (i) => k.label(`$${40 + i * 4}`, C.purple, 0.45));
  const arcs = many(g, n - 1, () => k.beam(C.purple, { w: 0.13, arrow: true })), pl = many(g, n - 1, () => k.label('+4', C.purple, 0.42));
  const jump = put(g, k.beam(C.mint, { w: 0.24, arrow: true })), jl = put(g, k.label('one jump', C.mint, 0.5, { mono: false })), target = put(g, k.panel(C.mint, 9)), rings = many(g, 2, () => k.beam(C.mint, { w: 0.09 }));
  // A photo made of light: 104 x 52 pixels.
  const W = 104, H = 52, Z = -34, s = 0.109, r = rng(8), base = new THREE.Color();
  const sky = ['#1b1550', '#5b2c86', '#c14a86', '#ff8a6a', '#ffd28a'].map(col);
  const px = (i: number): P3 => [((i % W) - (W - 1) / 2) * s, ((H - 1) / 2 - Math.floor(i / W)) * s - 0.22, Z];
  const pix = put(g, k.cloud(W * H, (i) => {
    const u = (i % W) / W, v = Math.floor(i / W) / H, f = cl(v / 0.68) * 3.999, a = sky[Math.floor(f)], b = sky[Math.floor(f) + 1];
    if (a && b) base.copy(a).lerp(b, f % 1);
    const d = Math.hypot((u - 0.64) * 2, v - 0.47); if (d < 0.13) base.copy(col('#fff3cf')); else if (d < 0.3) base.lerp(col('#ffe0a0'), (0.3 - d) * 3);
    const m1 = 0.6 - 0.15 * Math.abs(Math.sin(u * 7 + 0.6)) - 0.05 * Math.sin(u * 23), m2 = 0.74 - 0.12 * Math.abs(Math.sin(u * 5 + 2)) - 0.03 * Math.sin(u * 31);
    if (v > m1) base.copy(col('#6a3a86')).lerp(col('#a4568e'), cl((v - m1) * 4)); if (v > m2) base.copy(col('#251a52'));
    if (v > 0.8) base.copy(col('#3a2a72')).lerp(col('#ffb98a'), Math.max(0, 0.75 - Math.abs(u - 0.64) * 4.5) * (0.5 + 0.5 * Math.sin(v * 95)));
    const to = px(i), an = r() * 6.28, R = 6 + r() * 12;
    return { from: [Math.cos(an) * R, Math.sin(an) * R * 0.7, Z + 6 + r() * 16], to, color: `#${base.getHexString(THREE.LinearSRGBColorSpace)}`, size: s * 0.94, d: (u + v) / 2 };
  }, true));
  const spot = [px(3), px(W * 43 + 84)], boxes = many(g, 2, (i) => k.panel(i ? C.mint : C.amber, 0.03)), beams = many(g, 2, (i) => k.beam(i ? C.mint : C.amber, { w: 0.2, arrow: true }));
  const tags = ['pixel 3', 'pixel 1,000,000'].map((w, i) => put(g, k.label(w, i ? C.mint : C.amber, 0.56, { mono: false, weight: 700 })));
  [...boxes, ...beams].forEach((b) => { b.obj.renderOrder = 5; });
  const one = many(g, 2, (i) => k.label('1 step', i ? C.mint : C.amber, 0.44));
  return {
    from: 38.4, to: 66.4, group: g,
    cam: [[38.4, -9, 2, 20, -3, 0, 0], [41.4, -2.4, 0.9, D + 1, -0.3, 0.2, 0], [46.5, 0.4, 0.2, D, 0, 0.1, 0], [55.4, 0, 0, D, 0, 0.1, 0], [58, 0, 0.6, Z + D + 0.6, 0, 0.1, Z], [66.4, 0.8, 0.1, Z + D - 0.8, 0.1, 0.1, Z]],
    update(t) {
      const o = 1 - ss(55.4, 56.6, t), hit = 53.2, sel = ss(49, 49.6, t);
      orbit.set([-14, Y, 0], [14, Y, 0], eo(40, 42, t), o * 0.5, { flow: t * 0.8 });
      ps.forEach((p, i) => {
        const q = 40.3 + i * 0.42, e = eo(q, q + 1.3, t), x = X(i), dim = 1 - 0.55 * sel * (i === 4 ? 0 : 1);
        p.set([mix(x + 9, x, e), mix(Y + 5 - i, Y, e) + (e === 1 ? Math.sin(t * 0.9 + i) * 0.05 : 0), mix(-14, 0, e)], 0.78 * (1 + (i === 4 ? 0.14 * ss(hit - 0.3, hit, t) : 0)), o * ss(q, q + 0.3, t) * dim, t * 0.25 + i, i === 4 ? flash(t, hit, 2) + 0.4 * ss(hit, hit + 0.5, t) : 0);
        const l = o * ss(q + 1, q + 1.5, t) * dim; idx[i]?.set([x, Y + 1.36, 0], l); val[i]?.set([x, Y, 0], l); ad[i]?.set([x, Y - 1.28, 0], l);
      });
      arcs.forEach((b, i) => { const q = 44 + i * 0.4, a = o * win(t, q, 48.8); b.set([X(i) + 0.12, Y - 1.62, 0], [X(i + 1) - 0.12, Y - 1.62, 0], eo(q, q + 0.6, t), a, { mid: [X(i) + 1.15, Y - 2.6, 0], pulse: ((t - q) * 0.7) % 2 }); pl[i]?.set([X(i) + 1.15, Y - 2.5, 0], a); });
      const j = io(51.9, hit, t); jump.set([X(0), Y - 1.7, 0], [X(4), Y - 1.7, 0], j, o * ss(51.9, 52.1, t), { mid: [X(2), Y - 3.6, 0], flow: t * 1.3 }); jl.set([X(2), Y - 1.95, 0], o * ss(hit, hit + 0.5, t));
      target.set([X(4), Y, 0], 2.06, 2.06, o * ss(hit - 0.1, hit + 0.2, t), { fa: 0, glow: 1 });
      rings.forEach((b, i) => { const q = hit + i * 0.35, R = 1 + eo(q, q + 1.4, t) * 1.3; b.ring([X(4), Y, 0], [R, 0, 0], [0, R, 0], 1, t > q ? o * (1 - cl((t - q) / 1.4)) : 0); });
      pix.u.k.value = cl((t - 55.8) / 2.6); pix.u.a.value = k.a * ss(55.4, 56.6, t); pix.obj.visible = pix.u.a.value > 0.01;
      beams.forEach((b, i) => {
        const q = 59.6, S = spot[i] ?? spot[0]; if (!S) return; const a = ss(q, q + 0.3, t), from: P3 = [0, -0.15, Z + 5]; const e = lerp3(from, S, 0.985);
        b.set(from, e, eo(q, q + 0.9, t), a, { flow: t * 1.2 }); const h = ss(q + 0.8, q + 1.1, t); boxes[i]?.set([S[0], S[1], Z + 0.03], 0.36, 0.36, h, { fa: 0.9, fill: i ? C.mint : C.amber, glow: 1.4 });
        const lx = i ? S[0] - 0.2 : S[0] + 1.6, ly = i ? S[1] + 0.85 : S[1] - 0.2; tags[i]?.set([lx, ly, Z + 0.3], h, 0.95); one[i]?.set([lx, ly - (i ? -0.6 : 0.6), Z + 0.3], ss(61.4, 62, t));
      });
    },
  };
}

/* ---------------------------------------------------------------- 3 · dynamic arrays */
function dynamic(k: Kit): Site {
  const g = new THREE.Group(), vals = [3, 7, 1, 9, 5];
  const xa = (i: number) => (i - 1.5) * 1.75, xb = (i: number) => (i - 3.5) * 1.62, bend = (x: number) => -0.022 * x * x;
  const ya = 1.5, yb = -1.45;
  const pa = (i: number): P3 => [xa(i), ya + bend(xa(i)), 0], pb = (i: number): P3 => [xb(i), yb + bend(xb(i)), 0];
  const la = put(g, k.beam(C.blue, { w: 0.22, core: 0.08 })), lb = put(g, k.beam(C.mint, { w: 0.22, core: 0.08 }));
  const sa = many(g, 4, () => k.panel(C.blue, 9)), sb = many(g, 8, () => k.panel(C.mint, 9));
  const ps = many(g, 5, (i) => { const p = pal(i + 2); return k.planet(p[0], p[1], p[2], i + 11); }), vl = many(g, 5, (i) => k.label(String(vals[i]), '#ffe2a6', 0.66, { weight: 700 }));
  const trails = many(g, 5, (i) => k.beam(i === 4 ? C.amber : C.teal, { w: 0.16 }));
  const full = put(g, k.label('no room!', C.coral, 0.6, { mono: false, weight: 700 })), ta = put(g, k.label('room for 4', C.blue, 0.44, { mono: false })), tb = put(g, k.label('new area: room for 8', C.mint, 0.46, { mono: false }));
  // Cost chart, one light pillar per push, off to the right.
  const ox = 30, bx = (i: number) => ox + (i - 7.5) * 0.86, y0 = -2.2, u = 0.44;
  const bars = many(g, 16, (i) => k.panel((COSTS[i] ?? 1) > 1 ? C.coral : C.mint, 0.1)), bl = many(g, 16, (i) => k.label(String(COSTS[i]), (COSTS[i] ?? 1) > 1 ? C.coral : C.mint, 0.46));
  const caps = many(g, 16, (i) => k.glow((COSTS[i] ?? 1) > 1 ? C.coral : C.mint)), floor = put(g, k.beam('#c9d2ff', { w: 0.1 })), avg = put(g, k.beam(C.amber, { w: 0.2 })), al = put(g, k.label('average: about 2', C.amber, 0.5, { mono: false }));
  return {
    from: 63.4, to: 91.6, group: g,
    cam: [[63.4, 6, 3, 22, 0, 1, 0], [66.6, 0.6, 0.6, D + 0.4, 0, 0.1, 0], [73, -0.6, 0.2, D, 0, 0, 0], [78.9, 0.4, 0, D, 0, 0, 0], [81, ox, 0.2, D, ox, 0, 0], [91.6, ox + 0.8, 0.5, D - 0.3, ox, 0, 0]],
    update(t) {
      const o = 1 - ss(79.4, 80.4, t), old = 1 - 0.85 * ss(77.4, 78.2, t), red = flash(t, 71.6, 1.5) + flash(t, 72.5, 1.2);
      la.set([-9, ya + bend(9), -0.1], [9, ya + bend(9), -0.1], eo(65, 66.6, t), o * old * 0.6, { mid: [0, ya - bend(9), -0.1], flow: t * 0.7 });
      lb.set([-9, yb + bend(9), -0.1], [9, yb + bend(9), -0.1], eo(73, 74.2, t), o * 0.6, { mid: [0, yb - bend(9), -0.1], flow: t * 0.9 });
      sa.forEach((s, i) => { const q = 65.4 + i * 0.2; s.set(pa(i), 1.42 * pop(q, q + 0.6, t), 1.42 * pop(q, q + 0.6, t), o * old, { stroke: red > 0.08 ? C.coral : C.blue, glow: 0.35 + red, fa: 0.4 }); });
      sb.forEach((s, i) => { const q = 73.2 + i * 0.17, z = 1.42 * pop(q, q + 0.6, t); s.set(pb(i), z, z, o, { glow: 0.3 + flash(t, q + 0.3), fa: 0.35 }); });
      ps.forEach((p, i) => {
        const arr = i < 3 ? 66 + i * 0.45 : i === 3 ? 69 : 70.4, e = eo(arr, arr + 1.1, t), wait: P3 = [5.1, ya - 0.1, 0], start: P3 = [9.5, ya + 2.5 - i * 0.3, -5];
        let at = lerp3(start, i < 4 ? pa(i) : wait, e); const mv = i < 4 ? 74.9 + i * 0.62 : 77.6, m = io(mv, mv + 0.85, t), A = i < 4 ? pa(i) : wait, B = pb(i), mid: P3 = [(A[0] + B[0]) / 2 - 0.6, 0.2, 1.6];
        if (m > 0) at = bez(A, mid, B, m); else if (i === 4) at = [at[0] + Math.sin(t * 24) * 0.07 * red, at[1] + Math.sin(t * 2) * 0.08, 0];
        trails[i]?.set(A, B, m, o * (1 - ss(mv + 0.9, mv + 1.8, t)) * 0.7, { mid }); const a = o * ss(arr, arr + 0.3, t);
        p.set(at, 0.52, a, t * 0.3 + i, flash(t, mv + 0.85) * 0.8 + (i === 4 ? red * 0.3 : 0)); vl[i]?.set(at, a);
      });
      full.set([5.1, ya + 1.0, 0], o * win(t, 71.4, 74.4, 0.3), pop(71.4, 71.9, t)); ta.set([-5.25, ya - 0.15, 0], o * old * ss(66, 66.6, t)); tb.set([0, yb - 1.17, 0], o * ss(74.4, 75, t));
      floor.set([bx(-0.7), y0, 0], [bx(15.7), y0, 0], eo(80, 81.2, t), 0.8);
      bars.forEach((b, i) => { const c = COSTS[i] ?? 1, q = 80.8 + i * 0.27, h = c * u * eo(q, q + 0.6, t), a = ss(q, q + 0.15, t); b.set([bx(i), y0 + h / 2, 0], 0.6, Math.max(h, 0.02), a, { fill: c > 1 ? '#8f3f45' : '#2b9c74', fa: 0.85, glow: 0.35 + flash(t, q + 0.3) }); caps[i]?.set([bx(i), y0 + h, 0.05], 1.5, a * (0.35 + flash(t, q + 0.4))); bl[i]?.set([bx(i), y0 + h + 0.36, 0.1], c > 1 ? ss(q + 0.4, q + 0.7, t) : 0); });
      const v = ss(85.9, 86.3, t); avg.set([bx(-0.7), y0 + 2 * u, 0.2], [bx(15.7), y0 + 2 * u, 0.2], eo(86, 87.2, t), v, { flow: t * 0.8 }); al.set([bx(12.4), y0 + 2 * u + 0.45, 0.2], ss(87, 87.6, t));
    },
  };
}

/* ---------------------------------------------------------------- 4 · linked lists */
function linked(k: Kit): Site {
  const g = new THREE.Group();
  const pos: P3[] = [[-5.15, -1.45, 0.4], [-4.95, 1.5, -0.4], [-1.5, -1.15, -1], [0.6, 1.6, 0.6], [2.9, -1.3, -0.8], [5.55, 1.35, 0]];
  const ad = ['$20', '$88', '$12', '$104', '$36', '$60'], names = ['New', 'Song 1', 'Song 2', 'Song 3', 'Song 4', 'Song 5'], cs = [C.mint, C.blue, C.pink, C.teal, C.purple, C.amber];
  const st = many(g, 6, (i) => k.glow(cs[i] ?? C.blue)), core = many(g, 6, () => k.glow('#ffffff'));
  const pn = many(g, 6, (i) => k.panel(cs[i], 0.16)), nx = many(g, 6, () => k.panel(C.purple, 0.16));
  const nl = names.map((s) => put(g, k.label(s, '#ffe2a6', 0.41, { mono: false }))), xl = ad.map((_, i) => put(g, k.label(ad[i + 1] ? `→${ad[i + 1]}` : 'end', i < 5 ? C.purple : C.dim, 0.37))), al = ad.map((s) => put(g, k.label(s, C.purple, 0.42)));
  const ln = many(g, 5, (i) => k.beam(cs[i] ?? C.blue, { w: 0.19, arrow: true }));
  const probe = [put(g, k.glow(C.amber)), put(g, k.glow('#ffffff'))];
  // The chain runs on into the distance: 500 stars.
  const path = (q: number): P3 => { const a = q * 0.085; return [5.7 + Math.sin(a) * (3 + q * 0.035) - q * 0.012, 1.35 + (1 - Math.cos(a)) * (1.2 + q * 0.012), -q * 0.16]; };
  const r = rng(12), far = put(g, k.cloud(500, (i) => ({ from: path(i), to: path(i), color: cs[i % 6] ?? C.blue, size: 0.34 + r() * 0.2, d: i / 500 })));
  const thread = put(g, k.cloud(2600, (i) => ({ from: path(i / 5.2), to: path(i / 5.2), color: '#6f86d8', size: 0.09 }))), run = many(g, 10, () => k.glow(C.amber));
  const S = 104.2, HOP = 1.05;
  return {
    from: 88.4, to: 116.6, group: g,
    cam: [[88.4, -8, -2, 24, 0, 0, 0], [91.6, -2.2, 0.5, D + 1.2, 0, 0.05, 0], [97, 1.4, 0.3, D, 0.15, 0.05, 0], [98.4, -1, 0, D - 0.4, -0.2, 0.1, 0], [104, -0.4, 0.2, D, 0, 0.1, 0], [109.6, 1, 0.1, D, 0.2, 0.1, 0], [112.4, -7, 6, 20, 1, 1.7, -10], [116.6, -5.5, 6.5, 19, 1, 2.2, -12]],
    update(t) {
      const back = ss(109.8, 111.4, t), lab = 1 - back;
      const here = (t - S) / HOP, seg = Math.min(4, Math.floor(here)), fr = io(0, 0.72, here - seg);
      pos.forEach((p, i) => {
        const q = i === 0 ? 98.6 : 90.6 + ((i * 3) % 5) * 0.4, e = eo(q, q + 1.1, t), a = ss(q, q + 0.3, t), start: P3 = i === 0 ? [-10, -5, 6] : [p[0] * 1.6, p[1] + 3, p[2] - 16], at = lerp3(start, p, e), sy = at[1] + 0.12, hot = flash(t, S + i * HOP, 1.1) * (t > S - 0.2 ? 1 : 0), seen = t > S + i * HOP && t < 116 ? 1 : 0;
        st[i]?.set([at[0], sy, at[2] - 0.3], 4.2 + hot * 2 + Math.sin(t * 1.4 + i) * 0.2, a * (0.55 + 0.4 * hot)); core[i]?.set([at[0], sy, at[2] - 0.25], 1.8, a * back);
        pn[i]?.set([at[0] - 0.7, at[1], at[2]], 2.05, 0.84, a * lab, { fa: 0.88, glow: 0.4 + hot * 1.2, stroke: seen ? C.amber : cs[i] }); nx[i]?.set([at[0] + 1.03, at[1], at[2]], 1.33, 0.84, a * lab, { fa: 0.88, glow: 0.3 });
        const l = a * lab * ss(q + 0.8, q + 1.3, t); nl[i]?.set([at[0] - 0.7, at[1], at[2]], l); al[i]?.set([at[0] - 0.7, at[1] + 0.72, at[2]], l);
        const lq = i === 0 ? 100 : 92.9 + i * 0.75; xl[i]?.set([at[0] + 1.03, at[1], at[2]], l * ss(lq - 0.3, lq + 0.1, t));
        const n = pos[i + 1]; if (n) { const up = n[1] > p[1], A: P3 = [p[0] + 1.03, p[1] + (up ? 0.44 : -0.44), p[2]], B: P3 = i === 0 ? [n[0] - 0.4, n[1] - 0.5, n[2]] : [n[0] - 0.75, n[1] + (up ? -0.5 : 1.08), n[2]]; const Z = back > 0.5 ? p : A, Y = back > 0.5 ? n : B; ln[i]?.set(Z, Y, eo(lq, lq + 0.7, t), ss(lq, lq + 0.2, t), { flow: t * 0.7, color: seen ? C.amber : undefined }); }
      });
      const A = pos[Math.max(0, seg)], B = pos[Math.max(0, seg) + 1];
      if (A && B) { const hp = here >= 5 ? B : lerp3(A, B, fr), a = win(t, S - 0.5, 111, 0.4), hp2: P3 = [hp[0], hp[1] - (1 - Math.abs(fr * 2 - 1)) * 0.0, hp[2] + 0.4]; probe[0]?.set(hp2, 3.4, a); probe[1]?.set(hp2, 1.1, a); }
      far.u.a.value = k.a * back; thread.u.a.value = k.a * back * 0.9; far.obj.visible = thread.obj.visible = back > 0.01; far.u.time.value = t;
      const w = 500 * Math.pow(cl((t - 110.8) / 3.6), 1.7); run.forEach((s, i) => { const q = w - i * 2.2; s.set(path(Math.max(0, q)), (3.4 - i * 0.22) * (1 + q * 0.004), q > 0 ? back * (1 - i / 10) * 0.8 : 0); });
    },
  };
}

/* ---------------------------------------------------------------- 5 · stack and queue */
function orders(k: Kit): Site {
  const g = new THREE.Group(), items = ['type "hello"', 'make it bold', 'paste a photo', 'delete a line'], sc = [C.blue, C.purple, C.amber, C.pink], X = -1.4;
  const py = (i: number) => -2.25 + i * 1.12, pushT = (i: number) => 116.2 + i * 1.15, popT = [0, 0, 123.2, 121.7];
  const rails = many(g, 2, () => k.beam(C.blue, { w: 0.24, core: 0.1 })), base = put(g, k.beam(C.blue, { w: 0.3, core: 0.12 }));
  const pods = many(g, 4, (i) => k.panel(sc[i], 0.3)), pl = items.map((s) => put(g, k.label(s, C.ink, 0.48, { mono: false }))), ships = many(g, 4, (i) => k.ship(sc[i] ?? C.blue));
  const top = put(g, k.label('top', C.mint, 0.52)), ta = put(g, k.beam(C.mint, { w: 0.17, arrow: true })), undo = many(g, 2, () => k.label('undo', C.coral, 0.55, { mono: false, weight: 700 }));
  const world = put(g, k.planet('#1a3f5c', '#4fb6c8', '#7fe6f0', 44, { bands: 3, ring: '#a9f0ff', oct: 5 }));
  const ox = 32, gate = ox + 4.6, N = 8, qc = [C.amber, C.blue, C.pink, C.mint, C.purple, C.teal, C.coral, C.blue];
  const qs = many(g, N, (i) => k.ship(qc[i] ?? C.blue)), ql = many(g, N, (i) => k.label(`Order ${i + 1}`, qc[i], 0.42, { mono: false }));
  const portal = many(g, 4, (i) => k.beam([C.mint, C.teal, '#ffffff', C.mint][i] ?? C.mint, { w: 0.22 - i * 0.03 })), pg = [put(g, k.glow(C.mint)), put(g, k.glow('#ffffff'))], lane = put(g, k.beam(C.teal, { w: 0.2, core: 0.07 }));
  const front = put(g, k.label('front: served first', C.mint, 0.48, { mono: false })), rear = put(g, k.label('new orders join the back', C.amber, 0.46, { mono: false }));
  return {
    from: 113.4, to: 136.6, group: g,
    cam: [[113.4, 8, 3, 24, 0, 0, 0], [116.4, -1.2, 0.7, D + 0.6, 0, 0, 0], [121, 1, 0.3, D, 0, 0, 0], [124.4, 0.5, 0.3, D, 0, 0, 0], [126.6, ox - 1.2, 1, D + 0.4, ox, 0, 0], [131, ox + 0.6, 0.9, D, ox, 0, 0], [136.6, ox + 0.4, 0.5, D, ox, 0, 0]],
    update(t) {
      const o = 1 - ss(125.2, 126.4, t); world.set([16, 1.5, -22], 6, 1 - 0.7 * ss(125, 126.5, t), t * 0.05);
      const rr = eo(115, 116.4, t); rails[0]?.set([X - 2.75, -2.85, 0], [X - 2.75, 2.7, 0], rr, o * 0.8, { flow: t * 0.6 }); rails[1]?.set([X + 2.75, -2.85, 0], [X + 2.75, 2.7, 0], rr, o * 0.8, { flow: t * 0.6 }); base.set([X - 2.75, -2.85, 0], [X + 2.75, -2.85, 0], rr, o * 0.9);
      let depth = 0;
      pods.forEach((p, i) => {
        const a = pushT(i), e = eo(a, a + 0.95, t), pt = popT[i] || 999, out = cl((t - pt) / 1.1), ox2 = out * out * out;
        if (t > a + 0.7) depth++; if (t > pt) depth--;
        const at: P3 = [X, mix(4.6, py(i), e) + Math.sin(Math.min(1, out * 1.6) * 1.57) * (out > 0 ? 1 : 0) * 0.9 - ox2 * 0.4, mix(7, 0, e) + (out > 0 ? out * 1.2 : 0)]; at[0] += mix(5, 0, e) - ox2 * 11;
        const al = o * ss(a, a + 0.2, t) * (1 - ss(0.75, 1, out)); const u = out > 0;
        p.set(at, 5, 0.94, al, { glow: 0.4 + flash(t, a + 0.85), stroke: u ? C.coral : sc[i], fa: 0.85 }); pl[i]?.set([at[0] + 0.62, at[1], at[2]], al); ships[i]?.set([at[0] - 1.86, at[1], at[2] + 0.3], 0.4, al, e < 1 ? 1 - e : u ? 1 : 0, 0);
      });
      const ty = py(Math.max(0, depth - 1)), prev = t; let yy = ty; // glide between levels as a pure function of t
      const ev: [number, number][] = [...[0, 1, 2, 3].map((i): [number, number] => [pushT(i) + 0.4, py(i)]), [121.7, py(2)], [123.2, py(1)]]; yy = py(0); ev.forEach(([at, v]) => { yy = mix(yy, v, eo(at, at + 0.5, prev)); });
      ta.set([X + 4.35, yy, 0.2], [X + 2.75, yy, 0.2], 1, o * ss(117, 117.4, t), { flow: t * 1.2 }); top.set([X + 5.0, yy, 0.2], o * ss(117, 117.4, t));
      undo.forEach((u, i) => { const q = i ? 123.2 : 121.7; u.set([X - 4.4, -0.5 + 0.35 * eo(q, q + 1, t), 0], o * win(t, q, q + 1.4, 0.25)); });
      const v = ss(124.8, 126, t);
      lane.set([ox - 11, -0.1, -0.5], [gate, -0.1, -0.5], eo(125, 126.5, t), v * 0.6, { flow: t * 1.1 });
      const serve = (i: number) => 127.9 + i * 1.75; let moved = 0; for (let i = 0; i < N; i++) moved += io(serve(i), serve(i) + 0.9, t);
      const pulse = [0, 1, 2, 3, 4].reduce((s, i) => s + flash(t, serve(i) + 0.55, 0.9), 0);
      portal.forEach((b, i) => { const R = 1.75 - i * 0.26 + Math.sin(t * 2 + i) * 0.03; b.ring([gate, -0.1, 0], [0.62 * R * 0.62, 0, -R * 0.4], [0, R, 0], 1, v * (0.95 - i * 0.16), t * (1 + i * 0.5)); }); pg[0]?.set([gate, -0.1, -0.2], 5 + pulse * 3, v * (0.5 + pulse * 0.5)); pg[1]?.set([gate, -0.1, 0], 2 + pulse * 2, v * (0.25 + pulse * 0.7));
      qs.forEach((s, i) => {
        const slot = i - moved, x = slot >= 0 ? gate - 2.75 - slot * 2.5 : gate - 2.75 + io(serve(i), serve(i) + 0.9, t) * 2.7, gone = t > serve(i) ? ss(serve(i) + 0.4, serve(i) + 0.72, t) : 0, enter = i < 5 ? eo(125 + i * 0.12, 126.6 + i * 0.12, t) : 1, xx = x - (1 - enter) * 9, a = v * (1 - gone) * ss(ox - 7.7, ox - 6.3, xx), y = -0.1 + Math.sin(t * 1.5 + i * 1.3) * 0.06;
        s.set([xx, y, 0.2], 0.92, a, slot >= 0 && enter === 1 ? 0.15 + 0.5 * pulse : 0.9); ql[i]?.set([xx, -1.35, 0.4], a);
      });
      front.set([gate - 1.7, 2.15, 0], v * ss(127, 127.7, t)); rear.set([ox - 4.6, 1.35, 0], v * ss(128.6, 129.3, t));
    },
  };
}

/* ---------------------------------------------------------------- 6 · hash map */
function hash(k: Kit): Site {
  const g = new THREE.Group(), f = (r: number) => 2.75 - 1.5 / Math.pow(r + 0.12, 0.9);
  // Gravity well: a polar grid pulled down to a throat.
  const v: number[] = [], c: number[] = [], A = col('#3f63d8'), B = col('#ff8fe0'), W = col('#ffffff'), tmp = new THREE.Color(), RM = 6.4, r0 = 0.3;
  const pt = (r: number, a: number) => { v.push(Math.cos(a) * r, f(r), Math.sin(a) * r); const q = Math.pow(1 - (r - r0) / (RM - r0), 3); tmp.copy(A).multiplyScalar(0.2 + 0.7 * (1 - Math.pow(r / RM, 3))).lerp(B, q); if (q > 0.85) tmp.lerp(W, (q - 0.85) * 3); c.push(tmp.r, tmp.g, tmp.b); };
  for (let i = 0; i <= 18; i++) { const r = r0 + (RM - r0) * Math.pow(i / 18, 1.7); for (let j = 0; j < 72; j++) { pt(r, (j / 72) * 6.2832); pt(r, ((j + 1) / 72) * 6.2832); } }
  for (let j = 0; j < 36; j++) for (let i = 0; i < 18; i++) { const a = (j / 36) * 6.2832; pt(r0 + (RM - r0) * Math.pow(i / 18, 1.7), a); pt(r0 + (RM - r0) * Math.pow((i + 1) / 18, 1.7), a); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  const mat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }); k.own(geo); k.own(mat);
  const well = new THREE.LineSegments(geo, mat); g.add(well);
  const r = rng(77), swirl = put(g, k.cloud(900, (i) => { const R = r0 + 0.2 + Math.pow(r(), 1.3) * 6, a = r() * 6.283; const p: P3 = [Math.cos(a) * R, f(R) + 0.05, Math.sin(a) * R]; return { from: p, to: p, color: i % 3 ? '#8fa8ff' : '#ff9de6', size: 0.07 + r() * 0.12, d: r() }; }));
  const users = put(g, k.cloud(2600, (i) => { const a = r() * 6.283, R = 7 + r() * 26; const p: P3 = [Math.cos(a) * R, 1 + (r() - 0.5) * 9, -6 - r() * 26]; return { from: p, to: p, color: [C.blue, C.purple, C.pink, C.teal][i % 4] ?? C.blue, size: 0.16 + r() * 0.2, d: r() }; }));
  const throat = [put(g, k.glow('#ff9de6')), put(g, k.glow('#ffffff'))];
  const mx = (i: number) => (i - 3.5) * 1.82, my = (i: number) => -1.3 - 0.02 * Math.pow(i - 3.5, 2), mz = 2.2;
  const moons = many(g, 8, (i) => { const p = pal(i + 3); return k.planet(p[0], p[1], p[2], i + 60, { oct: 3 }); }), nums = many(g, 8, (i) => k.label(String(i), '#ffffff', 0.46, { weight: 700 })), marks = many(g, 2, () => k.panel(C.mint, 9));
  const jobs = [{ s: 135.6, key: '"alice"', to: 5, val: 'alice: 1', c: C.amber }, { s: 143.6, key: '"brad"', to: 2, val: 'brad: 2', c: C.teal }, { s: 149.3, key: '"alice"', to: 5, val: '', c: C.mint }];
  const DUR = 4.2;
  const probes = jobs.map((j) => ({ g: put(g, k.glow(j.c)), w: put(g, k.glow('#ffffff')), l: put(g, k.label(j.key, j.c, 0.6)), shot: put(g, k.beam(j.c, { w: 0.26, arrow: true })), tail: many(g, 12, () => k.glow(j.c)), n: put(g, k.label('5', '#ffffff', 0.7, { weight: 700 })) }));
  const store = [0, 1].map((i) => put(g, k.label(jobs[i]?.val ?? '', jobs[i]?.c ?? C.amber, 0.46)));
  const orbit = (q: number): P3 => { const e = Math.pow(q, 1.25), R = mix(6, r0 * 0.6, 1 - Math.pow(1 - e, 0.8)), a = 2.7 + 13 * Math.pow(q, 1.7); return [Math.cos(a) * R, f(R) + 0.25, Math.sin(a) * R]; };
  return {
    from: 133.4, to: 156.6, group: g,
    cam: [[133.4, 0, 14, 22, 0, 0, 0], [136.6, -1.6, 4.9, 14.2, 0, 0.1, 0], [140.5, 0.2, 4.2, 13.8, 0, 0.1, 0], [148, 1.4, 4.1, 13.8, 0, 0.1, 0], [151, 0, 4.4, 14.1, 0, 0.1, 0], [156.6, -0.8, 4.7, 14.4, 0, 0.15, 0]],
    update(t) {
      const spin = -t * 0.12; well.rotation.y = spin; mat.opacity = k.a * 0.9 * eo(134, 136, t); swirl.obj.rotation.y = -t * 0.3; swirl.u.a.value = k.a * 0.9; swirl.u.time.value = t; swirl.obj.visible = k.a > 0.01;
      users.u.a.value = k.a * (0.15 + 0.85 * ss(148.4, 150.4, t)); users.u.time.value = t; users.obj.visible = k.a > 0.01; users.obj.rotation.y = Math.sin(t * 0.05) * 0.1;
      const bang = jobs.reduce((s, j) => s + flash(t, j.s + DUR, 1), 0), ty = f(r0) + 0.1; throat[0]?.set([0, ty, 0], 3.4 + bang * 3, 0.7 + bang * 0.4); throat[1]?.set([0, ty, 0], 1.1 + bang * 2, 0.8);
      moons.forEach((m, i) => {
        const q = 135.4 + i * 0.12, hit = jobs.reduce((s, j) => s + (j.to === i ? flash(t, j.s + DUR + 0.75, 1.6) : 0), 0), chosen = jobs.some((j) => j.to === i && t > j.s + DUR + 0.7);
        m.set([mx(i), my(i), mz], 0.55 * pop(q, q + 0.7, t) * (1 + hit * 0.15), 1, t * 0.3 + i, hit + (chosen ? 0.35 : 0)); nums[i]?.set([mx(i), my(i), mz], ss(q + 0.4, q + 0.8, t));
      });
      probes.forEach((p, i) => {
        const j = jobs[i]; if (!j) return; const q = (t - j.s) / DUR, a = ss(j.s, j.s + 0.5, t) * (1 - ss(j.s + DUR, j.s + DUR + 0.15, t)), qq = cl(q), at = orbit(qq);
        p.g.set(at, 2.6, a); p.w.set(at, 0.9, a); p.l.set([at[0], at[1] + 0.62, at[2]], a * (1 - ss(0.86, 0.96, qq)));
        p.tail.forEach((s, n) => { const z = q - (n + 1) * 0.012; s.set(orbit(cl(z)), 1.9 - n * 0.12, z > 0 ? a * (0.6 - n * 0.045) : 0); });
        const s0 = j.s + DUR, dst: P3 = [mx(j.to), my(j.to) + 0.6, mz]; p.shot.set([0, ty - 0.05, 0.1], dst, eo(s0, s0 + 0.75, t), win(t, s0, s0 + 3.2, 0.2), { mid: [mx(j.to) * 0.55, ty - 0.02, 1.2], flow: t * 1.4 });
        p.n.set([0, 0, 0], 0);
      });
      const m0 = win(t, 140.5, 160), m1 = win(t, 148.5, 160); marks[0]?.set([mx(5), my(5), mz], 1.36, 1.36, m0, { fa: 0, stroke: C.amber, glow: 0.9 }); marks[1]?.set([mx(2), my(2), mz], 1.36, 1.36, m1, { fa: 0, stroke: C.teal, glow: 0.9 });
      store[0]?.set([mx(5), my(5) - 0.9, mz], m0); store[1]?.set([mx(2), my(2) - 0.9, mz], m1);
    },
  };
}

/* ---------------------------------------------------------------- 7 · trees and graphs */
function links(k: Kit): Site {
  const g = new THREE.Group();
  const tp: P3[] = [[0, 2.3, 0], [-3.6, 0.32, -0.6], [3.6, 0.32, 0.3], [-5.4, -1.6, 0.2], [-1.85, -1.6, -0.6], [1.85, -1.6, 0.2], [5.4, -1.6, -0.4]], par = [-1, 0, 0, 1, 1, 2, 2];
  const nm = ['Home', 'Photos', 'Music', 'Trips', 'Family', 'Rock', 'Jazz'], tc = [C.amber, C.blue, C.pink, C.teal, C.purple, C.coral, C.mint];
  const spiral = k.canvasTex(256, 256, (c) => {
    const r = rng(3); c.globalCompositeOperation = 'lighter'; const z = c.createRadialGradient(128, 128, 0, 128, 128, 60); z.addColorStop(0, 'rgba(255,255,255,1)'); z.addColorStop(0.25, 'rgba(255,255,255,.45)'); z.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = z; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) { const q = Math.pow(r(), 0.7), a = Math.floor(r() * 2) * Math.PI + q * 5.4 + (r() - 0.5) * (0.9 - q * 0.3), R = q * 118; c.fillStyle = `rgba(255,255,255,${0.3 * (1 - q) + 0.07})`; c.beginPath(); c.arc(128 + Math.cos(a) * R, 128 + Math.sin(a) * R, 0.8 + r() * 2.4 * (1 - q * 0.5), 0, 7); c.fill(); }
  });
  const gal = tp.map((_, i) => { const m = k.own(new THREE.MeshBasicMaterial({ map: spiral, color: col(tc[i] ?? C.blue), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); const h = new THREE.Group(), q = new THREE.Mesh(k.quad, m); h.add(q); h.rotation.x = -0.95; h.rotation.y = 0.15 * (i % 3) - 0.15; g.add(h); return { h, q, m }; });
  const hl = many(g, 7, (i) => k.glow(tc[i] ?? C.blue)), ed = many(g, 6, () => k.beam('#8ea2ff', { w: 0.17 })), lb = nm.map((s) => put(g, k.label(s, C.ink, 0.48, { mono: false })));
  const visit = [0, 1, 3, 4, 2, 5, 6], order = many(g, 7, (i) => k.label(String(i + 1), C.amber, 0.44, { weight: 700 }));
  const ox = 30, gp: P3[] = [[-5.6, 0.1, 0.4], [-2.9, 2.0, -1], [-2.5, -0.2, 1], [-3.3, -2.1, -0.6], [0.6, 1.5, 0.6], [0.5, -1.5, -0.8], [3.1, 2.2, -0.8], [3.4, 0.0, 0.8], [3.0, -2.2, 0], [6.0, 0.9, 0]], lv = [0, 1, 1, 1, 2, 2, 3, 3, 3, 4];
  const ge = [[0, 1], [0, 2], [0, 3], [1, 2], [2, 3], [1, 4], [2, 4], [2, 5], [3, 5], [4, 6], [4, 7], [5, 7], [5, 8], [6, 9], [7, 9], [7, 8]] as const, lc = [C.mint, C.amber, C.pink, C.purple, C.blue];
  const gs = many(g, 10, (i) => k.glow(lc[lv[i] ?? 0] ?? C.blue)), gw = many(g, 10, () => k.glow('#ffffff')), gb = ge.map(() => put(g, k.beam('#7f95ea', { w: 0.15 }))), waves = many(g, 10, (i) => k.beam(lc[lv[i] ?? 0] ?? C.blue, { w: 0.08 }));
  const gl = lv.map((l) => put(g, k.label(l === 0 ? 'You' : String(l), l === 0 ? C.mint : lc[l], 0.52, { mono: false, weight: 700 })));
  const T0 = 164.6, HOP = 1.05;
  return {
    from: 153.4, to: 171.6, group: g,
    cam: [[153.4, 5, 5, 24, 0, 0, 0], [156.4, -1.2, 1.2, D + 0.6, 0, 0.1, 0], [161.4, 0.8, 0.5, D, 0, 0.1, 0], [163.6, ox - 1.4, 0.5, D, ox + 0.1, 0.1, 0], [171.6, ox + 1.6, 0.2, D - 0.2, ox + 0.1, 0.1, 0]],
    update(t) {
      const o = 1 - ss(162, 163.2, t), dfs = (i: number) => 158.4 + visit.indexOf(i) * 0.5;
      gal.forEach((x, i) => { const p = tp[i]; if (!p) return; const l = i === 0 ? 0 : i < 3 ? 1 : 2, s = 155 + l * 0.75 + (i % 2) * 0.15, z = pop(s, s + 0.9, t), a = o * k.a * cl(z), hot = flash(t, dfs(i), 1.2), lit = t > dfs(i) ? 1 : 0; x.h.visible = a > 0.01; x.h.position.set(...p); x.q.scale.setScalar(Math.max(0.01, (3 - l * 0.45) * z * (1 + hot * 0.25))); x.q.rotation.z = t * 0.35 + i; x.m.opacity = a * (0.85 + 0.15 * lit); hl[i]?.set(p, 2.6 + hot * 2.5, o * cl(z) * (0.35 + lit * 0.25 + hot * 0.6)); lb[i]?.set([p[0], p[1] - (l === 2 ? 0.82 : 0.78), p[2] + 0.3], o * ss(s + 0.5, s + 1, t)); order[visit.indexOf(i)]?.set([p[0] + 0.85, p[1] + 0.52, p[2] + 0.3], o * ss(dfs(i), dfs(i) + 0.25, t)); });
      ed.forEach((b, i) => { const c = tp[i + 1], p = tp[par[i + 1] ?? 0]; if (!c || !p) return; const s = 155.5 + (i < 2 ? 0 : 0.75), d = dfs(i + 1), lit = t > d - 0.35; b.set(p, c, eo(s, s + 0.7, t), o * ss(s, s + 0.2, t) * (lit ? 1 : 0.6), { flow: t * 0.6, pulse: lit && t < d + 0.4 ? cl((t - d + 0.35) / 0.4) * 1.2 : -9, color: lit ? C.amber : undefined }); });
      gp.forEach((p0, i) => { const p: P3 = [p0[0] + ox, p0[1], p0[2]], s = 162 + i * 0.1, a = ss(s, s + 0.6, t), h = T0 + (lv[i] ?? 0) * HOP, hot = flash(t, h, 1.4), lit = t > h; gs[i]?.set(p, (lit ? 3 : 1.9) + hot * 2.5, a * (lit ? 0.95 : 0.5)); gw[i]?.set(p, lit ? 1.1 + hot : 0.75, a * (lit ? 1 : 0.7)); gl[i]?.set([p[0], p[1] + 0.62, p[2] + 0.1], ss(h, h + 0.3, t)); const q = eo(h, h + 1.6, t) * 1.7; waves[i]?.ring(p, [q, 0, 0], [0, q, 0], 1, t > h ? 1 - cl((t - h) / 1.6) : 0); });
      gb.forEach((b, i) => { const e = ge[i], A = e && gp[e[0]], B = e && gp[e[1]]; if (!e || !A || !B) return; const la = lv[e[0]] ?? 0, tree = (lv[e[1]] ?? 0) > la, h = T0 + la * HOP, q = cl((t - h - 0.15) / (HOP - 0.2)), s = 162.6 + i * 0.07; b.set([A[0] + ox, A[1], A[2]], [B[0] + ox, B[1], B[2]], eo(s, s + 0.6, t), ss(s, s + 0.3, t) * (tree && q > 0 ? 0.95 : 0.5), { pulse: tree && q > 0 && q < 1 ? q : -9, color: tree && q >= 1 ? lc[la + 1] : undefined }); });
    },
  };
}

/* ---------------------------------------------------------------- 8 · Big-O */
function bigO(k: Kit): Site {
  const g = new THREE.Group(), O: P3 = [-5.6, -2.15, 0], ex = 3.6;
  const ax = many(g, 2, () => k.beam('#c9d2ff', { w: 0.13, arrow: true })), grid = many(g, 5, () => k.beam('#4a5cae', { w: 0.05, core: 0.2 })), nl = put(g, k.label('more data →', C.dim, 0.42, { mono: false }));
  const cs: { c: string; b: P3; m: P3; s: number; n: string; l: P3 }[] = [
    { c: C.mint, b: [ex, -1.65, 0], m: [-1, -1.65, 0], s: 171.2, n: 'O(1)', l: [4.7, -1.55, 0] },
    { c: C.amber, b: [ex, 1.15, 0], m: [-1, -0.5, 0], s: 172.3, n: 'O(n)', l: [4.7, 1.2, 0] },
    { c: C.coral, b: [0.2, 3.0, 0], m: [-2.7, -2.15, 0], s: 173.4, n: 'O(n²)', l: [1.65, 2.55, 0] },
  ];
  const bs = cs.map((c) => put(g, k.beam(c.c, { w: 0.27 }))), heads = cs.map((c) => [put(g, k.glow(c.c)), put(g, k.glow('#ffffff'))]), tails = cs.map((c) => many(g, 8, () => k.glow(c.c))), lbs = cs.map((c) => put(g, k.label(c.n, c.c, 0.68, { weight: 700 })));
  const giant = put(g, k.planet('#26164f', '#b0569e', '#ff9ddf', 91, { bands: 4.5, ring: '#ffd6f2', oct: 5 }));
  return {
    from: 168.4, to: 999, group: g,
    cam: [[168.4, -6, 3, 24, 0, 0, 0], [171.4, -0.9, 0.7, D + 0.7, 0, 0.1, 0], [176, 0.6, 0.2, D, 0, 0.1, 0], [180, 0, 1.6, 17.5, 0, 0.9, 0]],
    update(t) {
      const dim = 1 - 0.35 * ss(176, 177, t); giant.set([13, 7.5, -26], 6.5, 1, t * 0.06, 0.1);
      ax[0]?.set(O, [5.8, O[1], 0], eo(170, 171.2, t), 0.9); ax[1]?.set(O, [O[0], 2.9, 0], eo(170.2, 171.3, t), 0.9); nl.set([3.9, O[1] - 0.42, 0], ss(171, 171.6, t) * dim);
      grid.forEach((b, i) => { const x = O[0] + (i + 1) * 1.9; b.set([x, O[1], -0.1], [x, 2.6, -0.1], eo(170.4 + i * 0.1, 171.4 + i * 0.1, t), 0.5); });
      cs.forEach((c, i) => {
        const S: P3 = i === 0 ? [O[0], -1.65, 0] : O, m: P3 = i === 1 ? lerp3(S, c.b, 0.5) : c.m, q = io(c.s, c.s + 1.7, t); bs[i]?.set(S, c.b, q, ss(c.s, c.s + 0.2, t) * dim, { mid: m, pulse: q >= 1 ? ((t * 0.45 + i * 0.3) % 1.4) : -9 });
        const live = ss(c.s, c.s + 0.2, t), at = bez(S, m, c.b, q), boom = i === 2 ? flash(t, c.s + 1.6, 1.6) : 0; heads[i]?.[0]?.set(at, 2.2 + boom * 6, live); heads[i]?.[1]?.set(at, 0.8 + boom * 2, live);
        tails[i]?.forEach((s, n) => { const z = io(c.s, c.s + 1.7, t - (n + 1) * 0.05); s.set(bez(S, m, c.b, z), 1.7 - n * 0.16, live * (q < 1 ? 0.5 - n * 0.05 : 0)); }); lbs[i]?.set(c.l, ss(c.s + 1.2, c.s + 1.6, t), pop(c.s + 1.2, c.s + 1.8, t));
      });
    },
  };
}

export const buildSites = (k: Kit): Site[] => [hook, ram, arrays, dynamic, linked, orders, hash, links, bigO].map((f) => f(k));
