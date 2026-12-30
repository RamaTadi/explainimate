import * as THREE from 'three';
import { track, type Beat } from './beats-a';
import { bounce, C, clamp, CLAYS, hold, lerp, outBack, outCubic, rnd, seg, smooth } from './ease';
import { arc, col, hop, link, pop, type Kit, type V3 } from './kit';

const K = new THREE.Color();

/* ============ 4 · linked list ============ */
export function linked(k: Kit): Beat {
  const g = new THREE.Group();
  const spots: V3[] = [[-4.6, 0, 2.6], [-1, 0, -3], [3.4, 0, 2.4], [7.6, 0, -2.6]];
  const head: V3 = [-9.2, 0, -2.2];
  const node = (word: string, a: string, p: V3, c: string, tc: string) => {
    const o = new THREE.Group();
    const foot = k.box(4.3, 1.05, 2.5, C.deep, 0.24);
    foot.position.y = 0.5;
    const b = k.block(2.8, 2, 2.1, c, word, 1.35, tc);
    b.g.position.set(-0.6, 2.02, 0);
    const ptr = k.box(1.15, 2, 2.1, C.plum);
    ptr.position.set(1.42, 2.02, 0);
    const eye = k.ball(0.32, C.cream);
    eye.position.set(1.42, 3.05, 0);
    const ad = k.text(a, 1.1, C.cream);
    ad.position.set(0, 0.52, 1.33);
    // a little record spins on every song once the playlist plays
    const disc = new THREE.Group();
    const vinyl = k.lathe('vinyl', [[0, -0.09], [1, -0.09], [1.12, 0], [1, 0.09], [0, 0.09]], C.ink);
    const hub = k.lathe('hub', [[0, -0.14], [0.4, -0.14], [0.46, 0], [0.4, 0.14], [0, 0.14]], c);
    const dot = k.box(0.55, 0.12, 0.1, C.cream, 0.05);
    dot.position.set(0.74, 0.12, 0);
    vinyl.add(hub, dot);
    vinyl.rotation.x = Math.PI / 2;
    disc.add(vinyl);
    o.add(foot, b.g, ptr, eye, ad, disc);
    o.position.set(...p);
    g.add(o);
    return { o, b, disc, vinyl, c };
  };
  const nodes = [
    node('sun', '$160', spots[0]!, C.ochre, C.ink), node('moon', '$96', spots[1]!, C.teal, C.cream),
    node('rain', '$212', spots[2]!, C.blush, C.ink), node('star', '$48', spots[3]!, C.cream, C.ink),
  ];
  const born = [95.3, 94.3, 93.3, 92.4]; // built back to front, like the code
  const first = node('dawn', '$20', head, C.sage, C.ink);
  const mk = (a: V3, b: V3, c: string) => {
    const tb = k.tube(arc([a[0] + 1.42, 3.3, a[2]], [b[0] - 0.8, 3.5, b[2]], 3), c, 0.14);
    g.add(tb.mesh, tb.tip);
    return tb;
  };
  const arcs = spots.slice(1).map((p, i) => mk(spots[i]!, p, C.plum));
  const headArc = mk(head, spots[0]!, C.sage);
  const end = k.tag('end', 1.4, C.stone);
  end.position.set(spots[3]![0] + 2.6, 4.3, spots[3]![2]);
  const walker = k.ball(0.5, C.rust, 0.15);
  const slow = k.plaque('O(n)', 'walk the chain', C.rust);
  slow.position.set(-0.7, 0, 4.8);
  const fast = k.plaque('O(1)', 'add at the front', C.sage);
  fast.position.set(-0.7, 0, 4.8);
  g.add(end, walker, slow, fast);
  const STEP = 1.8, WALK = 100.1;

  return {
    from: 90, to: 115, g,
    focus(t) {
      if (t >= 98.6 && t < 105.5) { const p = walker.position; return [p.x, p.y + 0.4, p.z]; }
      const on = (i: number): V3 => [spots[i]![0] - 0.8, 3.1, spots[i]![2] + 0.6];
      return track(t, [[92.4, on(3)], [93.3, on(2)], [94.3, on(1)], [95.3, on(0)], [97, null], [107.6, [head[0], 3.2, head[2]]], [111, null]]);
    },
    update(t) {
      nodes.forEach((n, i) => {
        // empty pads first: any spot will do
        const a = born[i]!;
        const lit = hold(t, i ? WALK + (i - 1) * STEP + 0.7 : 98.7, i === 3 ? 105.8 : WALK + i * STEP + 0.5, 0.3);
        const beat = seg(t, 112, 112.6) * Math.max(0, Math.sin(t * 5 - i * 0.9)) * 0.28;
        pop(n.o, t, 89.6 + [0, 0.35, 0.7, 1.05][i]!);
        n.o.position.y = lit * 0.4 + beat;
        const land = bounce(seg(t, a, a + 0.6));
        n.b.g.visible = t > a;
        n.b.g.position.y = lerp(11, 2.02, land);
        n.o.children[2]!.visible = n.o.children[3]!.visible = t > a;
        n.o.children[2]!.position.y = lerp(11, 2.02, land);
        n.o.children[3]!.position.y = lerp(12, 3.05, land);
        n.b.mat.emissiveIntensity = lit * 0.18;
      });
      arcs.forEach((a, i) => {
        a.draw(smooth(seg(t, born[i]! + 0.45, born[i]! + 1.3)));
        a.mesh.material.color.copy(col(C.plum)).lerp(col(C.rust), smooth(seg(t, WALK + i * STEP, WALK + i * STEP + 0.6)) * (1 - seg(t, 106.8, 107.4)));
      });
      pop(end, t, 96.4);
      const w = clamp((t - WALK) / STEP, 0, 3);
      const i = Math.min(2, Math.floor(w));
      const on = hold(t, 98, 106.6, 0.4);
      walker.visible = on > 0.01;
      walker.position.copy(arcs[i]!.curve.getPoint(smooth(clamp((w - i) / 0.5))));
      walker.position.y += 0.55 + Math.abs(Math.sin(t * 4)) * 0.12;
      walker.scale.setScalar(Math.max(on, 0.001));
      pop(slow, t, 105.2, 107.8);
      slow.scale.multiplyScalar(0.7);
      first.o.visible = t > 107.9;
      first.o.position.y = lerp(12, 0, bounce(seg(t, 107.9, 108.7))) + seg(t, 112, 112.6) * Math.max(0, Math.sin(t * 5 + 0.9)) * 0.28;
      headArc.draw(smooth(seg(t, 109, 110)));
      pop(fast, t, 109.8);
      fast.scale.multiplyScalar(0.7);
      [first, ...nodes].forEach((n, j) => {
        pop(n.disc, t, 111.7 + j * 0.2);
        n.disc.position.set(0.1, 4.1, 0.4);
        n.vinyl.rotation.y = t * 2 + j;
      });
    },
  };
}

/* ============ 5 · stack and queue ============ */
export function orders(k: Kit): Beat {
  const g = new THREE.Group();
  const SX = -2.6, PH = 1.55;
  const base = k.box(7, 0.55, 5, C.deep, 0.26);
  base.position.set(SX, 0.26, 0);
  g.add(base);
  const plates = ['type', 'bold', 'paste'].map((s, i) => {
    const b = k.block(5.6, 1.45, 3.8, [C.teal, C.ochre, C.rust][i]!, s, 1.45, i === 1 ? C.ink : C.cream);
    g.add(b.g);
    return { ...b, inAt: [116.6, 117.8, 119][i]!, outAt: [Infinity, 122.5, 120.9][i]! };
  });
  const keyBase = k.box(5, 0.6, 3.2, C.deep, 0.24);
  keyBase.position.set(5.2, 0.3, 2.4);
  const key = k.block(4.4, 1.2, 2.6, C.cream, 'undo', 1.3);
  const topL = k.tag('top', 1.5, C.rust);
  g.add(keyBase, key.g, topL);

  // the queue: a conveyor belt with its own patch of sand
  const QX = 24, L = 17;
  const belt = new THREE.Group();
  g.add(belt);
  const bed = k.box(L, 0.9, 3.4, C.deep, 0.4);
  bed.position.set(QX, 0.95, 0);
  belt.add(bed);
  const slats = k.mob(k.rounded(0.92, 0.2, 2.9, 0.09), 15, false);
  slats.m.material = k.mat(C.stone);
  belt.add(slats.m);
  [-6, 0, 6].forEach((x) => { const leg = k.box(0.8, 1.1, 2.4, C.stone, 0.2); leg.position.set(QX + x, 0.3, 0); belt.add(leg); });
  const STEP = 3.5, FRONT = QX + 5.9;
  const inAt = [125.7, 126.6, 127.5, 130.6], outAt = [129, 131.8, 133.2];
  const food = ['tea', 'rice', 'soup', 'cake'].map((s, i) => { const b = k.block(3, 2.3, 2.3, [C.sage, C.cream, C.rust, C.blush][i]!, s, 1.6, i === 2 ? C.cream : C.ink); g.add(b.g); return b.g; });
  const front = k.tag('front', 1.5, C.sage);
  front.position.set(FRONT, 5.2, 0);
  const back = k.tag('back', 1.5, C.rust);
  back.position.set(QX - 7.2, 5.2, 0);
  g.add(front, back);
  const slot = (i: number, t: number) => FRONT - (i - outAt.reduce((m, a) => m + smooth(seg(t, a, a + 0.8)), 0)) * STEP;

  return {
    from: 115, to: 135, g,
    focus: (t) => track(t, [[116.1, [SX - 2, 0.7, 2.4]], [116.6, [SX - 2, 2, 1.8]], [117.8, [SX - 2, 3.6, 1.8]], [119, [SX - 2, 5.1, 1.8]], [120.9, [SX - 1.4, 5.1, 1.8]], [121.8, null], [122.4, [SX - 1.4, 3.6, 1.8]], [123.4, null], [125.2, [QX - 6, 1.4, 1.6]],
      ...inAt.slice(0, 3).map((a, i): [number, V3] => [a, [slot(i, a) - 0.6, 3.8, 1]]), [128.6, null], [129, [FRONT - 0.6, 3.8, 1]], [130, null], [130.6, [slot(3, 131) - 0.6, 3.8, 1]], [131.8, [FRONT - 0.6, 3.8, 1]], [132.7, null], [133.2, [FRONT - 0.6, 3.8, 1]], [134.2, null]]),
    update(t) {
      pop(base, t, 114.4);
      let top = 0;
      plates.forEach((p, i) => {
        const inn = seg(t, p.inAt, p.inAt + 0.7);
        const out = smooth(seg(t, p.outAt, p.outAt + 1));
        p.g.visible = inn > 0 && out < 1;
        top += outCubic(inn) - out;
        p.g.position.set(SX + out * 7.8, lerp(12, 1.3 + i * PH, bounce(inn)) + Math.sin(out * Math.PI * 0.75) * 3.4, out);
        p.g.rotation.z = -out * 0.9;
        p.g.scale.setScalar(Math.max(0.001, 1 - out ** 3));
      });
      pop(topL, t, 117);
      topL.position.set(SX + 3.9, 0.7 + Math.max(0.5, top) * PH, 2.2);
      pop(keyBase, t, 119.4);
      const press = hold(t, 120.6, 121.2, 0.2) + hold(t, 122.2, 122.8, 0.2);
      pop(key.g, t, 119.5);
      key.g.position.set(5.2, 1.2 - press * 0.45, 2.4);
      key.mat.color.copy(col(C.cream)).lerp(col(C.ochre), press);

      const bp = outBack(seg(t, 123.4, 124.5));
      belt.position.y = -4 + bp * 4;
      belt.visible = bp > 0;
      const idle = t * 0.25;
      const moved = outAt.reduce((m, a) => m + smooth(seg(t, a, a + 0.8)), 0) * STEP + idle;
      const span = 15 * 1.1;
      for (let i = 0; i < 15; i++) slats.put(i, QX - span / 2 + 0.55 + ((((i * 1.1 + moved) % span) + span) % span), 1.46, 0);
      slats.show(bp > 0.1);
      slats.flush();
      food.forEach((b, i) => {
        const enter = smooth(seg(t, inAt[i]!, inAt[i]! + 1));
        const served = i < 3 ? smooth(seg(t, outAt[i]!, outAt[i]! + 0.9)) : 0;
        const s = outBack(seg(t, inAt[i]!, inAt[i]! + 0.45)) * (1 - served ** 4);
        b.visible = s > 0.01;
        b.scale.setScalar(Math.max(s, 0.001));
        b.position.set(lerp(QX - 7, Math.min(slot(i, t), FRONT + STEP), enter), 2.78 + Math.sin(served * Math.PI * 0.75) * 3.2, 0);
        b.rotation.z = -served * 1.1;
      });
      pop(front, t, 126.2);
      pop(back, t, 124.8);
    },
  };
}

/* ============ 6 · hash map ============ */
export function hash(k: Kit): Beat {
  const g = new THREE.Group();
  const CW = 3.05, CH = 3, WX = 4.7, D0 = 2.3;
  const cx = (b: number) => WX + ((b % 4) - 1.5) * CW;
  const cy = (b: number) => 0.35 + (b < 4 ? CH : 0) + CH / 2;
  const wall = new THREE.Group();
  g.add(wall);
  const backP = k.box(CW * 4 + 0.3, CH * 2 + 0.3, 0.3, '#5e4036', 0.12);
  backP.position.set(WX, 0.35 + CH, -D0 / 2);
  wall.add(backP);
  for (let i = 0; i < 3; i++) { const m = k.box(CW * 4 + 0.5, 0.36, D0, C.cream, 0.16); m.position.set(WX, 0.35 + i * CH, 0); wall.add(m); }
  for (let i = 0; i < 5; i++) { const m = k.box(0.36, CH * 2 + 0.3, D0, C.cream, 0.16); m.position.set(WX + (i - 2) * CW, 0.35 + CH, 0); wall.add(m); }
  for (const b of [0, 4]) { const lip = k.box(CW * 4 + 0.5, 0.95, 0.42, C.teal, 0.18); lip.position.set(WX, cy(b) - CH / 2 + 0.12, D0 / 2); wall.add(lip); }
  const nums = Array.from({ length: 8 }, (_, b) => {
    const o = new THREE.Group();
    o.add(k.text(String(b), 1.1, C.cream));
    o.position.set(cx(b), cy(b) - CH / 2 + 0.14, D0 / 2 + 0.3);
    wall.add(o);
    return o;
  });
  // the hash machine: a clay box with a funnel mouth
  const MX = -5.9;
  const machine = new THREE.Group();
  const body = k.block(4.4, 3.5, 3.2, C.plum, 'hash', 1.8, C.cream);
  body.g.position.y = 1.8;
  const funnel = k.lathe('funnel', [[0.95, 0], [1.05, 0.5], [1.75, 1.2], [1.9, 1.25], [1.7, 1.1], [0.95, 0.5], [0.7, 0]], C.rust);
  funnel.position.y = 3.5;
  const lamp = k.ball(0.32, C.sage, 0.1);
  lamp.position.set(1.7, 3.1, 1.62);
  machine.add(body.g, funnel, lamp);
  machine.position.x = MX;
  g.add(machine);
  const entries = [{ s: 'alice', b: 6, at: 138.2 }, { s: 'brad', b: 1, at: 141 }, { s: 'cleo', b: 3, at: 143.8 }].map((e, i) => {
    const b = k.block(2.55, 1.5, 1.4, [C.ochre, C.blush, C.stone][i]!, e.s, 1.35);
    const sum = k.tag(`${[510, 409, 419][i]} ÷ 8`, 1.5, C.plum);
    const n = k.tag(`remainder ${e.b}`, 1.6, C.teal);
    g.add(b.g, sum, n);
    return { ...e, ...b, n, sum };
  });
  const LOOK = 147.8;
  const ask = k.block(3, 1.5, 1.4, C.sage, 'alice?', 1.3);
  const askS = k.tag('510 ÷ 8', 1.5, C.plum), askN = k.tag('remainder 6', 1.6, C.sage);
  const beam = k.tube(arc([MX + 1.8, 3.6, 1.6], [cx(6), cy(6) + 0.95, 3], 2.2), C.sage, 0.15);
  g.add(ask.g, askS, askN, beam.mesh, beam.tip);
  [askS, askN, ...entries.flatMap((e) => [e.sum, e.n])].forEach((o) => o.position.set(MX, 7.1, 0.6));
  const verdict = k.plaque('O(1)', 'on average', C.sage);
  verdict.position.set(-6, 0, 5);
  verdict.rotation.y = 0.2;
  g.add(verdict);
  // millions of other accounts, waiting behind the wall
  const NX = 26, NZ = 10;
  const crowd = k.mob(k.geo('crowd', () => new THREE.BoxGeometry(1.05, 1, 1.05)), NX * NZ);
  g.add(crowd.m);
  const keyFocus = (at: number, b: number): [number, V3 | null][] => [[at, [MX - 1, 6.4, 0.6]], [at + 0.8, [MX - 1.6, 2.6, 1.7]], [at + 1.9, [cx(b) - 0.4, cy(b) + 0.5, 1.6]], [at + 2.7, null]];

  return {
    from: 135, to: 155, g,
    focus: (t) => track(t, [[135.4, [cx(0) - 1.2, 6.5, 1]], [137.6, null], ...entries.flatMap((e) => keyFocus(e.at, e.b)), ...keyFocus(LOOK, 6).slice(0, 2), [150, [cx(6), cy(6) + 0.3, 3.4]], [152, null]]),
    update(t) {
      wall.position.y = -8 + outCubic(seg(t, 134.4, 136)) * 8;
      nums.forEach((o, i) => pop(o, t, 135.8 + i * 0.1));
      let work = 0;
      const drop = (o: THREE.Object3D, a: number) => {
        const p = seg(t, a, a + 0.8);
        o.position.set(MX, lerp(11.5, 3.6, p * p), 0);
        o.scale.setScalar(lerp(1, 0.6, seg(p, 0.75, 1)));
        work = Math.max(work, hold(t, a + 0.75, a + 1.8, 0.25));
      };
      entries.forEach((e) => {
        drop(e.g, e.at);
        e.g.visible = t > e.at && (t < e.at + 0.8 || t > e.at + 1.7);
        const fly = smooth(seg(t, e.at + 1.7, e.at + 2.6));
        const found = e.b === 6 ? smooth(seg(t, 149.9, 150.5)) : 0;
        if (fly > 0) {
          // travel in front of the wall, then slide back into the bucket
          hop(e.g, [MX + 2.9, 2.6, 2], [cx(e.b), cy(e.b) + 0.1, 0], smooth(seg(fly, 0, 0.78)), 1.2);
          e.g.position.z = lerp(2.8, 0.2, smooth(seg(fly, 0.72, 1))) + found * 2.4;
          e.g.scale.setScalar(lerp(0.5, 1, fly) + found * 0.15);
        }
        pop(e.sum, t, e.at + 0.8, e.at + 1.4, 0.3);
        pop(e.n, t, e.at + 1.35, e.at + 2.65, 0.4);
      });
      drop(ask.g, LOOK);
      ask.g.visible = t > LOOK && t < LOOK + 0.8;
      pop(askS, t, LOOK + 0.8, LOOK + 1.4, 0.3);
      pop(askN, t, LOOK + 1.35, 155, 0.4);
      beam.draw(smooth(seg(t, LOOK + 1.5, LOOK + 2.3)));
      const mp = outBack(seg(t, 134.8, 135.7));
      machine.position.y = -7 + mp * 7;
      machine.rotation.z = Math.sin(t * 38) * 0.018 * work;
      machine.scale.set(1 + work * 0.05, 1 - work * 0.05, 1 + work * 0.05);
      lamp.material.emissiveIntensity = 0.1 + work * 0.9;
      pop(verdict, t, 151);
      crowd.show(t > 150.4);
      if (t <= 150.4) return;
      for (let i = 0; i < NX * NZ; i++) {
        const x = (i % NX) - NX / 2, z = Math.floor(i / NX);
        const a = 150.6 + z * 0.13 + rnd(i + 9) * 0.4;
        const h = (0.5 + rnd(i) * 1.8) * outCubic(seg(t, a, a + 0.9));
        crowd.put(i, 2 + x * 1.45, h / 2, -5 - z * 1.5, h > 0 ? 1 : 0, h * (1 + 0.12 * Math.sin(t * 2 + x * 0.6 + z)), K.copy(col(C.cream)).lerp(col(CLAYS[Math.floor(rnd(i + 3) * 6)]!), 0.75));
      }
      crowd.flush();
    },
  };
}

/* ============ 7 · tree, then the same nodes become a road map ============ */
export function graph(k: Kit): Beat {
  const g = new THREE.Group();
  const tree: V3[] = [[0, 8.2, 0], [-4.5, 5.1, 0], [4.5, 5.1, 0], [-6.8, 1.9, 0], [-2.3, 1.9, 0], [2.3, 1.9, 0], [6.8, 1.9, 0]];
  const map: V3[] = [[0.6, 1.1, -0.4], [-4.4, 1.1, -4], [4.8, 1.1, -4.6], [-8, 1.1, 1.8], [-3.2, 1.1, 4.4], [4, 1.1, 3.8], [8.6, 1.1, 0.6]];
  const vals = [4, 2, 6, 1, 3, 5, 7];
  const pos = tree.map(() => new THREE.Vector3());
  const nodes = vals.map((v) => {
    const m = k.ball(1.12, C.teal);
    const l = k.tag(String(v), 1.75, undefined, C.cream);
    g.add(m, l);
    return { m, l };
  });
  const rod = k.geo('rod.2', () => new THREE.CylinderGeometry(0.2, 0.2, 1, 12));
  const edges = ([[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6], [3, 4], [4, 5], [5, 6], [0, 4], [0, 5], [1, 2]] as const).map(([a, b], i) => {
    const m = k.mesh(rod, C.cream);
    g.add(m);
    return { a, b, m, extra: i > 5, i };
  });
  const dfs = [0, 1, 3, 4, 2, 5, 6]; // order the nodes are visited, by node position
  const level = [0, 1, 1, 2, 2, 2, 2];
  const ring = [2, 1, 2, 0, 1, 2, 3]; // roads away from the start on the map
  const route = [3, 1, 2, 6], routeEdges = [2, 11, 5];
  const town = k.mob(k.rounded(1.15, 1, 1.15, 0.18), 34);
  g.add(town.m);
  const spots: V3[] = [];
  for (let i = 0; spots.length < 34 && i < 900; i++) {
    const x = (rnd(i) - 0.5) * 24, z = (rnd(i + 500) - 0.5) * 16;
    const clear = edges.every((e) => {
      const p = map[e.a]!, q = map[e.b]!;
      const dx = q[0] - p[0], dz = q[2] - p[2];
      const u = clamp(((x - p[0]) * dx + (z - p[2]) * dz) / (dx * dx + dz * dz));
      return Math.hypot(x - p[0] - u * dx, z - p[2] - u * dz) > 1.4;
    }) && map.every((p) => Math.hypot(x - p[0], z - p[2]) > 2) && spots.every((s) => Math.hypot(x - s[0], z - s[2]) > 1.35);
    if (clear) spots.push([x, z > 2 ? 0.55 : 0.7 + rnd(i + 77) * 1.1, z]);
  }
  const start = k.tag('start', 1.4, C.sage), goal = k.tag('goal', 1.4, C.rust);
  start.position.set(map[3]![0] - 0.4, 3.4, map[3]![2]);
  goal.position.set(map[6]![0] + 0.4, 3.4, map[6]![2]);
  const car = k.box(1.3, 0.8, 0.9, C.ochre, 0.3);
  g.add(start, goal, car);

  return {
    from: 155, to: 170, g,
    focus(t) {
      const at = (i: number): V3 => [pos[i]!.x - 0.7, pos[i]!.y + 0.8, pos[i]!.z + 0.6];
      if (t >= 157.5 && t < 160) return at(dfs[clamp(Math.floor((t - 157.5) / 0.36), 0, 6)]!);
      if (t >= 160.7 && t < 163.2) return at(clamp(Math.floor((t - 160.7) / 0.36), 0, 6));
      if (t >= 165 && t < 167.3) return at([3, 1, 0, 6][clamp(Math.floor((t - 165) / 0.7), 0, 3)]!);
      if (t >= 167.3 && t < 169.4) return [car.position.x, car.position.y + 0.5, car.position.z];
      return null;
    },
    update(t) {
      const mo = smooth(seg(t, 163.4, 164.9));
      nodes.forEach(({ m, l }, i) => {
        const a = tree[i]!, b = map[i]!;
        const d = 157.5 + dfs.indexOf(i) * 0.36, w = 160.7 + i * 0.36;
        const hit = Math.sin(Math.PI * seg(t, d, d + 0.5)) + Math.sin(Math.PI * seg(t, w, w + 0.5)) + Math.sin(Math.PI * seg(t, 165.4 + (ring[i]! - 1) * 0.7, 165.9 + (ring[i]! - 1) * 0.7));
        pos[i]!.set(lerp(a[0], b[0], mo), lerp(a[1], b[1], mo) + Math.sin(t * 1.4 + i) * 0.07 * (1 - mo) + hit * 0.45, lerp(a[2], b[2], mo));
        m.position.copy(pos[i]!);
        l.position.copy(pos[i]!);
        const at = 154.6 + level[i]! * 0.5 + (i % 2) * 0.12;
        pop(m, t, at);
        pop(l, t, at + 0.15, 170); // drawn on top of everything, so it must be gone before the nodes sink
        const c = m.material.color.copy(col(C.teal));
        c.lerp(col(C.ochre), seg(t, d, d + 0.2) * (1 - seg(t, 160.1, 160.5)));
        c.lerp(col(C.sage), seg(t, w, w + 0.2) * (1 - seg(t, 163.4, 164)));
        c.lerp(col(C.sage), seg(t, 165.4 + (ring[i]! - 1) * 0.7, 165.7 + (ring[i]! - 1) * 0.7));
        const r = route.indexOf(i);
        if (r >= 0) c.lerp(col(C.rust), seg(t, 167.3 + r * 0.6, 167.5 + r * 0.6));
      });
      edges.forEach((e) => {
        const at = e.extra ? 164.3 + (e.i - 6) * 0.08 : 155.1 + level[e.b]! * 0.45;
        link(e.m, pos[e.a]!, pos[e.b]!, outCubic(seg(t, at, at + 0.5)));
        const r = routeEdges.indexOf(e.i);
        e.m.material.color.copy(col(C.cream)).lerp(col(C.rust), r < 0 ? 0 : seg(t, 167.4 + r * 0.6, 167.8 + r * 0.6));
      });
      town.show(t > 164);
      spots.forEach((s, i) => {
        const h = s[1] * outBack(seg(t, 164.1 + i * 0.03, 164.8 + i * 0.03));
        town.put(i, s[0], h / 2, s[2], h > 0 ? 1 : 0, h, K.copy(col(i % 3 === 0 ? C.sage : i % 3 === 1 ? C.blush : C.stone)).lerp(col(C.sand), 0.25));
      });
      town.m.count = spots.length;
      (town.m.children[0] as THREE.InstancedMesh).count = spots.length;
      town.flush();
      pop(start, t, 164.9, 170);
      pop(goal, t, 165.1, 170);
      const w = clamp((t - 167.4) / 0.6, 0, 3);
      const j = Math.min(2, Math.floor(w));
      car.visible = t > 164.8;
      const p = pos[route[j]!]!, q = pos[route[j + 1]!]!;
      car.position.lerpVectors(p, q, smooth(w - j));
      car.position.y = 2.75 + Math.abs(Math.sin(t * 6)) * 0.1;
      car.rotation.y = -Math.atan2(q.z - p.z, q.x - p.x);
      car.scale.setScalar(Math.max(0.001, outBack(seg(t, 164.8, 165.3))));
    },
  };
}

/* ============ 8 · Big-O curves and what comes next ============ */
export function bigO(k: Kit): Beat {
  const g = new THREE.Group();
  const W = 13, H = 8.6;
  const ax = k.box(W + 1, 0.34, 0.6, C.deep, 0.14);
  const ay = k.box(0.34, H + 0.6, 0.6, C.deep, 0.14);
  g.add(ax, ay);
  const mk = (f: (u: number) => number, umax: number, c: string, name: string, at: number, off: V3) => {
    const pts = Array.from({ length: 40 }, (_, i) => { const u = (i / 39) * umax; return new THREE.Vector3(u * W, 0.5 + f(u), 0.2); });
    const tb = k.tube(new THREE.CatmullRomCurve3(pts), c, 0.24, false, 80);
    const ball = k.ball(0.55, c);
    const l = k.tag(name, 1.8, c);
    const e = pts[39]!;
    l.position.set(e.x + off[0], e.y + off[1], 0.4);
    g.add(tb.mesh, ball, l);
    return { tb, ball, l, at };
  };
  const curves = [
    mk(() => 0.7, 1, C.sage, 'O(1)', 170.8, [-1.4, 1.5, 0]),
    mk((u) => 0.3 + u * 4.8, 1, C.ochre, 'O(n)', 171.7, [-1.3, 1.6, 0]),
    mk((u) => 0.2 + u * u * 20, 0.62, C.rust, 'O(n²)', 172.6, [-2.6, 0.2, 0]),
  ];
  const cols = k.mob(k.rounded(0.8, 1, 0.8, 0.12), 24);
  g.add(cols.m);
  const topics = ['sorting', 'searching', 'heaps', 'recursion', 'bits'].map((s, i) => {
    const b = k.block(6.6, 1.6, 2.6, [C.rust, C.ochre, C.sage, C.teal, C.plum][i]!, s, 1.5, i === 1 || i === 2 ? C.ink : C.cream);
    g.add(b.g);
    return b;
  });

  return {
    from: 170, to: 200, g,
    focus(t) {
      const c = t < 170.8 ? null : t < 171.7 ? curves[0]! : t < 172.6 ? curves[1]! : t < 174.4 ? curves[2]! : null;
      return c ? [c.ball.position.x, c.ball.position.y + 0.3, 0.5] : null;
    },
    update(t) {
      const a = smooth(seg(t, 169.4, 170.5));
      ax.scale.x = Math.max(0.01, a);
      ax.position.set(((W + 1) / 2) * a, 0.18, 0);
      ay.scale.y = Math.max(0.01, a);
      ay.position.set(0, ((H + 0.6) / 2) * a, 0);
      curves.forEach((c) => {
        const p = smooth(seg(t, c.at, c.at + 1.4));
        c.tb.draw(p);
        c.ball.visible = p > 0.01;
        c.ball.position.copy(c.tb.curve.getPointAt(p));
        c.ball.scale.setScalar(1 + 0.1 * Math.sin(t * 4 + c.at));
        pop(c.l, t, c.at + 1);
      });
      // three little bar rows behind the curves: same items, very different work
      for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) {
        const u = (i + 1) / 8.4;
        const h = r === 0 ? 0.7 : r === 1 ? 0.3 + u * 4.4 : u < 0.62 ? 0.2 + u * u * 20 : 0;
        const p = h > 0 ? outBack(seg(t, 171 + r * 0.9 + i * 0.1, 171.7 + r * 0.9 + i * 0.1)) : 0;
        const hh = h * p * (1 + 0.03 * Math.sin(t * 2.4 + i));
        cols.put(r * 8 + i, u * W - 0.4, hh / 2, -2.2 - r * 1.6, p > 0 ? 1 : 0, Math.max(hh, 0.001), K.copy(col([C.sage, C.ochre, C.rust][r]!)).lerp(col(C.cream), 0.45));
      }
      cols.flush();
      topics.forEach((b, i) => {
        const at = 175 + i * 0.5;
        b.g.visible = t > at;
        b.g.position.set(20.4 + (i % 2 ? 0.35 : -0.35), lerp(14, 0.84 + i * 1.68, bounce(seg(t, at, at + 0.7))), 0);
        b.g.rotation.y = (i % 2 ? -1 : 1) * 0.06 + Math.sin(t * 1.2 + i) * 0.02;
      });
    },
  };
}
