import * as THREE from 'three';
import { C, outBack, seg } from '../../ease';
import { col, type Kit } from '../../kit';
import { flip } from '../../pieces';

/** Bits of n as text, padded to w places. */
export const bin = (n: number, w = 8) => n.toString(2).padStart(w, '0');

/** Colour, lift and size of one bit tile. */
export interface TileLook { bit: string; lift?: number; tint?: readonly [string, number]; on?: string; show?: number }

/** A row of w tiles that each show 0 or 1. Column 0 is the leftmost (the biggest place). Put `g` anywhere. */
export function bitTiles(k: Kit, w: number, o: { pitch?: number; h?: number } = {}) {
  const g = new THREE.Group(), P = o.pitch ?? 1.95, h = o.h ?? 1.75;
  const X = (c: number) => (c - (w - 1) / 2) * P;
  const mob = k.mob(k.rounded(P * 0.91, h, 1.2, 0.22), w), K = new THREE.Color();
  g.add(mob.m);
  const faces = Array.from({ length: w }, () => { const f = flip(k, ['0', '1'], h * 0.92); g.add(f.g); return f; });
  return {
    g, X,
    render(t: number, at: number, look: (c: number) => TileLook) {
      faces.forEach((f, c) => {
        const e = look(c), a = at + c * 0.07, s = (e.show ?? 1) * outBack(seg(t, a, a + 0.5)), lift = e.lift ?? 0;
        K.copy(col(e.bit === '1' ? e.on ?? C.ochre : C.cream));
        if (e.tint) K.lerp(col(e.tint[0]), e.tint[1]);
        mob.put(c, X(c), lift, 0, s, undefined, K);
        f.show(e.bit);
        f.g.visible = s > 0.6;
        f.g.position.set(X(c), lift, 0.66);
      });
      mob.flush();
    },
  };
}
