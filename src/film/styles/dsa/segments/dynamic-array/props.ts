import * as THREE from 'three';
import { bounce, C, lerp, seg } from '../../ease';
import { col, type Clay, type Kit } from '../../kit';
import { flip } from '../../pieces';

/* Small clay props shared by the segments dynamic-array, stacks, linked lists, queues and factorial. */

/** Height of something dropping in at time `a`. */
export const fall = (t: number, a: number, from: number, to: number, dur = 0.8) => lerp(from, to, bounce(seg(t, a, a + dur)));

/** Set a material to a mix of two palette colours. */
export const tint = (mat: THREE.MeshStandardMaterial, base: string, to: string, p: number) => { mat.color.copy(col(base)).lerp(col(to), p); };

/** A sign whose text changes. */
export function board(k: Kit, words: readonly string[], color: string, w = 6.2, h = 2.1, textColor: string = C.cream) {
  const b = k.block(w, h, 1.1, color), f = flip(k, words, h * 0.8, textColor, w * 0.88);
  f.g.position.z = 0.62;
  b.g.add(f.g);
  return { ...b, show: f.show };
}

const ringGeo = (k: Kit) => k.geo('cup', () => new THREE.TorusGeometry(0.8, 0.2, 10, 28).rotateX(Math.PI / 2));
/** An egg tray with `n` cups. Cup i sits at x = i * 2.2; the origin is the middle of cup 0, on the ground. */
export function tray(k: Kit, n: number, color: string, index = true) {
  const g = new THREE.Group();
  const slab = k.box(n * 2.2 + 0.3, 1.15, 2.7, color, 0.32);
  slab.position.set(((n - 1) * 2.2) / 2, 0.6, 0);
  g.add(slab);
  for (let i = 0; i < n; i++) {
    const cup: Clay = k.mesh(ringGeo(k), C.cream);
    cup.position.set(i * 2.2, 1.24, 0);
    g.add(cup);
    if (index) { const s = k.text(String(i), 1.1, C.cream); s.position.set(i * 2.2, 0.62, 1.42); g.add(s); }
  }
  return g;
}
/** Height of an egg resting in a tray. */
export const EGG_Y = 2.3;
/** A numbered egg: origin at its middle, the number faces front. */
export function egg(k: Kit, text: string, color: string = C.ochre, textColor: string = C.ink) {
  const g = new THREE.Group();
  const ball = k.mesh(k.geo('egg', () => new THREE.SphereGeometry(0.92, 32, 22).scale(1, 1.18, 1)), color);
  const s = k.text(text, 1.75, textColor);
  s.position.z = 0.98;
  g.add(ball, s);
  return { g, mat: ball.material };
}
