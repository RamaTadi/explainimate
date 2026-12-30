import * as THREE from 'three';
import { C, hold, lerp, outBack, outCubic, seg, smooth } from '../../ease';
import { col, pop, type Kit } from '../../kit';

/* A tree seen as a map: islands joined by bridges, an explorer, and a pile of blocks beside it. */

/** x, y, z of each island, and its depth in the tree. */
export const ISLES: Record<string, [number, number, number, number]> = {
  A: [-2.8, 0, -5.4, 0], B: [-6, 0, -0.9, 1], C: [0.4, 0, -0.9, 1], D: [-7.9, 0, 4, 2], E: [-4.4, 0, 4, 2], F: [-1, 0, 4, 2], G: [2.5, 0, 4, 2],
};
const UP: Record<string, string> = { B: 'A', C: 'A', D: 'B', E: 'B', F: 'C', G: 'C' };
const ALL = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
export interface Item { s: string; level: () => number; on: number; off: number }
export interface MapLook { seen: (s: string) => number; now: (s: string) => number; bridge: (s: string) => number; pile: Item[] }

export function archipelago(k: Kit, pileName: string) {
  const g = new THREE.Group(), pileG = new THREE.Group();
  const isles = ALL.map((s) => {
    const o = new THREE.Group(), base = k.lathe('isle', [[0, 0], [1.55, 0], [1.6, 0.35], [1.25, 0.8], [0.6, 0.92], [0, 0.95]], C.blush), l = k.tag(s, 2, undefined, C.cream);
    l.position.set(-0.45, 1.15, 0.2);
    o.add(base, l);
    const p = ISLES[s]!;
    o.position.set(p[0], 0, p[2]);
    g.add(o);
    return { s, o, base };
  });
  const bridges = ALL.slice(1).map((s) => {
    const a = ISLES[UP[s]!]!, b = ISLES[s]!, dx = b[0] - a[0], dz = b[2] - a[2], len = Math.hypot(dx, dz), o = new THREE.Group();
    const plank = k.box(1, 0.22, 0.75, C.cream, 0.09);
    plank.scale.x = len - 2.4;
    o.add(plank);
    o.rotation.y = -Math.atan2(dz, dx);
    g.add(o);
    return { s, o, plank, mid: [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2] as const };
  });
  // the pile on the right
  const PX = 6.6, PZ = 1.6;
  const foot = k.block(4.4, 0.95, 2.6, C.deep, pileName, 0.95, C.cream);
  foot.g.position.set(PX, 0.48, PZ);
  const posts = [-1, 1].map((d) => { const m = k.box(0.24, 4.6, 0.24, C.deep, 0.1); m.position.set(PX + d * 1.95, 2.6, PZ - 0.7); pileG.add(m); return m; });
  pileG.add(foot.g);
  const plates = ALL.map((s) => { const b = k.block(3.3, 1.15, 1.7, C.plum, s, 1.2, C.cream); pileG.add(b.g); return { s, ...b }; });
  g.add(pileG);
  // the explorer: a round body with a straw hat
  const me = new THREE.Group(), body = k.ball(0.55, C.rust), hat = k.lathe('hat', [[0, 0.02], [0.8, 0], [0.88, 0.08], [0.4, 0.2], [0.32, 0.58], [0, 0.64]], '#ffd77a');
  hat.position.y = 0.36;
  me.add(body, hat);
  g.add(me);
  return {
    g, me, plates, posts,
    /** Sinks the pile (0..1). */
    pileOut: (p: number) => { pileG.position.y = -p * 8; pileG.visible = p < 1; },
    render(t: number, at: number, look: MapLook) {
      isles.forEach((o, i) => {
        const a = at + i * 0.22, p = outBack(seg(t, a, a + 0.6)), now = look.now(o.s);
        o.o.visible = p > 0.01;
        o.o.scale.setScalar(Math.max(0.001, p * (1 + now * 0.08)));
        o.o.position.y = 0.04 * Math.sin(t * 1.6 + i) + now * 0.18;
        o.base.material.color.copy(col(C.blush)).lerp(col(C.sage), look.seen(o.s)).lerp(col(C.ochre), now * 0.75);
      });
      bridges.forEach((b, i) => {
        const a = at + 0.4 + i * 0.22, p = outCubic(seg(t, a, a + 0.6));
        b.o.visible = p > 0.01;
        b.o.scale.x = Math.max(0.001, p);
        b.o.position.set(b.mid[0], 0.5, b.mid[1]);
        b.plank.material.color.copy(col(C.cream)).lerp(col(C.ochre), look.bridge(b.s));
      });
      pop(foot.g, t, at + 1.4);
      posts.forEach((m) => { const p = smooth(seg(t, at + 1.6, at + 2.2)); m.visible = p > 0; m.scale.y = Math.max(0.001, p); m.position.y = 0.4 + 2.3 * p; });
      plates.forEach((b) => {
        const e = look.pile.find((q) => q.s === b.s);
        b.g.visible = !!e && t > e.on && t < e.off + 0.7;
        if (!e || !b.g.visible) return;
        const come = outCubic(seg(t, e.on, e.on + 0.6)), go = smooth(seg(t, e.off, e.off + 0.7)), y = 1.58 + e.level() * 1.22;
        b.g.position.set(PX + go * 1.5, lerp(y + 2.6, y, come) + go * 1.6, PZ + (1 - come) * 4 + go * 5);
        b.g.scale.setScalar(Math.max(0.001, Math.min(1, come * 1.4) * (1 - go)));
        b.mat.color.copy(col(C.plum)).lerp(col(C.ochre), hold(t, e.on, e.on + 1.2, 0.3) * 0.7).lerp(col(C.rust), go);
      });
    },
  };
}
