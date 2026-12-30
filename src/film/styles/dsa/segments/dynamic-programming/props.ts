import * as THREE from 'three';
import { C, clamp, smooth } from '../../ease';
import { hop, type Kit, type V3 } from '../../kit';
import { flip } from '../../pieces';

/* Small clay props shared by the dynamic programming and bit segments. */

/** A clay sign whose lettering changes: `.show('calls 3')`. Origin is its centre. */
export function board(k: Kit, w: number, h: number, colour: string, words: readonly string[], textH = h * 0.8, textColour: string = C.cream) {
  const b = k.block(w, h, 1, colour), say = flip(k, words, textH, textColour, w * 0.88);
  say.g.position.z = 0.57;
  b.g.add(say.g);
  return { ...b, show: say.show };
}

/** A little clay climber. The origin is between its feet; it is about 2 high. */
export function climber(k: Kit, colour: string = C.rust) {
  const g = new THREE.Group();
  const body = k.lathe('climber', [[0.02, 0], [0.62, 0.06], [0.66, 0.4], [0.42, 1.05], [0.24, 1.35], [0.02, 1.4]], colour);
  const head = k.ball(0.46, C.blush);
  head.position.y = 1.62;
  g.add(body, head);
  for (const x of [-0.16, 0.16]) { const e = k.mesh(k.geo('eye', () => new THREE.SphereGeometry(0.065, 10, 8)), C.ink, false); e.position.set(x, 1.68, 0.43); g.add(e); }
  return g;
}

/** Places `o` on a hop through `stops`, one hop every `gap` seconds from `at`, each lasting `dur`. */
export function hopAlong(o: THREE.Object3D, t: number, stops: readonly V3[], times: readonly number[], dur: number, h: number) {
  let n = 0;
  while (n < times.length && t >= times[n]!) n++;
  if (n === 0) { o.position.set(...stops[0]!); return; }
  hop(o, stops[n - 1]!, stops[n]!, smooth(clamp((t - times[n - 1]!) / dur)), h);
}

export const vec = (p: V3) => new THREE.Vector3(...p);
