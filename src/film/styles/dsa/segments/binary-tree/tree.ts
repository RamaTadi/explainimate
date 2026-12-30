import * as THREE from 'three';
import { C } from '../../ease';
import { col, link, type Clay, type Kit, type V3 } from '../../kit';
import { edge, node, type Tint } from '../../pieces';

/* A clay tree of balls and rods. Shared by the tree topics (binary-tree, binary-search-tree, bst-insert-remove, ...). */

export interface Spot { id: string; at: V3; up?: string; text?: string; color?: string; ink?: string; r?: number }
export interface TreeLook {
  /** Size of a ball, 0 = not there. Its rod grows with it unless `rod` says otherwise. */
  show: (id: string) => number;
  tint?: (id: string) => Tint | null;
  /** Moves a ball away from its spot (dx, dy, dz). */
  shift?: (id: string) => V3 | null;
  /** 0..1 of the rod from the parent to this node. */
  rod?: (id: string) => number;
  rodTint?: (id: string) => Tint | null;
  /** Other parent than the usual one, for trees that change shape. */
  up?: (id: string) => string | undefined;
}

export function clayTree(k: Kit, spots: readonly Spot[], o: { r?: number; rod?: number; rodColor?: string } = {}) {
  const g = new THREE.Group(), r = o.r ?? 1.05, wood = o.rodColor ?? C.cream;
  const all = spots.map((s) => {
    const color = s.color ?? C.teal, n = node(k, s.text ?? s.id, color, s.r ?? r, s.ink ?? C.cream);
    let rod: Clay | null = null;
    if (s.up !== undefined) { rod = edge(k, wood, o.rod ?? 0.15); g.add(rod); }
    g.add(n.g);
    return { ...s, ...n, color, rod };
  });
  const by = new Map(all.map((n) => [n.id, n]));
  const home = (id: string): V3 => by.get(id)?.at ?? [0, 0, 0];
  return {
    g, by, home,
    /** Where a ball is now (after the last render). */
    where: (id: string): THREE.Vector3 => by.get(id)!.g.position,
    render(t: number, look: TreeLook) {
      all.forEach((n, i) => {
        const s = look.show(n.id), d = look.shift?.(n.id), tint = look.tint?.(n.id);
        n.g.visible = s > 0.01;
        n.g.scale.setScalar(Math.max(0.001, s));
        n.g.position.set(n.at[0] + (d?.[0] ?? 0), n.at[1] + (d?.[1] ?? 0) + Math.sin(t * 1.6 + i * 0.8) * 0.06, n.at[2] + (d?.[2] ?? 0));
        n.mat.color.copy(col(n.color));
        if (tint) n.mat.color.lerp(col(tint[0]), Math.max(0, Math.min(1, tint[1])));
      });
      all.forEach((n) => {
        if (!n.rod) return;
        const up = by.get(look.up?.(n.id) ?? n.up!);
        const p = Math.max(0, Math.min(1, look.rod ? look.rod(n.id) : look.show(n.id))), tint = look.rodTint?.(n.id);
        if (!up || !up.g.visible) { n.rod.visible = false; return; }
        link(n.rod, up.g.position, n.g.position, p);
        n.rod.material.color.copy(col(wood));
        if (tint) n.rod.material.color.lerp(col(tint[0]), Math.max(0, Math.min(1, tint[1])));
      });
    },
  };
}
