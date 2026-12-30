import * as THREE from 'three';
import { C } from '../../ease';
import type { Kit } from '../../kit';

/* Little clay people, like pieces of a board game. */

const BODY: [number, number][] = [[0, 0], [0.8, 0], [0.86, 0.22], [0.5, 0.7], [0.34, 1.35], [0.5, 1.5], [0, 1.6]];

/** One person with a name on the front (`paper`: on a paper label at the feet). Origin at the feet. */
export function pawn(k: Kit, name: string, color: string, o: { nameH?: number; paper?: string } = {}) {
  const g = new THREE.Group(), body = k.lathe('pawn', BODY, color), head = k.ball(0.52, color), tag = o.paper ? k.tag(name, o.nameH ?? 1.2, o.paper) : k.tag(name, o.nameH ?? 1.45, undefined, C.cream);
  head.position.y = 1.95;
  if (o.paper) tag.position.set(0, 0.1, 1.6);
  else tag.position.set(0, 0.72, 0.8);
  g.add(body, head, tag);
  return { g, body, head, tag, paint: (c: THREE.Color) => { body.material.color.copy(c); head.material.color.copy(c); } };
}

/** A crowd without names, in two draw calls (plus ink). */
export function crowd(k: Kit, n: number) {
  const g = new THREE.Group();
  const bodies = k.mob(k.geo('crowd-body', () => new THREE.LatheGeometry(new THREE.SplineCurve(BODY.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(20), 24)), n);
  const heads = k.mob(k.geo('crowd-head', () => new THREE.SphereGeometry(0.52, 22, 16)), n);
  g.add(bodies.m, heads.m);
  return {
    g,
    put(i: number, x: number, y: number, z: number, s: number, tint: THREE.Color) { bodies.put(i, x, y, z, s, undefined, tint); heads.put(i, x, y + 1.95 * s, z, s, undefined, tint); },
    flush() { bodies.flush(); heads.flush(); },
  };
}
