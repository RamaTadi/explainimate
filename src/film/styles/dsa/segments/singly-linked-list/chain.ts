import * as THREE from 'three';
import { C, lerp, outBack, seg, smooth, stepAt } from '../../ease';
import { arc, type Kit, type V3 } from '../../kit';
import { fall } from '../dynamic-array/props';

/** A small round walker with eyes: "the finger" that visits nodes. Origin at its middle, radius 0.8. */
export function walker(k: Kit, color: string = C.sage) {
  const g = new THREE.Group(), body = k.ball(0.8, color);
  g.add(body);
  for (const x of [-0.28, 0.28]) {
    const e = k.mesh(k.geo('eyeW', () => new THREE.SphereGeometry(0.22, 14, 10)), C.paper, false), p = k.mesh(k.geo('eyeB', () => new THREE.SphereGeometry(0.11, 10, 8)), C.ink, false);
    e.position.set(x, 0.2, 0.68);
    p.position.set(x + 0.04, 0.2, 0.87);
    g.add(e, p);
  }
  return g;
}

/** Nodes on clay pillars of different heights, each with an arrow to the next, and a None sign at the end. */
export function chain(k: Kit, values: string[], gap: number, heights: number[], none = true) {
  const g = new THREE.Group(), n = values.length, x0 = -((n - 1) * gap) / 2 - (none ? 1.2 : 0);
  /** Middle of node i's value block. */
  const pos = (i: number): V3 => [x0 + i * gap, heights[i]! + 1.2, i % 2 ? -1.4 : 0.6];
  const parts = values.map((v, i) => {
    const o = new THREE.Group(), p = pos(i);
    const pillar = k.box(2.9, heights[i]!, 2.5, C.deep, 0.3);
    pillar.position.y = heights[i]! / 2;
    const b = k.block(2.1, 2.1, 2.1, C.ochre, v, 2), plug = k.ball(0.5, C.plum);
    b.g.position.set(-0.3, heights[i]! + 1.1, 0);
    plug.position.set(1.1, heights[i]! + 0.75, 0.2);
    o.add(pillar, b.g, plug);
    o.position.set(p[0], 0, p[2]);
    g.add(o);
    return { ...b, o };
  });
  const out = (i: number): V3 => { const p = pos(i); return [p[0] + 1.1, heights[i]! + 1.2, p[2] + 0.2]; };
  const arrows = values.slice(1).map((_, i) => { const a = out(i), p = pos(i + 1), tb = k.tube(arc(a, [p[0] - 0.9, heights[i + 1]! + 2.5, p[2]], 1.5), C.plum, 0.14); g.add(tb.mesh, tb.tip); return tb; });
  const sign = k.plaque('None', 'nothing after', C.stone);
  const end = pos(n - 1);
  sign.scale.setScalar(0.62);
  if (none) g.add(sign);
  const top = (i: number): V3 => { const p = pos(i); return [p[0] - 0.3, heights[i]! + 2.95, p[2]]; };
  return {
    g, parts, arrows, pos, top,
    render(t: number, at: number, draw: (i: number) => number) {
      parts.forEach((q, i) => { const a = at + i * 0.3; q.o.visible = t > a; q.o.position.y = lerp(-7, 0, outBack(seg(t, a, a + 0.9))); });
      arrows.forEach((a, i) => a.draw(draw(i)));
      sign.visible = none && t > at + 2;
      sign.position.set(end[0] + 3.5, fall(t, at + 2, 12, 0), end[2] + 0.6);
    },
    /** Puts a walker on node 0 and hops it to node j+1 at time hops[j]. */
    walk(o: THREE.Object3D, t: number, hops: readonly number[]) {
      const j = stepAt(t, hops), a = top(Math.max(0, j)), b = top(Math.max(0, j + 1) || 0);
      if (j < 0) { const p = top(0); o.position.set(p[0], p[1] + Math.abs(Math.sin(t * 3)) * 0.12, p[2]); return; }
      const p = smooth(seg(t, hops[j]!, hops[j]! + 0.8));
      o.position.set(lerp(a[0], b[0], p), lerp(a[1], b[1], p) + 7 * p * (1 - p) + Math.abs(Math.sin(t * 3)) * 0.12 * (p === 1 ? 1 : 0), lerp(a[2], b[2], p));
    },
  };
}
