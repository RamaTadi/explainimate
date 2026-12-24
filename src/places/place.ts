/** What a place is made of. */
import type { SceneEvent } from '@/scene/bus';
import type { Kit, Mesh, Prog, Values } from './gpu';
import type { V3 } from './noise';

export interface Layer {
  prog: Prog;
  mesh: Mesh;
  vals?: Values;
  /** Not seen in the water. */
  unmirrored?: boolean;
}
export interface Light {
  /** Direction to the main light, unit length. */
  sun: V3;
  sunC: V3;
  zenith: V3;
  middle: V3;
  horizon: V3;
  /** Width of the light along the horizon, width of the halo, haze per metre, exposure. */
  air: [number, number, number, number];
}
export interface Shot {
  eye: V3;
  yaw: number;
  pitch: number;
  fov: number;
  /** How far down the screen the horizon sits, 0..1. */
  horizon: number;
}
export interface Place {
  light: Light;
  /** `wide` is true when the window is wider than tall. */
  shot(t: number, wide: boolean): Shot;
  sky: Layer;
  solid: Layer[];
  /** A flat mirror at height 0. */
  water?: Layer;
  /** Light added on top: stars, signals, sparks. */
  glow?: Layer[];
  /** Blended over the solid things, e.g. a river with soft banks. */
  sheer?: Layer;
  /** Per-frame values, worked out after the shot. `dt` is real seconds. */
  vals?(t: number, learned: number, dt: number): Values;
  /** `floor` turns a screen point into a point on the water. */
  event?(e: SceneEvent, floor: (x: number, y: number) => [number, number] | null): void;
  /** True while something the learner caused is still moving. */
  busy?(): boolean;
}
export type PlaceFactory = (k: Kit) => Place;
