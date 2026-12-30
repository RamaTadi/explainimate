import * as THREE from 'three';
import { bounce, C, lerp, outBack, seg, smooth } from '../../ease';
import { col, link, pop, type Kit, type V3 } from '../../kit';
import { edge, node } from '../../pieces';

/* A heap shown twice: as a tree above and as the array it is stored in, in front. Shared by the three heap segments. */

/** One value and the places it visits: [from this time on, slot]. Slots 0.. are heap positions; other numbers come from `extra`. */
export interface Token { v: string; path: [at: number, slot: number][]; until?: number; lowUntil?: number; hue?: string }
export interface Spot { tree: V3; row: V3 }
export interface TwinLook {
  /** Colour of a token: [hex, amount]. */
  tint?: (token: number, slot: number) => readonly [string, number] | null;
  /** How many slots are in use: rods to later slots are hidden. */
  size: number;
}

export function twin(k: Kit, tokens: Token[], o: { slots: number; at: number; rowAt?: number; hue?: string; cubes?: boolean; top?: number; drop?: number; width?: number; extra?: Record<number, Spot>; dur?: number }) {
  const g = new THREE.Group(), hue = o.hue ?? C.teal, W = o.width ?? 17, top = o.top ?? 9, drop = o.drop ?? 2.55, dur = o.dur ?? 0.9, rowAt = o.rowAt ?? o.at, PITCH = 2.3;
  const X = (i: number) => (i - (o.slots - 1) / 2) * PITCH;
  const treeAt = (i: number): V3 => {
    const e = o.extra?.[i];
    if (e) return e.tree;
    const d = Math.floor(Math.log2(i + 1)), n = 2 ** d, j = i + 1 - n;
    return [((j + 0.5) / n - 0.5) * W, top - d * drop, -1];
  };
  const rowSpot = (i: number): V3 => o.extra?.[i]?.row ?? [X(i), 1.86, 4.4];
  const shelf = k.box(o.slots * PITCH + 0.4, 1, 2.6, C.deep, 0.25);
  g.add(shelf);
  const idx = Array.from({ length: o.slots }, (_, i) => { const m = new THREE.Group(); m.add(k.text(String(i), 1.05, C.cream)); m.position.set(X(i), 0.52, 5.78); g.add(m); return m; });
  const rods = Array.from({ length: o.slots }, (_, i) => { const r = edge(k, C.cream, 0.16); if (i) g.add(r); return r; });
  const items = tokens.map((t) => {
    const h = t.hue ?? hue, dark = h === C.ochre || h === C.sage || h === C.blush || h === C.cream, ink = dark ? C.ink : C.cream;
    const up = o.cubes ? k.block(2.1, 1.9, 1.7, h, t.v, 1.8, ink) : node(k, t.v, h, 1.12, ink);
    const low = k.block(2.05, 1.7, 1.7, h, t.v, 1.55, ink);
    g.add(up.g, low.g);
    return { ...t, h, up, low };
  });
  const move = (path: Token['path'], t: number, spot: (i: number) => V3): { p: V3; slot: number; busy: number } => {
    let i = 0;
    while (i + 1 < path.length && t >= path[i + 1]![0]) i++;
    const to = path[i]!, from = path[i - 1] ?? to, u = i ? smooth(seg(t, to[0], to[0] + dur)) : 1, a = spot(from[1]), b = spot(to[1]);
    const side = Math.sin(Math.PI * u) * (i && from[1] !== to[1] ? 1 : 0), rise = b[1] >= a[1] ? 1 : -1;
    return { p: [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)], slot: to[1], busy: side * rise };
  };
  const pts = Array.from({ length: o.slots }, (_, i) => new THREE.Vector3(...treeAt(i)));
  return {
    g, X, treeAt, rowSpot, items,
    /** Middle of the front face, for `focus`. */
    face: (i: number): V3 => { const p = treeAt(i); return [p[0], p[1], p[2] + 1]; },
    render(t: number, look: TwinLook) {
      shelf.visible = t > rowAt - 0.8;
      shelf.position.set(0, lerp(-1, 0.5, smooth(seg(t, rowAt - 0.8, rowAt + 0.2))), 4.4);
      idx.forEach((m, i) => pop(m, t, rowAt + 0.4 + i * 0.07));
      pts.forEach((p, i) => { const q = treeAt(i); p.set(q[0], q[1] + Math.sin(t * 1.5 + i) * 0.05, q[2]); });
      rods.forEach((r, i) => { if (i) link(r, pts[(i - 1) >> 1]!, pts[i]!, i < look.size ? smooth(seg(t, o.at + 0.3 + i * 0.12, o.at + 0.9 + i * 0.12)) : 0); });
      items.forEach((it, n) => {
        const born = it.path[0]![0], gone = it.until ?? Infinity, a = move(it.path, t, treeAt), b = move(it.path, t, rowSpot);
        const p = outBack(seg(t, born, born + 0.5)) * (gone === Infinity ? 1 : 1 - smooth(seg(t, gone, gone + 0.5)));
        const tint = look.tint?.(n, a.slot);
        for (const [x, m, near] of [[it.up, a, 1.5], [it.low, b, 1.5]] as const) {
          x.mat.color.copy(col(it.h));
          if (tint) x.mat.color.lerp(col(tint[0]), tint[1]);
          x.g.visible = p > 0.01;
          x.g.scale.setScalar(Math.max(0.001, p));
          x.g.position.set(m.p[0], m.p[1] + (x === it.up ? Math.sin(t * 1.5 + a.slot) * 0.05 : Math.abs(m.busy) * 1.5 * (m.busy > 0 ? 1 : 0.2)), m.p[2] + m.busy * near);
        }
        // the row copy arrives with the shelf
        const q = seg(t, Math.max(born, rowAt + 0.2 + a.slot * 0.12), Math.max(born, rowAt + 0.2 + a.slot * 0.12) + 0.6);
        if (it.lowUntil !== undefined) { const f = 1 - smooth(seg(t, it.lowUntil, it.lowUntil + 0.5)); it.low.g.scale.multiplyScalar(Math.max(0.001, f)); if (f <= 0) it.low.g.visible = false; }
        if (q <= 0) it.low.g.visible = false;
        else if (q < 1 && born < rowAt) it.low.g.position.y += lerp(9, 0, bounce(q));
      });
    },
  };
}
