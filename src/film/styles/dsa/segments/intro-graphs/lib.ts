import * as THREE from 'three';
import { C } from '../../ease';
import { col, type Kit } from '../../kit';

/* Small helpers shared by the graph segments (intro-graphs, matrix-dfs, matrix-bfs, adjacency-list). */

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), D = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);

/** Many graph edges in one draw call: `put(i, a, b, p, colour, thickness)`, then `flush()`. */
export function rods(k: Kit, n: number, r = 0.13) {
  const m = k.own(new THREE.InstancedMesh(k.geo(`rods${r}`, () => new THREE.CylinderGeometry(r, r, 1, 8)), k.mat('#ffffff'), n));
  (m.material as THREE.MeshStandardMaterial).emissiveIntensity = 0;
  m.castShadow = true;
  m.frustumCulled = false;
  return {
    m,
    put(i: number, a: THREE.Vector3, b: THREE.Vector3, p: number, tint: THREE.Color, fat = 1) {
      D.subVectors(b, a);
      const len = Math.max(D.length(), 0.001), on = p > 0.01;
      P.copy(a).addScaledVector(D, p / 2);
      Q.setFromUnitVectors(UP, D.divideScalar(len));
      m.setMatrixAt(i, M.compose(P, Q, S.set(on ? fat : 0.001, on ? len * p : 0.001, on ? fat : 0.001)));
      m.setColorAt(i, tint);
    },
    flush() { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; },
  };
}

/** A clay person: a turned body, a head and a name on the chest. Origin on the ground, about 3.4 high. */
export function pawn(k: Kit, name: string, color: string, ink: string = C.cream) {
  const g = new THREE.Group();
  const body = k.lathe('pawn', [[0, 0], [1.1, 0.02], [1.2, 0.3], [0.95, 1.1], [0.62, 1.9], [0.45, 2.15], [0, 2.2]], color);
  const head = k.ball(0.78, C.cream);
  head.position.y = 2.75;
  const eyes = [-0.26, 0.26].map((x) => { const e = k.mesh(k.geo('eye', () => new THREE.SphereGeometry(0.09, 10, 8)), C.ink, false); e.position.set(x, 2.85, 0.73); return e; });
  const l = k.text(name, name.length > 1 ? 1.15 : 1.5, ink);
  l.position.set(0, 0.95, 1.2);
  l.rotation.x = -0.28;
  g.add(body, head, ...eyes, l);
  return { g, mat: body.material, head };
}

/** Colour made fresh from a base and a tint: write it into `out`. */
export const mix = (out: THREE.Color, base: string, tint: string, p: number) => out.copy(col(base)).lerp(col(tint), p);
export const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
