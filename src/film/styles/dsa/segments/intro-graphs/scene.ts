import * as THREE from 'three';
import { playBeats, track, type Beat } from '../../beats';
import { C, clamp, hold, lerp, outBack, seg, smooth, stepAt } from '../../ease';
import { arc, col, link, pop, type Kit, type V3 } from '../../kit';
import { edge, flip, node } from '../../pieces';
import type { Program, SegmentScene, Step, Watch } from '../../segment';
import { mix, pawn, rods, v3 } from './lib';

const K = new THREE.Color();

/* ---------- 1 · friends ---------- */
const WHO: Record<string, [number, number]> = { you: [-6.2, 4.2], A: [-0.2, 5.4], B: [0.2, 0.8], C: [-6.8, -2.4], D: [6, 3], E: [1.4, -4.6] };
const PALS: [string, string][] = [['you', 'A'], ['you', 'B'], ['you', 'C'], ['A', 'D'], ['B', 'D'], ['C', 'E']];
function friends(k: Kit): Beat {
  const g = new THREE.Group();
  const COL: Record<string, string> = { you: C.rust, A: C.teal, B: C.ochre, C: C.plum, D: C.sage, E: C.blush };
  const names = Object.keys(WHO), at = (n: string) => WHO[n]!;
  const people = names.map((n) => { const p = pawn(k, n, COL[n]!, 'BDE'.includes(n) ? C.ink : C.cream); g.add(p.g); return { n, ...p }; });
  const cords = PALS.map(([a, b]) => { const e = edge(k, C.cream, 0.17); g.add(e); return { a, b, e }; });
  const guess = edge(k, C.sage, 0.24);
  const hint = k.tag('D? 2 shared friends', 1.5, C.sage), hint2 = k.tag('E? 1 shared friend', 1.5, C.rust);
  hint.position.set(at('D')[0] - 2, 6.9, -1);
  hint2.position.set(at('E')[0] + 1, 5.6, at('E')[1]);
  g.add(guess, hint, hint2);
  const base = (n: string) => v3(at(n)[0], 0.75, at(n)[1]);
  const head = (n: string): V3 => [at(n)[0], 3.4, at(n)[1] + 0.4];
  return {
    from: 0, to: 32, g,
    focus: (t) => track(t, [[7.8, head('you')], [10.4, head('D')], [12.4, null], [16.8, head('you')], [18.8, head('D')], [20.4, null], [22.6, head('D')], [25, head('E')], [27, null]]),
    update(t) {
      const glow = (n: string) => {
        if (n === 'you') return hold(t, 7.8, 10.2) + hold(t, 16.8, 18.6);
        if ('ABC'.includes(n)) return hold(t, 8.2, 10.2) + hold(t, 17, 18.7) + (n !== 'C' ? hold(t, 10.8, 12.4) + hold(t, 19.2, 24.8) : hold(t, 25, 31.4));
        if (n === 'D') return hold(t, 10.4, 12.4) + hold(t, 18.8, 24.8);
        return hold(t, 25, 31.4);
      };
      people.forEach((p, i) => {
        const a = 0.4 + i * 0.3, on = clamp(glow(p.n));
        pop(p.g, t, a);
        p.g.position.set(at(p.n)[0], on * Math.abs(Math.sin(t * 4 + i)) * 0.5, at(p.n)[1]);
        p.g.rotation.y = Math.sin(t * 0.9 + i * 1.7) * 0.22;
        p.g.scale.y *= 1 + Math.sin(t * 2.2 + i) * 0.015;
        p.head.position.y = 2.75 + 0.05 * Math.sin(t * 2.2 + i);
      });
      cords.forEach((c, i) => {
        link(c.e, base(c.a), base(c.b), smooth(seg(t, 2.1 + i * 0.3, 2.9 + i * 0.3)));
        const mine = c.a === 'you' ? hold(t, 8, 10.2) + hold(t, 16.9, 18.6) : 0;
        const viaD = c.b === 'D' || (c.a === 'you' && c.b !== 'C') ? hold(t, 19.4, 24.8) : 0, d = c.b === 'D' ? hold(t, 10.6, 12.4) : 0;
        const viaE = c.b === 'E' || c.b === 'C' ? hold(t, 25.2, 31.4) : 0;
        c.e.material.color.copy(col(C.cream)).lerp(col(viaE > 0 ? C.rust : C.sage), clamp(mine + viaD + viaE + d));
        c.e.scale.x = c.e.scale.z = 1 + 0.7 * clamp(mine + viaD + viaE + d);
      });
      link(guess, base('you'), base('D'), smooth(seg(t, 28, 29.4)));
      pop(hint, t, 21, 24.8);
      pop(hint2, t, 25.4, 31.4);
    },
  };
}

/* ---------- 2 · nodes, edges, degree ---------- */
const EDGES: [string, string][] = [['A', 'B'], ['A', 'C'], ['B', 'C'], ['C', 'D'], ['D', 'E']];
const LOOP = EDGES.map((_, i) => 41.6 + i * 2.2);
const degreeAt = (n: string, i: number) => EDGES.slice(0, i + 1).filter((e) => e.includes(n)).length;
function words(k: Kit): Beat {
  const g = new THREE.Group();
  const POS: Record<string, V3> = { A: [-5.6, 6.9, -0.6], B: [-5.2, 2.7, 1.6], C: [-0.8, 5, 0.4], D: [3.8, 3.8, 1.2], E: [7, 6.6, -0.4] };
  const COL: Record<string, string> = { A: C.teal, B: C.plum, C: C.rust, D: C.ochre, E: C.sage };
  const names = Object.keys(POS), P = Object.fromEntries(names.map((n) => [n, v3(0, 0, 0)]));
  const balls = names.map((n) => {
    const b = node(k, n, COL[n]!, 1.2, 'DE'.includes(n) ? C.ink : C.cream), plate = k.block(1.7, 1.4, 0.5, C.cream), num = flip(k, ['0', '1', '2', '3'], 1.4);
    num.g.position.z = 0.32;
    plate.g.add(num.g);
    const post = k.box(0.3, 1, 0.3, C.deep, 0.1);
    g.add(b.g, plate.g, post);
    return { n, ...b, plate, num, post };
  });
  const sticks = EDGES.map(([a, b]) => { const e = edge(k, C.cream, 0.2); g.add(e); return { a, b, e }; });
  const tn = k.tag('a node', 1.6, C.rust), te = k.tag('an edge', 1.6, C.plum), nb = k.tag('neighbours of C', 1.5, C.teal), hub = k.tag('the hub', 1.6, C.rust);
  tn.position.set(-0.8, 7.5, 0.4); te.position.set(2, 6.6, 1); nb.position.set(1.2, 8.4, 0); hub.position.set(-0.8, 7.9, 0.4);
  g.add(tn, te, nb, hub);
  const w = (n: string): V3 => POS[n]!, mid = (i: number): V3 => { const a = w(EDGES[i]![0]), b = w(EDGES[i]![1]); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; };
  return {
    from: 32, to: 66, g,
    focus: (t) => {
      const i = stepAt(t, LOOP);
      if (i >= 0 && t < 52.4) return mid(i);
      return track(t, [[34, mid(0)], [36, null], [58, w('C')], [60, null], [61, w('C')], [63, null]]);
    },
    update(t) {
      const i = stepAt(t, LOOP);
      balls.forEach((b, j) => {
        const p = POS[b.n]!, wob = Math.sin(t * 1.3 + j * 1.9);
        P[b.n]!.set(p[0] + 0.12 * wob, p[1] + 0.16 * Math.cos(t * 1.1 + j * 1.3), p[2]);
        b.g.position.copy(P[b.n]!);
        const cur = i >= 0 && t < 52.6 && EDGES[i]!.includes(b.n) ? Math.sin(Math.PI * seg(t, LOOP[i]! + 0.6, LOOP[i]! + 1.3)) : 0;
        const big = b.n === 'C' ? hold(t, 58, 65.4) : 'ABD'.includes(b.n) ? hold(t, 58.6, 61, 0.4) : 0;
        pop(b.g, t, 31.6 + j * 0.25);
        b.g.scale.multiplyScalar(1 + cur * 0.18 + big * (b.n === 'C' ? 0.22 : 0.1));
        b.mat.color.copy(col(COL[b.n]!));
        b.num.show(String(i < 0 ? 0 : degreeAt(b.n, t < LOOP[i]! + 0.8 ? i - 1 : i)));
        const s = outBack(seg(t, 41 + j * 0.08, 41.5 + j * 0.08));
        b.plate.g.visible = b.post.visible = s > 0.01;
        b.plate.g.scale.setScalar(Math.max(0.001, s * (1 + cur * 0.25)));
        const left = 'AB'.includes(b.n);
        b.plate.g.position.set(P[b.n]!.x - (left ? 2.2 : 0), P[b.n]!.y - (left ? 0 : 1.95 + big * 0.2), P[b.n]!.z + 0.5);
        b.plate.mat.color.copy(col(C.cream)).lerp(col(C.ochre), Math.max(cur, b.n === 'C' ? big : 0));
        b.post.scale.setScalar(Math.max(0.001, s));
        b.post.position.set(P[b.n]!.x - (left ? 1.3 : 0), P[b.n]!.y - (left ? 0 : 1.3), P[b.n]!.z);
        b.post.rotation.z = left ? Math.PI / 2 : 0;
      });
      sticks.forEach((s, n) => {
        const first = smooth(seg(t, 33.4 + n * 0.3, 34.2 + n * 0.3)), on = i === n && t < 52.6 ? hold(t, LOOP[n]!, LOOP[n]! + 2.1, 0.3) : 0;
        const of = s.a === 'C' || s.b === 'C' ? hold(t, 58.4, 61, 0.4) : 0;
        link(s.e, P[s.a]!, P[s.b]!, first);
        s.e.scale.x = s.e.scale.z = 1 + 0.8 * Math.max(on, of);
        s.e.material.color.copy(col(C.cream)).lerp(col(of ? C.teal : C.plum), Math.max(on, of, hold(t, 38, 40.6) * (n === 3 ? 1 : 0)));
      });
      pop(tn, t, 35.6, 38.2);
      pop(te, t, 38.2, 41);
      pop(nb, t, 58.8, 61);
      pop(hub, t, 61.4, 65.4);
    },
  };
}

/* ---------- 3 · web pages: arrows and a cycle ---------- */
const CLICKS = [{ at: 84.6, from: 'home', to: 'news' }, { at: 87.4, from: 'news', to: 'blog' }, { at: 90.2, from: 'blog', to: 'home' }];
function web(k: Kit): Beat {
  const g = new THREE.Group();
  const POS: Record<string, V3> = { home: [-5.6, 2.2, 1.4], news: [-1.4, 7.1, -2.2], blog: [5.4, 5.6, -1], shop: [4.2, 1.7, 3.2] };
  const COL: Record<string, string> = { home: C.teal, news: C.rust, blog: C.plum, shop: C.ochre };
  const pages = Object.entries(POS).map(([n, p]) => {
    const b = k.block(4.4, 3, 0.7, C.cream, n, 1.9), bar = k.box(4.45, 0.72, 0.8, COL[n]!, 0.18);
    bar.position.y = 1.2;
    const dots = [0, 1, 2].map((i) => { const d = k.mesh(k.geo('dot', () => new THREE.SphereGeometry(0.13, 10, 8)), [C.rust, C.ochre, C.sage][i]!, false); d.position.set(-1.8 + i * 0.4, 1.2, 0.42); return d; });
    b.g.children[1]!.position.y = -0.3;
    b.g.add(bar, ...dots);
    b.g.position.set(...p);
    g.add(b.g);
    return { n, ...b };
  });
  // each arrow leaves and lands on a free side of its page
  const LINKS = ([
    ['home', 'news', [-5.4, 3.9, 1.4], [-3.9, 6.8, -1.8], 1.6, 68.8], ['home', 'shop', [-3.2, 1.8, 1.8], [1.8, 1.7, 3.2], 1.5, 69.2],
    ['news', 'blog', [1, 7.6, -2], [4.4, 7.4, -1], 1.3, 70.4], ['blog', 'home', [3, 5.2, -0.8], [-3.4, 3.2, 1.4], 0.9, 71.6],
  ] as [string, string, V3, V3, number, number][]).map(([a, b, p, q, h, at]) => {
    const tb = k.tube(arc(p, q, h), COL[a]!, 0.16);
    g.add(tb.mesh, tb.tip);
    return { a, b, at, tb };
  });
  const surfer = k.ball(0.52, '#ffd77a', 0.35);
  const yes = k.tag('home → shop', 1.5, C.sage), no = k.tag('shop → home? no', 1.5, C.rust), cyc = k.tag('a cycle', 1.7, C.plum), dead = k.tag('no links out', 1.4, C.rust);
  yes.position.set(-0.6, 4.4, 3); no.position.set(-0.6, 4.4, 3); cyc.position.set(0.8, 4.3, 3); dead.position.set(4.4, 4.1, 3.4);
  g.add(surfer, yes, no, cyc, dead);
  const at = (n: string): V3 => [POS[n]![0] - 1, POS[n]![1] + 1.2, POS[n]![2] + 0.5];
  return {
    from: 66, to: 100, g,
    focus: (t) => track(t, [[68.8, at('home')], [70.2, at('news')], [71.4, at('blog')], [72.6, at('shop')], [74, null], [75.4, at('home')], [78, at('shop')], [80, null], [83.2, at('home')], [84.4, null], [85.8, at('news')], [87, null], [88.6, at('blog')], [90, null], [91.4, at('home')], [93, null]]),
    update(t) {
      const cycle = hold(t, 92.4, 99.4);
      pages.forEach((p, i) => {
        const a = 65.6 + i * 0.35, q = POS[p.n]!;
        pop(p.g, t, a);
        const hit = CLICKS.reduce((m, c) => m + (c.to === p.n ? Math.sin(Math.PI * seg(t, c.at + 1, c.at + 1.6)) : 0), 0), shake = p.n === 'shop' ? Math.sin(t * 28) * 0.1 * hold(t, 78.2, 79.2, 0.2) : 0;
        p.g.position.set(q[0] + shake, q[1] + Math.sin(t * 1.2 + i * 1.6) * 0.1, q[2]);
        p.g.rotation.y = Math.sin(t * 0.7 + i) * 0.07;
        p.g.scale.multiplyScalar(1 + hit * 0.1);
        p.mat.color.copy(col(C.cream)).lerp(col(C.ochre), clamp(hit) * 0.6);
      });
      LINKS.forEach((l) => {
        l.tb.draw(smooth(seg(t, l.at, l.at + 0.9)));
        const on = l.b === 'shop' ? hold(t, 75.4, 78, 0.3) : cycle * (0.5 + 0.5 * Math.sin(t * 4));
        l.tb.mesh.material.color.copy(col(COL[l.a]!)).lerp(col(C.sage), on);
      });
      pop(dead, t, 72.8, 75.2);
      pop(yes, t, 75.6, 78);
      pop(no, t, 78.2, 81.2);
      pop(cyc, t, 92.4, 99.4);
      // the visitor follows links; after the third click it keeps circling
      const lap = t > 92.6 ? ((t - 92.6) / 1.15) % 3 : -1;
      const c = lap >= 0 ? Math.floor(lap) : Math.max(0, stepAt(t, CLICKS.map((x) => x.at)));
      const l = LINKS.find((x) => x.a === CLICKS[c]!.from && x.b === CLICKS[c]!.to)!;
      const p = lap >= 0 ? lap % 1 : smooth(seg(t, CLICKS[c]!.at, CLICKS[c]!.at + 1.1));
      const s = outBack(seg(t, 83.2, 83.8));
      l.tb.curve.getPointAt(clamp(p), surfer.position);
      surfer.position.z += 0.4;
      surfer.position.y += 0.35;
      surfer.visible = s > 0.01;
      surfer.scale.setScalar(Math.max(s, 0.001) * (1 + 0.06 * Math.sin(t * 6)));
    },
  };
}

/* ---------- 4 · flights: edges with a weight ---------- */
function flights(k: Kit): Beat {
  const g = new THREE.Group();
  const sea = k.box(19.4, 0.7, 11.5, C.teal, 0.3);
  const waves = k.mob(k.rounded(1.5, 0.16, 0.2, 0.07), 26, false);
  g.add(sea, waves.m);
  const POS: Record<string, V3> = { Sun: [-7, 0.8, 1.6], Palm: [0.2, 0.8, 2.4], Ice: [7, 0.8, -1.2] };
  const isle = (n: string, c: string) => {
    const o = new THREE.Group(), land = k.lathe('isle', [[2.3, -0.3], [2.35, 0], [2, 0.5], [1.2, 0.85], [0, 0.9]], c);
    const name = k.tag(n, 1.4, n === 'Sun' ? C.ochre : n === 'Ice' ? C.plum : C.sage);
    name.position.set(0, -0.1, 2.5);
    o.add(land, name);
    o.position.set(...POS[n]!);
    g.add(o);
    return o;
  };
  const sun = isle('Sun', '#f0cf8e'), palm = isle('Palm', C.sage), ice = isle('Ice', '#f4efe4');
  const ball = k.ball(0.95, '#ffc84a', 0.35);
  ball.position.set(-0.4, 2, -0.6);
  sun.add(ball);
  const rays = Array.from({ length: 8 }, (_, i) => { const r = k.box(0.22, 0.6, 0.22, C.rust, 0.08), o = new THREE.Group(); r.position.y = 1.45; o.add(r); o.rotation.z = (i / 8) * Math.PI * 2; o.position.copy(ball.position); sun.add(o); return o; });
  const trunk = k.box(0.36, 2.2, 0.36, C.deep, 0.14);
  trunk.position.set(-0.5, 1.7, -0.5); trunk.rotation.z = 0.12;
  palm.add(trunk);
  const leaves = Array.from({ length: 6 }, (_, i) => { const l = k.ball(0.8, '#6f9a55'), a = (i / 6) * Math.PI * 2; l.scale.set(1.15, 0.22, 0.42); l.position.set(-0.64 + Math.cos(a) * 0.75, 2.85, -0.5 + Math.sin(a) * 0.6); l.rotation.set(0, -a, -0.35); palm.add(l); return l; });
  [[-0.7, 1.9, 1], [0.6, 1.4, 0.75]].forEach(([x, h, r]) => { const c = k.mesh(k.geo('berg', () => new THREE.ConeGeometry(1.1, 2.6, 7)), '#e9f0ee'); c.position.set(x!, h!, -0.5); c.scale.setScalar(r!); ice.add(c); });
  const LEGS = ([['Sun', 'Ice', 9, 102.6, 6.2, C.rust], ['Sun', 'Palm', 3, 104.4, 2.9, C.sage], ['Palm', 'Ice', 4, 106.2, 3.6, C.sage]] as const).map(([a, b, w, at, h, c]) => {
    const p = POS[a]!, q = POS[b]!, tb = k.tube(arc([p[0] + 0.6, 1.8, p[2]], [q[0] - 0.9, 2, q[2]], h), c, 0.15);
    const tag = flip3(k, w === 9 ? ['9 h', '6 h'] : [`${w} h`], c);
    const m = tb.curve.getPointAt(0.5);
    tag.g.position.set(m.x, m.y + 0.3, m.z + 0.2);
    g.add(tb.mesh, tb.tip, tag.g);
    return { a, b, w, at, tb, tag };
  });
  const plane = new THREE.Group();
  const hull = k.ball(0.6, C.cream), wing = k.box(0.55, 0.14, 2.3, C.rust, 0.06), tail = k.box(0.4, 0.7, 0.14, C.rust, 0.06), fin = k.box(0.3, 0.12, 1, C.rust, 0.05);
  hull.scale.set(1.9, 0.75, 0.75); tail.position.set(-0.95, 0.42, 0); fin.position.set(-0.95, 0.12, 0);
  plane.add(hull, wing, tail, fin);
  const clock = k.block(4.6, 1.9, 1, C.plum), hrs = flip(k, ['0 hours', '9 hours', '3 hours', '7 hours', '6 hours'], 1.6, C.cream);
  hrs.g.position.z = 0.56;
  clock.g.add(hrs.g);
  g.add(plane, clock.g);
  const TRIPS = [{ leg: 0, a: 114.6, b: 117.8 }, { leg: 1, a: 121.4, b: 123 }, { leg: 2, a: 123.8, b: 126 }, { leg: 0, a: 134.6, b: 137 }];
  const F = new THREE.Vector3(1, 0, 0), T = new THREE.Vector3();
  const spot = (n: string): V3 => [POS[n]![0], 2.4, POS[n]![2]];
  const top = (i: number): V3 => { const p = LEGS[i]!.tb.curve.getPointAt(0.3); return [p.x, p.y, p.z]; };
  return {
    from: 100, to: 140, g,
    focus: (t) => track(t, [[102.6, top(0)], [104.4, top(1)], [106.2, top(2)], [108.4, null], [113.4, spot('Sun')], [115, top(0)], [118, spot('Ice')], [119.8, null], [120.4, spot('Sun')], [122, top(1)], [124.4, top(2)], [127, spot('Ice')], [129, null], [131.4, top(0)], [133.8, spot('Sun')], [135.4, null]]),
    update(t) {
      sea.position.y = lerp(-1, 0.3, smooth(seg(t, 98.8, 100)));
      for (let i = 0; i < 26; i++) waves.put(i, ((i * 5.3) % 18) - 8.6 + Math.sin(t * 0.8 + i) * 0.4, sea.position.y + 0.4 + Math.sin(t * 1.8 + i * 1.3) * 0.06, ((i * 3.7) % 10.4) - 5.2, 1, undefined, K.copy(col(C.teal)).lerp(col(C.cream), 0.45));
      waves.flush();
      [sun, palm, ice].forEach((o, i) => pop(o, t, 100.2 + i * 0.3));
      rays.forEach((r, i) => { r.rotation.z = (i / 8) * Math.PI * 2 + t * 0.3; });
      leaves.forEach((l, i) => { l.rotation.z = -0.35 + 0.08 * Math.sin(t * 1.8 + i); });
      const best = hold(t, 127.4, 131), direct = hold(t, 135.6, 139.4);
      LEGS.forEach((l, i) => {
        l.tb.draw(smooth(seg(t, l.at, l.at + 1.2)));
        const on = i ? best : direct;
        l.tag.show(i === 0 && t > 131.6 ? '6 h' : `${l.w} h`);
        pop(l.tag.g, t, l.at + 0.9);
        l.tag.g.scale.multiplyScalar(1 + 0.25 * on + (i ? 0 : 0.35 * Math.sin(Math.PI * seg(t, 131.4, 132.2))));
        l.tb.mesh.material.color.copy(col(i ? C.ochre : C.rust)).lerp(col(C.sage), on).lerp(col(C.stone), (i ? direct : best) * 0.6);
      });
      const n = Math.max(0, stepAt(t, TRIPS.map((x) => x.a))), tr = TRIPS[n]!, curve = LEGS[tr.leg]!.tb.curve;
      const p = clamp(smooth(seg(t, tr.a, tr.b)), 0.001, 0.999);
      curve.getPointAt(p, plane.position);
      curve.getTangentAt(p, T);
      plane.quaternion.setFromUnitVectors(F, T);
      plane.position.y += 0.5;
      pop(plane, t, 113.4, 138.8);
      hrs.show(t < 115.4 ? '0 hours' : t < 120.4 ? '9 hours' : t < 122 ? '0 hours' : t < 124.4 ? '3 hours' : t < 133.8 ? '7 hours' : '6 hours');
      pop(clock.g, t, 113.4, 139.4);
      clock.g.position.set(-5.6, 7.6 + Math.sin(t * 1.6) * 0.08, -3.4);
    },
  };
}
/** Paper tags in one place, one visible at a time. */
function flip3(k: Kit, list: string[], line: string) {
  const g = new THREE.Group(), tags = list.map((s) => { const o = k.tag(s, 1.4, line); g.add(o); return { s, o }; });
  return { g, show: (w: string) => tags.forEach((e) => { e.o.visible = e.s === w; }) };
}

/* ---------- 5 · a big network that turns out to be a grid ---------- */
const R = 6, W = 10, HOPS = [0, 1, 2, 3, 4].map((i) => 143 + i * 1.8);
function network(k: Kit): Beat {
  const g = new THREE.Group(), n = R * W;
  const balls = k.mob(k.geo('dotnode', () => new THREE.SphereGeometry(0.46, 20, 14)), n);
  const ids = Array.from({ length: n }, (_, i) => [Math.floor(i / W), i % W] as const);
  const pairs = ids.flatMap(([r, c], i) => [...(c < W - 1 ? [[i, i + 1] as const] : []), ...(r < R - 1 ? [[i, i + W] as const] : [])]);
  const lines = rods(k, pairs.length, 0.1);
  g.add(balls.m, lines.m);
  const flat = ids.map(([r, c]) => v3((c - (W - 1) / 2) * 1.8, 1 + (R - 1 - r) * 1.55, 0));
  // the tangle: the same graph, swirled and shaken
  const wild = flat.map((p, i) => {
    const x = p.x / 8.1, y = (p.y - 4.9) / 3.9, a = 1.15 * (1.2 - Math.hypot(x, y)) + 0.5, j = (s: number) => Math.sin(i * 12.9 + s) * 0.62;
    return v3((x * Math.cos(a) - y * Math.sin(a) * 0.72) * 8.2 + j(1), 5 + (x * Math.sin(a) * 0.72 + y * Math.cos(a)) * 3.9 + j(2) * 0.8, Math.sin(i * 7.7) * 1.8);
  });
  wild[2 * W + 4]!.z = 3;
  const now = flat.map(() => v3(0, 0, 0));
  const S0 = 2 * W + 4, dist = (i: number) => Math.abs(ids[i]![0] - 2) + Math.abs(ids[i]![1] - 4);
  const PICK = 2 * W + 3, NEAR = [W + 3, 3 * W + 3, 2 * W + 2, 2 * W + 4];
  const tags = [[PICK, '2, 3'], [NEAR[0]!, '1, 3'], [NEAR[1]!, '3, 3'], [NEAR[2]!, '2, 2'], [NEAR[3]!, '2, 4']].map(([i, s]) => { const o = k.tag(s as string, 0.95, i === PICK ? C.rust : C.teal); g.add(o); return { i: i as number, o }; });
  const spread = k.tag('5 steps away', 1.6, C.rust), grd = k.tag('a grid is a graph', 1.6, C.teal);
  spread.position.set(0, 9.6, 1); grd.position.set(0, 10, 0.6);
  g.add(spread, grd);
  return {
    from: 140, to: 188, g,
    focus: (t) => track(t, [[143, [now[S0]!.x, now[S0]!.y, now[S0]!.z + 0.5]], [144.6, null], [165.4, [flat[PICK]!.x, flat[PICK]!.y, 0.5]], [168, null]]),
    update(t) {
      const m = smooth(seg(t, 158.4, 162)), pick = hold(t, 165.6, 172.6, 0.4), flood = seg(t, 178.4, 183) * 12;
      const wave = t < HOPS[0]! ? -1 : (t - HOPS[0]!) / 1.8;
      now.forEach((p, i) => {
        p.lerpVectors(wild[i]!, flat[i]!, m);
        p.x += Math.sin(t * 0.9 + i) * 0.14 * (1 - m); p.y += Math.cos(t * 0.8 + i * 1.7) * 0.14 * (1 - m);
        p.z += Math.sin(t * 1.8 - ids[i]![1] * 0.5 + ids[i]![0] * 0.4) * 0.16 * m;
        const show = outBack(seg(t, 139 + (i % 13) * 0.09, 139.6 + (i % 13) * 0.09)), d = dist(i);
        const reached = wave >= 0 && d <= wave * 1.02 + 0.02 ? 1 - smooth(seg(t, 155, 156.5)) : 0, crest = wave >= 0 && t < 153 ? clamp(1 - Math.abs(wave - d) * 1.6) : 0;
        const near = NEAR.includes(i) ? hold(t, 166.2, 172.6, 0.4) : i === PICK ? pick : 0;
        const fill = clamp(flood - Math.abs(ids[i]![0] - 2) - Math.abs(ids[i]![1] - 3) + 0.4);
        mix(K, i === S0 && t < 155 ? C.rust : C.cream, C.ochre, i === S0 ? 0 : reached * 0.9);
        K.lerp(col(C.rust), crest * 0.7).lerp(col(i === PICK ? C.rust : C.teal), near).lerp(col([C.teal, C.sage][(ids[i]![0] + ids[i]![1]) % 2]!), fill);
        balls.put(i, p.x, p.y, p.z, show * (1 + crest * 0.5 + near * 0.45 + 0.35 * fill), undefined, K);
      });
      balls.flush();
      pairs.forEach(([a, b], i) => {
        const near = (a === PICK && NEAR.includes(b)) || (b === PICK && NEAR.includes(a)) ? hold(t, 165.9, 172.6, 0.4) : 0;
        const run = wave >= 0 && t < 156 ? clamp(wave - Math.min(dist(a), dist(b))) * (1 - smooth(seg(t, 155, 156))) : 0;
        lines.put(i, now[a]!, now[b]!, smooth(seg(t, 139.8 + (i % 9) * 0.1, 140.8 + (i % 9) * 0.1)), mix(K, '#c98f68', near ? C.rust : C.ochre, Math.max(near, run)), 1 + near + run * 0.5);
      });
      lines.flush();
      tags.forEach((e, j) => { pop(e.o, t, 165.8 + j * 0.35, 172.6, 0.4); const p = flat[e.i]!; e.o.position.set(p.x, p.y + 0.1, 1.4); });
      pop(spread, t, 150.6, 155);
      pop(grd, t, 162, 165.2);
    },
  };
}

const deg = (a: string, b: string, i: number): Watch => [['a', a], ['b', b], [`degree ${a}, ${b}`, `${degreeAt(a, i)}, ${degreeAt(b, i)}`]];
const program: Program[] = [
  {
    from: 0, to: 32, file: 'friends.py',
    code: ['friends = {', '    "you": ["A", "B", "C"],', '    "A": ["you", "D"],', '    "B": ["you", "D"],', '    "C": ["you", "E"],', '    "D": ["A", "B"], "E": ["C"],', '}', '', 'def shared(who):', '    mine = friends["you"]', '    return [f for f in friends[who]', '            if f in mine]', '', 'print(shared("D"))'],
    typing: [{ from: 4.9, to: 7.6, a: 1, b: 7 }, { from: 12.6, to: 15.6, a: 9, b: 14 }],
    steps: [
      { at: 7.8, line: 2, watch: [['you know', 'A B C']] },
      { at: 10.4, line: 6, watch: [['you know', 'A B C'], ['D knows', 'A B']] },
      { at: 15.8, line: 14, watch: [['who', 'D']] },
      { at: 16.8, line: 10, watch: [['who', 'D'], ['mine', 'A B C']] },
      { at: 18.8, line: 11, watch: [['who', 'D'], ['mine', 'A B C'], ['D knows', 'A B']] },
      { at: 22.6, line: 14, out: "['A', 'B']", watch: [['who', 'D'], ['shared', 'A B']] },
      { at: 25, line: 0, in: 'shared("E")', out: "['C']", watch: [['who', 'E'], ['shared', 'C']] },
    ],
  },
  {
    from: 32, to: 66, file: 'degree.py',
    code: ['edges = [("A", "B"), ("A", "C"),', '         ("B", "C"), ("C", "D"),', '         ("D", "E")]', '', 'degree = {}', 'for a, b in edges:', '    degree[a] = degree.get(a, 0) + 1', '    degree[b] = degree.get(b, 0) + 1', '', 'print(len(degree), "nodes")', 'print(len(edges), "edges")', 'print("C has", degree["C"])'],
    typing: [{ from: 32.2, to: 33.8, a: 1, b: 3 }, { from: 38.6, to: 41, a: 5, b: 8 }, { from: 52.6, to: 54, a: 10, b: 12 }],
    steps: [
      { at: 34, line: 1, watch: [['edges', '5']] },
      ...LOOP.map((a, i): Step => ({ at: a, line: 7, watch: deg(EDGES[i]![0], EDGES[i]![1], i) })),
      { at: 54.2, line: 10, out: '5 nodes', watch: [['nodes', '5'], ['edges', '5']] },
      { at: 56, line: 11, out: '5 edges', watch: [['nodes', '5'], ['edges', '5']] },
      { at: 58, line: 12, out: 'C has 3', watch: [['nodes', '5'], ['edges', '5'], ['degree C', '3']] },
      { at: 61, line: 0, in: 'max(degree, key=degree.get)', out: "'C'", watch: [['most edges', 'C']] },
    ],
  },
  {
    from: 66, to: 100, file: 'web.py',
    code: ['links = {', '    "home": ["news", "shop"],', '    "news": ["blog"],', '    "blog": ["home"],', '    "shop": [],', '}', 'print("shop" in links["home"])', 'print("home" in links["shop"])', '', 'page = "home"', 'for click in range(3):', '    page = links[page][0]', '    print(page)'],
    typing: [{ from: 66.2, to: 68.6, a: 1, b: 6 }, { from: 74, to: 75.2, a: 7, b: 8 }, { from: 81.4, to: 83, a: 10, b: 13 }],
    steps: [
      { at: 68.8, line: 2, watch: [['home links to', '2 pages']] },
      { at: 70.2, line: 3, watch: [['news links to', '1 page']] },
      { at: 71.4, line: 4, watch: [['blog links to', '1 page']] },
      { at: 72.6, line: 5, watch: [['shop links to', '0 pages']] },
      { at: 75.4, line: 7, out: 'True', watch: [['home → shop', 'yes']] },
      { at: 78, line: 8, out: 'False', watch: [['home → shop', 'yes'], ['shop → home', 'no']] },
      { at: 83.2, line: 10, watch: [['page', 'home'], ['clicks', '0']] },
      ...CLICKS.flatMap((c, i): Step[] => [
        { at: c.at, line: 12, watch: [['page', c.to], ['clicks', String(i + 1)]] },
        { at: c.at + 1.2, line: 13, out: c.to, watch: [['page', c.to], ['clicks', String(i + 1)]] },
      ]),
    ],
  },
  {
    from: 100, to: 140, file: 'flights.py',
    code: ['hours = {', '    ("Sun", "Ice"): 9,', '    ("Sun", "Palm"): 3,', '    ("Palm", "Ice"): 4,', '}', '', 'def trip(*way):', '    total = 0', '    for leg in zip(way, way[1:]):', '        total += hours[leg]', '    return total', '', 'print(trip("Sun", "Ice"))', 'print(trip("Sun", "Palm", "Ice"))'],
    typing: [{ from: 100.2, to: 102.4, a: 1, b: 5 }, { from: 109, to: 113.2, a: 7, b: 14 }],
    steps: [
      { at: 102.6, line: 2, watch: [['Sun → Ice', '9 h']] },
      { at: 104.4, line: 3, watch: [['Sun → Palm', '3 h']] },
      { at: 106.2, line: 4, watch: [['Palm → Ice', '4 h']] },
      { at: 113.4, line: 13, watch: [['total', '0']] },
      { at: 115.2, line: 10, watch: [['leg', 'Sun, Ice'], ['total', '9']] },
      { at: 118, line: 13, out: '9', watch: [['direct', '9 h']] },
      { at: 120.4, line: 14, watch: [['direct', '9 h'], ['total', '0']] },
      { at: 122, line: 10, watch: [['leg', 'Sun, Palm'], ['total', '3']] },
      { at: 124.4, line: 10, watch: [['leg', 'Palm, Ice'], ['total', '7']] },
      { at: 127, line: 14, out: '7', watch: [['direct', '9 h'], ['one stop', '7 h']] },
      { at: 131.4, line: 0, in: 'hours[("Sun", "Ice")] = 6', watch: [['direct', '6 h'], ['one stop', '7 h']] },
      { at: 133.8, line: 0, in: 'trip("Sun", "Ice")', out: '6', watch: [['direct', '6 h'], ['one stop', '7 h']] },
    ],
  },
  {
    from: 140, to: 188, file: 'reach.py',
    code: ['# if everyone knew 100 others', 'reach = 1', 'for step in range(1, 6):', '    reach *= 100', '    print(step, reach)', '', '# a grid is a graph too', 'def around(r, c):', '    return [(r-1, c), (r+1, c),', '            (r, c-1), (r, c+1)]', '', 'print(around(2, 3))'],
    typing: [{ from: 140.2, to: 142.2, a: 1, b: 5 }, { from: 162.2, to: 164.8, a: 7, b: 12 }],
    steps: [
      ...HOPS.map((a, i): Step => ({ at: a, line: 5, out: `${i + 1} ${100 ** (i + 1)}`, watch: [['step', String(i + 1)], ['reach', ['100', '10 thousand', '1 million', '100 million', '10 billion'][i]!]] })),
      { at: 165.4, line: 12, watch: [['r', '2'], ['c', '3']] },
      { at: 167.6, line: 12, out: '[(1, 3), (3, 3), (2, 2), (2, 4)]', watch: [['r', '2'], ['c', '3'], ['neighbours', '4']] },
    ],
  },
];

export const scene: SegmentScene = {
  program,
  titles: [
    [4.4, 31.6, 'People you may know'],
    [32.4, 65.6, 'Nodes and edges'],
    [66.4, 99.6, 'Some edges go one way'],
    [100.4, 139.6, 'Some edges have a price'],
    [140.4, 157.8, 'Small steps reach far'],
    [158.2, 187.4, 'A grid in disguise'],
  ],
  captions: [
    [4.8, 7.6, 'An app writes down who knows whom.'],
    [7.8, 10.2, 'You know [t:A], [o:B] and [p:C].'],
    [10.4, 14.4, 'D knows A and B, but [r:not you]. Yet.'],
    [14.6, 18.6, 'Do you two have friends [s:in common]?'],
    [18.8, 22.4, 'Compare both lists: A and B are in both.'],
    [22.6, 25, '[s:Two shared friends]? You have surely met!'],
    [25.2, 27.8, 'E shares only one: [r:a weaker hint].'],
    [28, 31.6, 'So the app says: do you know D?'],
    [32.4, 35.4, 'A picture like this is called a [t:graph].'],
    [35.6, 38, 'Each thing is a [r:node].'],
    [38.2, 41.2, 'Each connection is an [p:edge]. That is all!'],
    [41.4, 46.8, 'Take each edge, and give both ends [o:one point].'],
    [47, 52.4, 'The points of a node are called its [o:degree].'],
    [52.6, 57.8, '5 nodes and 5 edges.'],
    [58, 60.8, 'C has 3 edges, so 3 [t:neighbours].'],
    [61, 65.6, 'Most edges of all: a [r:hub], like a big airport.'],
    [66.4, 70, 'Web pages are nodes too. Links are the edges.'],
    [70.2, 74.8, 'But a link points [p:one way].'],
    [75, 77.8, 'Home links to shop: [s:yes].'],
    [78, 81.2, 'Shop back to home? [r:No]. This graph is [p:directed].'],
    [81.4, 84.4, 'Let us click the first link on each page.'],
    [84.6, 87.2, 'home, [r:news]...'],
    [87.4, 91.8, '...[p:blog], and home again!'],
    [92, 95.8, 'A round trip like this is called a [p:cycle].'],
    [96, 99.6, 'Careful: a program could circle for ever.'],
    [100.4, 104.2, 'Now three islands, joined by flights.'],
    [104.4, 108.6, 'Each edge has a number: its [o:weight], in hours.'],
    [108.8, 113.2, 'Which way from Sun to Ice is quicker?'],
    [113.4, 119.6, 'Straight there: [r:9 hours].'],
    [119.8, 126.6, 'With a stop in Palm: 3 + 4...'],
    [126.8, 131, 'Only [s:7 hours]! Two edges beat one.'],
    [131.2, 135.2, 'Good wind today: the direct flight takes 6.'],
    [135.4, 139.6, 'Weights change, so [s:the best route] changes.'],
    [140.4, 144.4, 'Tell a joke to everyone you know: 100 people.'],
    [144.6, 149.8, 'They tell their friends. Those tell theirs...'],
    [150, 154.4, 'Five steps: [r:10 billion]. The whole planet!'],
    [154.6, 158, 'So graphs can be huge. And they can hide.'],
    [158.2, 162, 'Look what happens if we untangle this one...'],
    [162.2, 165.2, 'It was a [t:grid] all along!'],
    [165.4, 168.4, 'An inner cell has [t:4 neighbours]:'],
    [168.6, 172.6, 'up, down, left and right.'],
    [172.8, 177.8, 'So a photo is a graph. A game board is one too.'],
    [178, 182.6, 'And colour can [t:flow] from cell to cell.'],
    [182.8, 187.4, 'Next: how the [r:paint bucket] works.'],
  ],
  shots: [
    [0, 0, 0, 2, 0.4, -24, 26, 34, 1.05],
    [4.4, 0, -0.4, 2, 0.4, -12, 27, 35, 1.05],
    [15, 0, -0.4, 2.2, 0.4, 6, 24, 35, 1.05],
    [24, 0, -0.2, 2.2, 0.4, 18, 23, 35, 1.05],
    [31, 0, -0.4, 2, 0.4, 4, 28, 36, 1.05],
    [34, 1, 0.2, 4.3, 0, 20, 14, 37, 1.08],
    [44, 1, 0.2, 4.3, 0, 2, 12, 37, 1.08],
    [54, 1, 0.2, 4.4, 0, -14, 14, 37, 1.08],
    [65, 1, 0.2, 4.4, 0, 8, 15, 37, 1.08],
    [68, 2, 0, 4.5, 0.6, 16, 14, 37, 1.08],
    [78, 2, 0.2, 4.4, 0.6, -4, 15, 36, 1.08],
    [88, 2, 0, 4.5, 0.6, -14, 17, 37, 1.08],
    [99, 2, 0, 4.5, 0.6, 8, 14, 37, 1.08],
    [102.4, 3, 0, 3.2, 0.4, 14, 22, 38, 1.08],
    [114, 3, 0, 3.3, 0.4, -4, 19, 38, 1.08],
    [126, 3, 0, 3.3, 0.4, -16, 22, 38, 1.08],
    [139, 3, 0, 3.2, 0.4, 6, 24, 39, 1.08],
    [142, 4, 0, 4.9, 0, 22, 9, 38, 1.14],
    [156, 4, 0, 4.9, 0, -20, 12, 38, 1.14],
    [164, 4, 0, 5, 0, -6, 10, 37, 1.14],
    [176, 4, 0, 5, 0, 16, 13, 37, 1.14],
    [188, 4, 0, 5, 0, -2, 11, 36, 1.14],
  ],
  build: (ctx) => playBeats(ctx, [friends, words, web, flights, network]),
};
