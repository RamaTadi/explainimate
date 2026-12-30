import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { bounce, C, clamp, hold, lerp, outBack, rnd, seg, smooth, stepAt } from '../../ease';
import { arc, col, hop, link, pop, type Kit, type V3 } from '../../kit';
import { edge, node } from '../../pieces';
import type { Program, SegmentScene, Step } from '../../segment';
import { board, climber, hopAlong, vec } from './props';

const K = new THREE.Color();

/* ---------- 1 · two roads with the same ending ---------- */
const TOWN: Record<string, [number, number]> = { home: [-8, 1.4], hill: [-2.4, -4], lake: [-2.2, 4.6], bridge: [2.6, 0.2], beach: [8, 0.4] };
function roads(k: Kit): Beat {
  const g = new THREE.Group();
  const lie = (a: string, b: string, bend: number) => {
    const [ax, az] = TOWN[a]!, [bx, bz] = TOWN[b]!;
    return new THREE.QuadraticBezierCurve3(new THREE.Vector3(ax, 0.22, az), new THREE.Vector3((ax + bx) / 2, 0.22, (az + bz) / 2 + bend), new THREE.Vector3(bx, 0.22, bz));
  };
  const R = ([['home', 'hill', -1.4, '10', C.plum], ['hill', 'bridge', -1, '15', C.plum], ['home', 'lake', 1.4, '12', C.teal], ['lake', 'bridge', 1, '8', C.teal], ['bridge', 'beach', 1.1, '25', C.ochre]] as const).map(([a, b, bend, min, c], i) => {
    const curve = lie(a, b, bend), tb = k.tube(curve, c, 0.3, false), tag = k.tag(`${min} min`, 1.25, c), m = curve.getPointAt(i === 1 ? 0.3 : 0.5);
    tag.position.set(m.x + (i === 4 ? 0.4 : 0.2), 1.6, m.z);
    g.add(tb.mesh, tag);
    return { tb, tag, curve, c, at: 1 + i * 0.5 };
  });
  const spots = Object.entries(TOWN).map(([name, [x, z]], i) => {
    const o = new THREE.Group();
    if (name === 'home') { const b = k.box(2, 1.7, 1.8, C.cream), r = k.mesh(k.geo('roof', () => new THREE.ConeGeometry(1.75, 1.4, 4)), C.rust); b.position.y = 0.85; r.position.y = 2.35; r.rotation.y = Math.PI / 4; o.add(b, r); }
    else if (name === 'hill') { const h = k.lathe('hill', [[2.3, 0.02], [1.7, 1], [0.9, 2.2], [0.02, 2.6]], C.sage); o.add(h); h.position.z = -1.6; }
    else if (name === 'lake') { const l = k.mesh(k.geo('lake', () => new THREE.CylinderGeometry(1.9, 2, 0.35, 32)), '#5fb3b8'); l.position.set(0, 0.16, 0.7); o.add(l); }
    else if (name === 'bridge') { const b = k.tube(arc([-1.5, 0, 0], [1.5, 0, 0], 2.6), C.rust, 0.32, false); b.draw(1); o.add(b.mesh); }
    else { const p = k.box(0.18, 2.6, 0.18, C.deep, 0.08), u = k.lathe('shade', [[1.7, 0.02], [0.9, 0.6], [0.02, 0.9]], C.ochre); p.position.y = 1.3; u.position.y = 2.1; o.add(p, u); }
    const l = k.tag(name, 1.3);
    l.position.set(0, name === 'hill' ? 3.6 : name === 'lake' ? 0.4 : name === 'bridge' ? 3 : 4, name === 'lake' ? 1.6 : 0);
    o.position.set(x, 0, z);
    g.add(o, l);
    l.position.x += x; l.position.z += z;
    return { o, l, at: 0.4 + i * 0.3 };
  });
  const car = new THREE.Group(), base = k.box(1.7, 0.7, 1, C.rust), top = k.box(0.9, 0.55, 0.85, C.cream);
  base.position.y = 0.55; top.position.y = 1.1;
  car.add(base, top);
  g.add(car);
  const verdict = k.tag('25: keep it!', 1.6, C.sage);
  verdict.position.set(5.4, 5.6, 0.6);
  g.add(verdict);
  const trips = [{ at: 7.6, legs: [0, 1, 4], w: [1.1, 1.1, 1] }, { at: 11, legs: [2, 3, 4], w: [1.1, 0.9, 1] }];
  const D = new THREE.Vector3(), P = new THREE.Vector3();
  return {
    from: 0, to: 24, g,
    focus: (t) => track(t, [[7.6, [-8, 1.5, 1.4]], [9.6, null], [11, [-8, 1.5, 1.4]], [13, null], [17.4, [5.4, 0.6, 1]], [19.4, [2.6, 1.8, 0.2]], [21, null]]),
    update(t) {
      spots.forEach((s) => { pop(s.o, t, s.at); pop(s.l, t, s.at + 0.4, 23.6); });
      const keep = hold(t, 15, 23.8, 0.6);
      let on = -1, u = 0;
      trips.forEach((tr) => { let a = tr.at; tr.legs.forEach((l, i) => { if (t >= a) { on = l; u = smooth(seg(t, a, a + tr.w[i]!)); } a += tr.w[i]!; }); });
      const idle = on < 0;
      R.forEach((r, i) => {
        r.tb.draw(smooth(seg(t, r.at, r.at + 1)));
        const glow = i === 4 ? keep : on === i && u < 1 ? 1 : 0;
        r.tb.mesh.material.emissiveIntensity = 0.08 + glow * (0.3 + 0.12 * Math.sin(t * 4));
        r.tb.mesh.position.y = i === 4 ? keep * 0.25 : 0;
        pop(r.tag, t, r.at + 0.9, i === 4 ? 23.6 : 15.4);
        r.tag.position.y = 1.6 + glow * 0.35 + Math.sin(t * 1.8 + i) * 0.05;
      });
      const c = R[idle ? 0 : on]!.curve;
      c.getPointAt(idle ? 0.12 : lerp(0.02, 0.97, u), P); c.getTangentAt(idle ? 0.12 : u, D);
      pop(car, t, 2.6);
      car.position.set(P.x, 0.2 + Math.abs(Math.sin(t * 9)) * 0.08 * (u > 0 && u < 1 ? 1 : 0.2), P.z);
      car.rotation.y = Math.atan2(-D.z, D.x);
      pop(verdict, t, 17.4, 23.6);
    },
  };
}

/* ---------- the staircase, shared by two beats ---------- */
const SX = 2.95;
function staircase(k: Kit, n: number) {
  const g = new THREE.Group();
  const top = (i: number): V3 => [(i - (n - 1) / 2) * SX, 1.25 + i * 1.02, 0];
  const steps = Array.from({ length: n }, (_, i) => {
    const [x, h] = top(i), o = new THREE.Group(), b = k.box(SX - 0.08, h, 3.6, i % 2 ? '#e8c79a' : C.cream, 0.2);
    b.position.y = h / 2;
    const no = k.text(String(i), 1.25, C.ink);
    no.position.set(0, h - 0.64, 1.86);
    o.add(b, no);
    o.position.x = x;
    g.add(o);
    return { o, mat: b.material, base: i % 2 ? '#e8c79a' : C.cream };
  });
  return {
    g, top, steps,
    render(t: number, at: number, tint: (i: number) => readonly [string, number] = () => [C.teal, 0]) {
      steps.forEach((s, i) => {
        const p = outBack(seg(t, at + i * 0.18, at + 0.8 + i * 0.18));
        s.o.position.y = (p - 1) * (top(i)[1] + 1);
        s.o.visible = p > 0;
        const [c, a] = tint(i);
        s.mat.color.copy(col(s.base)).lerp(col(c), a);
      });
    },
  };
}

/* ---------- 2 · every way to step 4 ---------- */
const ROUTES = [[1, 1, 1, 1], [2, 1, 1], [1, 2, 1], [1, 1, 2], [2, 2]];
const ROUTE_AT = [30.4, 34, 37.3, 40.6, 43.9];
function stairs(k: Kit): Beat {
  const g = new THREE.Group(), st = staircase(k, 5), man = climber(k);
  g.add(st.g, man);
  const colour = [C.teal, C.ochre, C.plum, C.sage, C.rust];
  const cards = ROUTES.map((r, i) => {
    const b = k.block(5.4, 1.1, 0.8, colour[i]!, r.join(' + '), 1.05, i === 1 || i === 3 ? C.ink : C.cream);
    g.add(b.g);
    return b;
  });
  const flag = k.tag('step 4', 1.4, C.rust);
  flag.position.set(st.top(4)[0], st.top(4)[1] + 3, 0);
  const from3 = k.tube(arc([st.top(3)[0], st.top(3)[1] + 0.2, 0.6], [st.top(4)[0] - 0.3, st.top(4)[1] + 0.3, 0.6], 2), C.teal, 0.16);
  const from2 = k.tube(arc([st.top(2)[0], st.top(2)[1] + 0.2, -0.4], [st.top(4)[0] - 0.6, st.top(4)[1] + 0.3, -0.4], 5), C.plum, 0.16);
  const n3 = k.block(2.5, 1.5, 1, C.teal, '3', 1.6, C.cream), n2 = k.block(2.5, 1.5, 1, C.plum, '2', 1.6, C.cream), n4 = k.block(2.7, 1.7, 1.1, C.ochre, '5', 1.8);
  g.add(flag, from3.mesh, from3.tip, from2.mesh, from2.tip, n3.g, n2.g, n4.g);
  const paths = ROUTES.map((r, i) => {
    let s = 0;
    const stops = [st.top(0)], times: number[] = [];
    r.forEach((h, j) => { s += h; stops.push(st.top(s)); times.push(ROUTE_AT[i]! + 0.1 + j * 0.58); });
    return { stops, times };
  });
  return {
    from: 24, to: 66, g,
    focus: (t) => {
      const i = stepAt(t, ROUTE_AT);
      if (i >= 0 && t < 46.4) return t < ROUTE_AT[i]! + 1.6 ? [st.top(0)[0], 1.8, 1] : null;
      return track(t, [[53, [st.top(3)[0], st.top(3)[1] + 0.8, 1.6]], [55.4, [st.top(2)[0], st.top(2)[1] + 0.8, 1.6]], [58, [st.top(4)[0], st.top(4)[1] + 1, 1.6]], [60, null]]);
    },
    update(t) {
      const why = t > 50;
      const i = Math.max(0, stepAt(t, ROUTE_AT)), p = paths[i]!;
      st.render(t, 24.2, (n) => {
        if (why) return n === 4 ? [C.ochre, 0.7 * seg(t, 58, 58.5)] : n === 3 ? [C.teal, 0.55 * seg(t, 53, 53.5)] : n === 2 ? [C.plum, 0.5 * seg(t, 55.4, 55.9)] : [C.teal, 0];
        const hit = t > ROUTE_AT[0]! && p.stops.some((q, j) => q === st.top(n) || (q[0] === st.top(n)[0] && t > (j ? p.times[j - 1]! + 0.4 : 0)));
        return [colour[i]!, hit && n > 0 && t < 47.4 ? 0.5 : 0];
      });
      hopAlong(man, t, p.stops, p.times, 0.5, 1.3);
      // back to the start between two tries
      const next = ROUTE_AT[i + 1] ?? 47.6;
      const gone = smooth(seg(t, next - 0.5, next - 0.25)), back = i ? smooth(seg(t, ROUTE_AT[i]! - 0.02, ROUTE_AT[i]! + 0.15)) : outBack(seg(t, 25.6, 26.2));
      const s = back * (1 - gone);
      man.visible = s > 0.01; man.scale.setScalar(Math.max(0.001, s));
      man.position.y += Math.abs(Math.sin(t * 3)) * 0.06;
      cards.forEach((c, n) => {
        const a = ROUTE_AT[n]! + 0.3, q = outBack(seg(t, a, a + 0.6)), out = smooth(seg(t, 50.2 + n * 0.08, 51 + n * 0.08));
        c.g.visible = q > 0 && out < 1;
        c.g.scale.setScalar(Math.max(0.001, q));
        c.g.position.set(-5.6 - out * 14, 9.4 - n * 1.24 + Math.sin(t * 1.6 + n) * 0.04, -2);
      });
      pop(flag, t, 27.6, 52.6);
      from3.draw(smooth(seg(t, 53.4, 54.3))); from2.draw(smooth(seg(t, 55.8, 56.8)));
      const put = (b: THREE.Group, at: number, n: number, dy: number) => { pop(b, t, at); b.position.set(st.top(n)[0], st.top(n)[1] - dy + Math.sin(t * 1.7 + n) * 0.03, 2.2); };
      put(n3.g, 53, 3, 2.3); put(n2.g, 55.4, 2, 2.15);
      pop(n4.g, t, 58.2);
      n4.g.position.set(st.top(4)[0], st.top(4)[1] + 1.05 + Math.abs(Math.sin(t * 2)) * 0.12, 0.4);
    },
  };
}

/* ---------- 3 · the tree of calls, and the mountain ---------- */
interface Call { n: number; x: number; d: number; up: number }
const CALLS: Call[] = [];
{
  let slot = 0;
  const walk = (n: number, d: number, up: number): number => {
    const me = CALLS.length;
    CALLS.push({ n, x: 0, d, up });
    if (n > 1) walk(n - 1, d + 1, me);
    CALLS[me]!.x = slot++;
    if (n > 1) walk(n - 2, d + 1, me);
    return me;
  };
  walk(5, 0, -1);
}
const CALL_AT = CALLS.map((_, i) => 70.6 + i * 0.95);
function calls(k: Kit): Beat {
  const g = new THREE.Group(), tree = new THREE.Group();
  const at = (c: Call): V3 => [(c.x - 7) * 1.3, 8.9 - c.d * 1.95, -c.d * 0.1];
  const nodes = CALLS.map((c, i) => {
    const o = node(k, String(c.n), C.ochre, 0.88, C.ink), e = c.up >= 0 ? edge(k) : null;
    tree.add(o.g); if (e) tree.add(e);
    return { ...o, e, c, p: vec(at(c)), i };
  });
  const count = board(k, 4.6, 1.7, C.rust, [...CALLS.map((_, i) => `${i + 1} call${i ? 's' : ''}`), '0 calls'], 1.4);
  const same3 = k.tag('ways(3): 2 times', 1.45, C.plum), same2 = k.tag('ways(2): 3 times', 1.45, C.rust);
  same3.position.set(3, 0.9, 1); same2.position.set(3, 0.9, 1);
  g.add(tree, count.g, same3, same2);
  // the mountain of 2,692,537 calls
  const N = 330, heap = k.mob(k.rounded(0.95, 0.95, 0.95, 0.2), N);
  const spots = Array.from({ length: N }, (_, i) => {
    const layer = [0, 100, 181, 245, 290, 315, N].findIndex((s, j, a) => i < (a[j + 1] ?? N)), R = 8.4 - layer * 1.4, a = rnd(i) * 6.283, r = R * Math.sqrt(rnd(i + 900));
    return { x: Math.cos(a) * r, z: Math.sin(a) * r * 0.55, y: 0.5 + layer * 1.05, at: 96 + (layer * 0.7 + rnd(i + 50) * 1.8) };
  });
  g.add(heap.m);
  const huge = k.block(9.4, 2, 1, C.rust, '2692537 calls', 1.6, C.cream);
  g.add(huge.g);
  return {
    from: 66, to: 106, g,
    focus: (t) => { const i = stepAt(t, CALL_AT); return i >= 0 && t < 84.8 ? at(CALLS[i]!) : track(t, [[85.2, at(CALLS[0]!)], [86.6, [6.4, 9.4, 0.6]], [88.4, null], [96.2, [0, 6, 1]], [98.2, [0, 9.4, 1]], [100, null]]); },
    update(t) {
      const sink = smooth(seg(t, 94.6, 95.8));
      tree.visible = sink < 1;
      tree.position.y = -sink * 14;
      const now = stepAt(t, CALL_AT);
      const s3 = hold(t, 88.4, 94.4, 0.4), s2 = hold(t, 90.8, 94.4, 0.4);
      nodes.forEach((n, i) => {
        const a = i ? CALL_AT[i]! : 67.4, show = outBack(seg(t, a, a + 0.55)), hit = i === now && t < 85 ? 1 - seg(t, a + 0.5, a + 0.95) : 0;
        n.g.visible = show > 0.01;
        n.g.scale.setScalar(Math.max(0.001, show * (1 + 0.14 * (n.c.n === 3 ? s3 : n.c.n === 2 ? s2 : 0) * (1 + 0.5 * Math.sin(t * 5)))));
        n.g.position.copy(n.p); n.g.position.y += Math.sin(t * 1.5 + i) * 0.05;
        n.mat.color.copy(col(n.c.n <= 1 ? C.sage : C.ochre)).lerp(col(C.teal), hit * 0.9);
        if (n.c.n === 3) n.mat.color.lerp(col(C.plum), s3); else if (n.c.n === 2) n.mat.color.lerp(col(C.rust), s2); else n.mat.color.lerp(col(C.stone), Math.max(s3, s2) * 0.75);
        if (n.e) link(n.e, nodes[n.c.up]!.g.position, n.g.position, smooth(seg(t, a, a + 0.4)));
      });
      count.show(now < 0 ? '0 calls' : `${now + 1} call${now ? 's' : ''}`);
      count.g.visible = t > 69.6 && t < 95.8;
      count.g.position.set(6.6, lerp(15, 9.2, bounce(seg(t, 69.6, 70.4))) - sink * 15, 0);
      pop(same3, t, 88.6, 90.9); pop(same2, t, 91, 94.4);
      heap.show(t > 95.8);
      spots.forEach((s, i) => { const p = seg(t, s.at, s.at + 0.8); heap.put(i, s.x, lerp(15, s.y, bounce(p)) + Math.sin(t * 1.8 + s.x) * 0.03, s.z, p > 0 ? 1 : 0, undefined, K.copy(col(i % 5 ? C.rust : C.ochre)).lerp(col(C.cream), rnd(i + 3) * 0.35)); });
      heap.flush();
      huge.g.visible = t > 98.2;
      huge.g.position.set(0, lerp(16, 9.4, bounce(seg(t, 98.2, 99))) + Math.sin(t * 2) * 0.06, 0.6);
    },
  };
}

/* ---------- 4 · the same calls with a memo ---------- */
const E0 = 110, EV = (i: number) => E0 + i * 1.25;
/** Every node of the smaller tree: value, place, parent, the event that asks it, what it does. */
const ASK: { n: number; p: V3; up: number; ev: number; kind: 'work' | 'base' | 'memo' }[] = [
  { n: 5, p: [0.8, 9, 0], up: -1, ev: 0, kind: 'work' }, { n: 4, p: [-2.2, 7.2, 0], up: 0, ev: 1, kind: 'work' }, { n: 3, p: [-4.6, 5.4, 0], up: 1, ev: 2, kind: 'work' }, { n: 2, p: [-6.6, 3.6, 0], up: 2, ev: 3, kind: 'work' },
  { n: 1, p: [-8.2, 1.7, 0], up: 3, ev: 4, kind: 'base' }, { n: 0, p: [-5, 1.7, 0], up: 3, ev: 5, kind: 'base' }, { n: 1, p: [-2.6, 3.6, 0], up: 2, ev: 7, kind: 'base' }, { n: 2, p: [0.4, 5.4, 0], up: 1, ev: 9, kind: 'memo' }, { n: 3, p: [3.8, 7.2, 0], up: 0, ev: 11, kind: 'memo' },
];
const KEEP = [{ n: 2, v: 2, ev: 6, node: 3 }, { n: 3, v: 3, ev: 8, node: 2 }, { n: 4, v: 5, ev: 10, node: 1 }, { n: 5, v: 8, ev: 12, node: 0 }];
function memo(k: Kit): Beat {
  const g = new THREE.Group(), tree = new THREE.Group();
  const nodes = ASK.map((a) => { const o = node(k, String(a.n), C.ochre, 0.92, C.ink), e = a.up >= 0 ? edge(k) : null; tree.add(o.g); if (e) tree.add(e); return { ...o, e, a, p: vec(a.p) }; });
  const sx = (i: number) => 1.9 + i * 2.05, SZ = 3;
  const shelf = k.box(8.9, 1.2, 2.3, C.deep, 0.26), name = k.tag('memo', 1.4, C.plum);
  shelf.position.set(sx(1.5), 0.6, SZ);
  name.position.set(sx(1.5), 4.7, SZ);
  g.add(tree, shelf, name);
  const slots = KEEP.map((s, i) => {
    const no = k.text(String(s.n), 1.15, C.cream), b = k.block(1.75, 1.75, 1.6, C.teal, String(s.v), 1.7, C.cream);
    no.position.set(sx(i), 0.62, SZ + 1.2);
    g.add(no, b.g);
    return { ...b, no, s };
  });
  const gifts = [{ ev: 9, slot: 0, node: 7 }, { ev: 11, slot: 1, node: 8 }].map((f) => { const b = k.block(1.2, 1.2, 1.1, C.sage, String(KEEP[f.slot]!.v), 1.2); g.add(b.g); return { ...f, g: b.g }; });
  const before = k.block(9, 2, 1.2, C.rust, '2692537 calls', 1.6, C.cream), after = k.block(5.4, 2, 1.2, C.sage, '59 calls', 1.6);
  const lb = k.tag('without memo', 1.4, C.rust), la = k.tag('with memo', 1.4, C.sage);
  const verdict = k.plaque('O(n)', 'each step once', C.sage);
  g.add(before.g, after.g, lb, la, verdict);
  return {
    from: 106, to: 146, g,
    focus: (t) => {
      const i = Math.floor((t - E0) / 1.25);
      if (i >= 0 && i <= 12) { const kp = KEEP.findIndex((s) => s.ev === i); return kp >= 0 ? [sx(kp), 2.2, SZ + 0.8] : ASK.find((a) => a.ev === i)!.p; }
      return track(t, [[126.6, ASK[0]!.p], [128, null], [132, [0.6, 2.6, 1]], [134, null]]);
    },
    update(t) {
      const off = smooth(seg(t, 129.6, 130.8));
      tree.visible = off < 1; tree.position.y = -off * 14;
      nodes.forEach((n, i) => {
        const a = i ? EV(n.a.ev) : 107.4, show = outBack(seg(t, a, a + 0.55)), done = n.a.kind === 'work' ? seg(t, EV(KEEP.find((s) => s.node === i)!.ev) + 0.3, EV(KEEP.find((s) => s.node === i)!.ev) + 0.8) : 0;
        n.g.visible = show > 0.01; n.g.scale.setScalar(Math.max(0.001, show));
        n.g.position.copy(n.p); n.g.position.y += Math.sin(t * 1.5 + i) * 0.05;
        n.mat.color.copy(col(n.a.kind === 'base' ? C.sage : C.ochre)).lerp(col(C.teal), n.a.kind === 'memo' ? seg(t, a + 0.7, a + 1) : done * 0.75);
        if (n.e) link(n.e, nodes[n.a.up]!.g.position, n.g.position, smooth(seg(t, a, a + 0.4)));
      });
      const sOff = off * 14;
      shelf.position.y = lerp(-1, 0.6, smooth(seg(t, 106.4, 107.4))) - sOff;
      shelf.visible = off < 1;
      pop(name, t, 107.6, 129.6);
      slots.forEach((s, i) => {
        const a = EV(s.s.ev), p = smooth(seg(t, a, a + 0.8)), from = ASK[s.s.node]!.p;
        s.no.visible = t > 107.4 && off < 1; s.no.position.y = 0.62 - sOff;
        s.g.visible = p > 0 && off < 1;
        const use = gifts.reduce((m, f) => m + (f.slot === i ? hold(t, EV(f.ev), EV(f.ev) + 1.2, 0.3) : 0), 0);
        hop(s.g, [from[0], from[1], 1], [sx(i), 2.1, SZ], p, 1.2);
        s.g.position.y += -sOff + use * 0.4 + Math.sin(t * 1.6 + i) * 0.03;
        s.mat.color.copy(col(C.teal)).lerp(col(C.sage), use);
      });
      gifts.forEach((f) => {
        const p = seg(t, EV(f.ev) + 0.1, EV(f.ev) + 0.95), to = ASK[f.node]!.p;
        f.g.visible = p > 0 && t < 129.6;
        hop(f.g, [sx(f.slot), 2.6, SZ], [to[0] + 1.5, to[1] + 0.2, 0.8], smooth(p), 0.6);
      });
      before.g.visible = t > 131.8; after.g.visible = t > 132.8;
      before.g.position.set(-0.6, lerp(15, 7.6, bounce(seg(t, 131.8, 132.6))) + Math.sin(t * 1.5) * 0.05, -1);
      after.g.position.set(-4.4, lerp(15, 2.8, bounce(seg(t, 132.8, 133.6))) + Math.sin(t * 1.7 + 1) * 0.05, 0.6);
      pop(lb, t, 132.6, 145.4); pop(la, t, 133.6, 145.4);
      lb.position.set(-2.8, 9.5, -0.4); la.position.set(-4.4, 4.7, 1.2);
      verdict.visible = t > 137.4;
      verdict.position.set(4.4, lerp(14, 0, bounce(seg(t, 137.4, 138.2))), 2.2);
      verdict.rotation.y = -0.15 + Math.sin(t * 1.2) * 0.03;
    },
  };
}

/* ---------- 5 · bottom-up: the stairs fill themselves ---------- */
const W = [1, 1, 2, 3, 5, 8], FILL = [153.4, 155.8, 158.2, 160.6];
function fill(k: Kit): Beat {
  const g = new THREE.Group(), st = staircase(k, 6), man = climber(k);
  g.add(st.g, man);
  const ones = W.map((_, i) => { const b = k.block(1.7, 1.5, 1.5, i < 2 ? C.teal : C.stone, '1', 1.5, i < 2 ? C.cream : C.ink); g.add(b.g); return b; });
  const vals = W.map((v, i) => { if (i < 2) return null; const b = k.block(1.75, 1.6, 1.6, C.teal, String(v), 1.6, C.cream); g.add(b.g); return b; });
  const seat = (i: number, lift = 0): V3 => { const [x, y] = st.top(i); return [x, y + 0.8 + lift, 0.6]; };
  const arrows = FILL.map((a, j) => {
    const i = j + 2, to = seat(i, 1.05);
    return { a, l: [1, 2].map((b) => { const s = seat(i - b, 0.95), tb = k.tube(arc([s[0] + 0.1, s[1], s[2]], [to[0] - (b === 1 ? 0.1 : 0.5), to[1], to[2]], b === 1 ? 1 : 2.1), b === 1 ? C.rust : C.plum, 0.13); g.add(tb.mesh, tb.tip); return tb; }), tag: (() => { const x = k.tag(`${W[i - 1]} + ${W[i - 2]} = ${W[i]}`, 1.4, C.teal); x.position.set(-4.6, 8, 0.6); g.add(x); return x; })() };
  });
  const loop = k.tag('one pass, no repeats', 1.5, C.sage);
  loop.position.set(-4.4, 8.8, 0.6);
  g.add(loop);
  return {
    from: 146, to: 174, g,
    focus: (t) => { const i = stepAt(t, FILL); return i >= 0 && t < 162.8 ? seat(i + 2) : track(t, [[150, seat(0)], [152, null], [163, seat(5)], [166, null]]); },
    update(t) {
      const now = stepAt(t, FILL);
      st.render(t, 146.2, (i) => [C.ochre, i === now + 2 && now >= 0 && t < 163 ? 0.6 : 0]);
      ones.forEach((o, i) => {
        const a = 150 + i * 0.12, away = i < 2 ? 0 : smooth(seg(t, FILL[i - 2]! + 0.9, FILL[i - 2]! + 1.3));
        const s = outBack(seg(t, a, a + 0.5)) * (1 - away);
        o.g.visible = s > 0.01; o.g.scale.setScalar(Math.max(0.001, s)); o.g.position.set(...seat(i)); o.g.position.y += Math.sin(t * 1.6 + i) * 0.02;
      });
      vals.forEach((v, i) => {
        if (!v) return;
        const a = FILL[i - 2]! + 1, s = outBack(seg(t, a, a + 0.6)), used = arrows.reduce((m, r, j) => m + (i === j + 1 || i === j ? hold(t, r.a, r.a + 1.6, 0.3) : 0), 0);
        v.g.visible = s > 0.01; v.g.scale.setScalar(Math.max(0.001, s)); v.g.position.set(...seat(i, clamp(used) * 0.18)); v.g.position.y += Math.sin(t * 1.6 + i) * 0.02;
        v.mat.color.copy(col(C.teal)).lerp(col(C.sage), i === 5 ? seg(t, 163, 163.6) : 0);
      });
      arrows.forEach((r) => {
        const end = r.a + 2.35;
        r.l.forEach((tb, j) => tb.draw(t > end ? 0 : smooth(seg(t, r.a + j * 0.15, r.a + 0.9 + j * 0.15))));
        pop(r.tag, t, r.a + 0.5, end);
      });
      pop(loop, t, 164.4, 173.4);
      // the climber hops up beside the numbers and cheers at the top
      const stops = W.map((_, i): V3 => { const [x, y] = st.top(i); return [x, y + 1.6, 0.6]; });
      hopAlong(man, t, stops, [164.6, 165.3, 166, 166.7, 167.4], 0.6, 1.2);
      pop(man, t, 163.6);
      man.position.y += t > 168.2 ? Math.abs(Math.sin(t * 3.4)) * 0.4 : 0;
    },
  };
}

/* ---------- 6 · three everyday uses ---------- */
function uses(k: Kit): Beat {
  const g = new THREE.Group();
  const names = ['maps', 'spelling', 'versions'], cs = [C.teal, C.ochre, C.plum];
  const stands = names.map((n, i) => {
    const o = new THREE.Group(), b = k.block(5.4, 1.7, 4, cs[i]!, n, 1.45, i === 1 ? C.ink : C.cream);
    b.g.position.y = 0.85;
    o.add(b.g); g.add(o);
    return o;
  });
  // maps: a tile with a road and a pin
  const tile = k.box(4.4, 3.6, 0.5, '#cfe0b0', 0.2); tile.position.set(0, 3.7, 0);
  const way = k.tube(new THREE.CatmullRomCurve3([[-1.6, 2.6, 0.4], [-0.9, 3.8, 0.4], [0.4, 3.3, 0.4], [1.3, 4.6, 0.4]].map((p) => new THREE.Vector3(...(p as V3)))), C.rust, 0.14, false);
  const pin = k.ball(0.42, C.rust);
  stands[0]!.add(tile, way.mesh, pin);
  // spelling: "teh" sorts itself into "the"
  const letters = ['t', 'e', 'h'].map((s) => { const b = k.block(1.45, 1.6, 1.3, C.cream, s, 1.6); stands[1]!.add(b.g); return b; });
  // versions: two pages, one new line
  const pages = [-1.25, 1.25].map((x) => { const p = k.box(2.2, 3.5, 0.4, C.paper, 0.15); p.position.set(x, 3.6, 0); stands[2]!.add(p); return p; });
  const lines = pages.flatMap((p, s) => [0, 1, 2, 3].filter((j) => s || j !== 2).map((j) => { const l = k.box(1.5, 0.3, 0.15, j === 2 ? C.sage : C.stone, 0.06); l.position.set(0, 1.1 - j * 0.72, 0.28); p.add(l); return { l, j, s }; }));
  const once = k.block(9.6, 1.6, 1, C.sage, 'solve once, keep it', 1.3);
  g.add(once.g);
  return {
    from: 174, to: 196, g,
    focus: (t) => track(t, [[184.2, [0, 8.6, 1]], [186, null]]),
    update(t) {
      stands.forEach((s, i) => { const a = 174.6 + i * 1.5; s.visible = t > a; s.position.set((i - 1) * 6.3, 0, lerp(16, i === 1 ? 1 : 0, smooth(seg(t, a, a + 0.9)))); s.rotation.y = (1 - i) * 0.12; });
      const loop = (t - 175.4) % 3.4;
      way.draw(t > 175.4 ? smooth(clamp(loop / 1.8)) : 0);
      pin.position.set(1.3, 5.2 + Math.abs(Math.sin(t * 2.6)) * 0.4, 0.5);
      const sw = smooth(seg(t, 178.4, 179.4)), xs = [-1.65, lerp(0, 1.65, sw), lerp(1.65, 0, sw)];
      letters.forEach((l, i) => { l.g.position.set(xs[i]!, 2.6 + (i ? Math.sin(Math.PI * sw) * (i === 1 ? 1.6 : 0.2) : 0) + Math.sin(t * 2 + i) * 0.04, i === 2 ? Math.sin(Math.PI * sw) * 0.9 : 0); l.mat.color.copy(col(C.blush)).lerp(col(C.sage), sw); });
      lines.forEach(({ l, j, s }) => { const p = s && j === 2 ? outBack(seg(t, 180.6, 181.2)) : 1; l.visible = p > 0.01; l.scale.setScalar(Math.max(0.001, p * (s && j === 2 ? 1 + 0.06 * Math.sin(t * 4) : 1))); });
      once.g.visible = t > 184.2;
      once.g.position.set(0, lerp(15, 8.2, bounce(seg(t, 184.2, 185))) + Math.sin(t * 2) * 0.06, 0);
    },
  };
}

/* ---------- the monitor ---------- */
const program: Program[] = [
  {
    from: 0, to: 24, file: 'two_roads.py',
    code: ['# two roads, one shared ending', 'hill = 10 + 15 + 25', 'lake = 12 + 8 + 25', 'print(hill, lake, "minutes")', '', '# the ending never changes:', '# work it out once, keep it', 'ending = 25', 'print(min(10 + 15, 12 + 8) + ending)'],
    typing: [{ from: 4.9, to: 7.4, a: 1, b: 4 }, { from: 15, to: 17.2, a: 6, b: 9 }],
    steps: [
      { at: 7.6, line: 2, watch: [['hill', '50']] },
      { at: 11, line: 3, watch: [['hill', '50'], ['lake', '45']] },
      { at: 14, line: 4, out: '50 45 minutes', watch: [['hill', '50'], ['lake', '45']] },
      { at: 17.4, line: 8, watch: [['ending', '25']] },
      { at: 19.4, line: 9, out: '45', watch: [['ending', '25'], ['best', '45']] },
    ],
  },
  {
    from: 24, to: 66, file: 'stairs.py',
    code: ['# reach step 4, hops of 1 or 2', 'routes = [', '    [1, 1, 1, 1], [2, 1, 1],', '    [1, 2, 1], [1, 1, 2], [2, 2]]', 'for r in routes:', '    print(r)', 'print(len(routes), "ways")', '', '# last hop: from step 3 or 2', 'to_3 = 3', 'to_2 = 2', 'print(to_3 + to_2, "ways")'],
    typing: [{ from: 24.4, to: 27.6, a: 1, b: 7 }, { from: 50.2, to: 52.4, a: 9, b: 12 }],
    steps: [
      { at: 27.8, line: 2, watch: [['goal', 'step 4']] },
      ...ROUTES.map((r, i): Step => ({ at: ROUTE_AT[i]!, line: 6, out: `[${r.join(', ')}]`, watch: [['goal', 'step 4'], ['found', String(i + 1)]] })),
      { at: 47.2, line: 7, out: '5 ways', watch: [['goal', 'step 4'], ['found', '5']] },
      { at: 53, line: 10, watch: [['to_3', '3']] },
      { at: 55.4, line: 11, watch: [['to_3', '3'], ['to_2', '2']] },
      { at: 58, line: 12, out: '5 ways', watch: [['to_3', '3'], ['to_2', '2'], ['to step 4', '5']] },
    ],
  },
  {
    from: 66, to: 106, file: 'repeat.py',
    code: ['calls = 0', '', 'def ways(n):', '    global calls', '    calls += 1', '    if n <= 1:', '        return 1', '    return ways(n - 1) + ways(n - 2)', '', 'print(ways(5))', 'print(calls, "calls")', 'calls = 0', 'print(ways(30), "ways")', 'print(calls, "calls")'],
    typing: [{ from: 66.2, to: 70.2, a: 1, b: 11 }, { from: 94.2, to: 95.8, a: 12, b: 14 }],
    steps: [
      ...CALLS.map((c, i): Step => ({ at: CALL_AT[i]!, line: c.n > 1 ? 8 : 7, watch: [['n', String(c.n)], ['calls', String(i + 1)]] })),
      { at: 85.2, line: 10, out: '8', watch: [['ways(5)', '8'], ['calls', '15']] },
      { at: 86.6, line: 11, out: '15 calls', watch: [['ways(5)', '8'], ['calls', '15']] },
      { at: 96.2, line: 13, out: '1346269 ways', watch: [['ways(30)', '1346269']] },
      { at: 98.2, line: 14, out: '2692537 calls', watch: [['ways(30)', '1346269'], ['calls', '2692537']] },
    ],
  },
  {
    from: 106, to: 146, file: 'remember.py',
    code: ['memo = {}', '', 'def ways(n):', '    if n in memo:', '        return memo[n]', '    if n <= 1:', '        return 1', '    a, b = ways(n - 1), ways(n - 2)', '    memo[n] = a + b', '    return memo[n]', '', 'print(ways(5))', 'memo.clear()', 'print(ways(30))'],
    typing: [{ from: 106.2, to: 109.8, a: 1, b: 14 }],
    steps: [
      ...Array.from({ length: 13 }, (_, i): Step => {
        const kept = KEEP.filter((s) => s.ev <= i).length, s = KEEP.find((x) => x.ev === i), a = ASK.find((x) => x.ev === i);
        return { at: EV(i), line: s ? 9 : a!.kind === 'work' ? 8 : a!.kind === 'base' ? 7 : 5, watch: [['n', String(s ? s.n : a!.n)], ['saved', String(kept)], ...(s ? [[`memo[${s.n}]`, String(s.v)] as [string, string]] : a!.kind === 'memo' ? [['found', String(KEEP.find((x) => x.n === a!.n)!.v)] as [string, string]] : [])] };
      }),
      { at: 126.6, line: 12, out: '8', watch: [['ways(5)', '8'], ['calls', '9']] },
      { at: 130, line: 13, watch: [['saved', '0']] },
      { at: 132, line: 14, out: '1346269', watch: [['ways(30)', '1346269'], ['calls', '59']] },
    ],
  },
  {
    from: 146, to: 174, file: 'table.py',
    code: ['def ways(n):', '    w = [1] * (n + 1)', '    for i in range(2, n + 1):', '        w[i] = w[i - 1] + w[i - 2]', '    return w[n]', '', 'print(ways(5))'],
    typing: [{ from: 146.4, to: 149.4, a: 1, b: 7 }],
    steps: [
      { at: 150, line: 2, watch: [['n', '5'], ['boxes', '6']] },
      ...FILL.map((a, j): Step => ({ at: a, line: 4, watch: [['i', String(j + 2)], [`w[${j + 2}]`, String(W[j + 2])]] })),
      { at: 163, line: 5, watch: [['w[5]', '8']] },
      { at: 164.2, line: 7, out: '8', watch: [['ways(5)', '8']] },
    ],
  },
  {
    from: 174, to: 196, file: 'cache.py',
    code: ['from functools import cache', '', '@cache', 'def ways(n):', '    if n <= 1:', '        return 1', '    return ways(n - 1) + ways(n - 2)', '', 'print(ways(80))'],
    typing: [{ from: 175, to: 179, a: 1, b: 9 }],
    steps: [
      { at: 184.2, line: 3, watch: [['remembers', 'yes']] },
      { at: 187, line: 9, out: '37889062373143906', watch: [['remembers', 'yes'], ['last step', '80']] },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 23.6, 'Two roads, one ending'],
    [24.4, 49.8, 'How many ways up?'],
    [50.2, 65.6, 'Look at the last hop'],
    [66.4, 105.6, 'The same question again'],
    [106.4, 145.6, 'Write the answer down'],
    [146.4, 173.6, 'Or build from the bottom'],
    [174.4, 195.4, 'You use it every day'],
  ],
  captions: [
    [4.8, 7.4, 'Home to beach. Which way is faster?'],
    [7.6, 10.8, 'Over the [p:hill]: 10 + 15 + 25 minutes.'],
    [11, 14.8, 'Past the [t:lake]: 12 + 8 + 25 minutes.'],
    [15, 19.2, 'Both end with [o:the same 25 minutes].'],
    [19.4, 23.6, 'So work it out once, and [s:keep the answer].'],
    [24.4, 28.8, 'A puzzle: each hop takes you [t:1 or 2] steps up.'],
    [29, 33.4, 'How many ways lead to [r:step 4]?'],
    [33.6, 40.2, 'Small hops, big hops, any mix will do.'],
    [40.4, 46.8, 'Let us try every one of them...'],
    [47, 50, '[s:5 ways]. But what about 30 steps?'],
    [50.2, 54.8, 'The last hop starts on [t:step 3]...'],
    [55, 57.8, '...or on [p:step 2]. Nowhere else.'],
    [58, 61.6, 'So 3 ways plus 2 ways makes [o:5 ways].'],
    [61.8, 65.6, 'A big answer, built from [t:smaller answers].'],
    [66.4, 70.4, 'In code, ways(n) asks two smaller questions.'],
    [70.6, 76.4, 'ways(5) asks 4 and 3. Then 4 asks 3 and 2...'],
    [76.6, 81, 'The [s:green] ones are easy: just 1 way.'],
    [81.2, 86.4, 'The answer 8 is right, but look at the tree.'],
    [86.6, 90.6, 'It works out [p:ways(3)] twice...'],
    [90.8, 94.2, '...and [r:ways(2)] three times.'],
    [94.4, 98, 'With 30 steps, the repeats pile up.'],
    [98.2, 102, 'Over [r:2 million] calls for one small puzzle!'],
    [102.2, 105.6, 'Nobody should answer the same thing twice.'],
    [106.4, 109.8, 'So keep a notebook. We call it the [p:memo].'],
    [110, 115, 'Go down as before: 5, 4, 3, 2...'],
    [115.2, 119.8, 'Each finished answer goes [t:into the memo].'],
    [120, 123.4, 'ways(2) again? [s:Already there.] Just read it.'],
    [123.6, 127.8, 'ways(3)? Also there. A whole branch saved.'],
    [128, 131.8, 'This trick is called [p:memoization].'],
    [132, 136.8, '30 steps: only [s:59 calls] instead of millions.'],
    [137, 141, 'Each step is worked out once: [s:O(n)].'],
    [141.2, 145.6, 'From the big question down: [p:top-down].'],
    [146.4, 149.8, 'You can also start with the smallest step.'],
    [150, 153.2, 'Steps 0 and 1 have [t:1 way] each.'],
    [153.4, 158, 'Every next box adds [r:the two before it].'],
    [158.2, 162.8, '2 + 1 is 3, then 3 + 2 is 5, then...'],
    [163, 167.4, '[s:8 ways], with one short loop.'],
    [167.6, 173.6, 'Small to big, filling a table: [t:bottom-up].'],
    [174.4, 177.6, '[t:Maps] reuse the best way through each part.'],
    [177.8, 180.4, '[o:Spell-check] finds the word you meant.'],
    [180.6, 183.8, '[p:Compare tools] show what changed.'],
    [184, 189, 'In Python, one word remembers: [s:cache].'],
    [189.2, 195.4, 'Next: more puzzles that need [o:one row] of answers.'],
  ],
  shots: [
    [0, 0, -1.6, 1.8, 0, 16, 24, 39, 1.12],
    [5, 0, -0.2, 2, 0, 6, 28, 37, 1.12],
    [14, 0, 0.4, 2, 0, -10, 28, 37, 1.12],
    [23, 0, 0.8, 2, 0, -18, 25, 37, 1.12],
    [25, 1, 0, 4.7, 0, 16, 14, 37, 1.17],
    [38, 1, 0, 4.7, 0, -6, 14, 37, 1.17],
    [50, 1, 0.2, 4.7, 0, -12, 13, 37, 1.17],
    [58, 1, 0.8, 4.6, 0, 8, 14, 36, 1.17],
    [65, 1, 0.8, 4.6, 0, 16, 12, 37, 1.17],
    [68, 2, 0, 5, 0, 10, 10, 38, 1.17],
    [80, 2, 0, 5, 0, -6, 12, 38, 1.17],
    [92, 2, 0, 5, 0, 5, 11, 38, 1.17],
    [97, 2, 0, 5, 0, 14, 14, 39, 1.17],
    [105, 2, 0, 5, 0, -8, 12, 38, 1.17],
    [108, 3, 0, 4.7, 0.6, 8, 12, 38, 1.17],
    [120, 3, 0, 4.7, 0.6, -6, 13, 37, 1.17],
    [131, 3, 0, 4.7, 0.6, 8, 12, 38, 1.17],
    [145, 3, 0, 4.7, 0.6, -10, 12, 37, 1.17],
    [148, 4, 0, 4.6, 0, 14, 14, 38, 1.17],
    [160, 4, 0, 4.7, 0, -6, 13, 38, 1.17],
    [173, 4, 0, 4.7, 0, 10, 12, 38, 1.17],
    [176, 5, 0, 4.2, 0, 12, 13, 38, 1.12],
    [186, 5, 0, 4.4, 0, -6, 12, 38, 1.12],
    [196, 5, 0, 4.4, 0, 10, 14, 38, 1.12],
  ],
  build: (ctx) => playBeats(ctx, [roads, stairs, calls, memo, fill, uses]),
};
