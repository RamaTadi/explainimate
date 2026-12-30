import type * as THREE from 'three';
import { seg } from './ease';
import type { Kit, V3 } from './kit';
import { GAP, type Ctx, type Live } from './segment';

/** One set piece at its own stop on the tabletop. `update` sets every animated property from t alone; `focus` is the spot the running line acts on, local to `g`. */
export interface Beat { from: number; to: number; g: THREE.Group; update: (t: number) => void; focus: (t: number) => V3 | null }

/** The last entry of a [time, point] list that has started. */
export const track = (t: number, list: [number, V3 | null][]) => {
  let v: V3 | null = null;
  for (const [a, p] of list) if (t >= a) v = p;
  return v;
};

/** Puts beat n at stop n, shows it from 1.4 s before `from`, and sinks it into the sand as it ends. The last beat stays. */
export function playBeats(ctx: Ctx, make: ((k: Kit) => Beat)[]): Live {
  const beats = make.map((f, i) => {
    const b = f(ctx.kit);
    b.g.position.x = i * GAP;
    ctx.root.add(b.g);
    return b;
  });
  return {
    render(_, t) {
      beats.forEach((b, i) => {
        const sink = i === beats.length - 1 ? 0 : seg(t, b.to - 0.4, b.to + 0.8);
        b.g.visible = t > b.from - 1.4 && sink < 1;
        if (!b.g.visible) return;
        b.g.position.y = -(sink ** 2) * 14;
        b.update(t);
      });
    },
    focus(t) {
      const i = beats.findIndex((b) => t >= b.from && t < b.to - 0.4);
      const f = beats[i]?.focus(t);
      return f ? [f[0] + i * GAP, f[1], f[2]] : null;
    },
  };
}
