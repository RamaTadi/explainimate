/** What a scene is, and the small maths helpers scenes share. */
import type { SceneEvent } from './bus';
import type { Renderer, RGB } from './gl';

export interface Palette {
  light: boolean;
  canvas: RGB;
  /** Main object colour. */
  body: RGB;
  /** Second, quieter object colour. */
  deep: RGB;
  accent: RGB;
  shadow: RGB;
}
/** Where the page left room for the scene (see `.scene-slot`), in CSS pixels. */
export interface Frame {
  w: number;
  h: number;
  cx: number;
  cy: number;
  /** Half width and half height of the slot. */
  hw: number;
  hh: number;
}
export interface Camera {
  /** Screen point of the target, CSS pixels. */
  cx: number;
  cy: number;
  /** Pixels per world unit at the target. */
  px: number;
  dist: number;
  pitch: number;
  yaw: number;
  /** Fog start and end, as distance from the eye. */
  fog: [number, number];
}
export interface Shot {
  camera: Camera;
  /** The one moving orange light: position, strength, falloff. */
  point?: { pos: [number, number, number]; power: number; fall: number };
  /** Soft halo behind the scene around the point light: radius in px and strength. */
  glow?: { radius: number; power: number };
  /** Quiet level away from the slot, 0..1 (default 0.1). */
  floor?: number;
}
export interface FrameInfo {
  /** Scene clock in seconds. Runs slower once the page has settled and stops on focus. */
  t: number;
  /** Real seconds since the previous frame, for user-triggered motion. */
  dt: number;
  /** Entrance, 0 to 1, already eased. */
  enter: number;
  frame: Frame;
  pal: Palette;
}
export interface Scene {
  shot(i: FrameInfo): Shot;
  draw(i: FrameInfo): void;
  event?(e: SceneEvent, frame: Frame): void;
  /** True while a user-triggered animation is still moving. */
  busy?(): boolean;
}
export type SceneFactory = (r: Renderer) => Scene;
/** Clock value whose picture is used when motion is off. */
export const STILL_T = 6;

export type Quat = [number, number, number, number];
export const NOROT: Quat = [0, 0, 0, 1];
export const axisAngle = (x: number, y: number, z: number, a: number): Quat => {
  const s = Math.sin(a / 2);
  return [x * s, y * s, z * s, Math.cos(a / 2)];
};
export const qmul = (a: Quat, b: Quat): Quat => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
/** Rotation that turns +z to the unit direction d. */
export const faceTo = (dx: number, dy: number, dz: number): Quat => {
  if (dz < -0.9999) return [0, 1, 0, 0];
  const w = 1 + dz, l = Math.hypot(dy, dx, w);
  return [-dy / l, dx / l, 0, w / l];
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (x: number) => { x = clamp01(x); return x * x * (3 - 2 * x); };
export const mixRGB = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
/** Frame-rate independent easing towards a target. */
export const approach = (v: number, target: number, rate: number, dt: number) => target + (v - target) * Math.exp(-rate * dt);
/** Small seeded random generator: a scene must look the same on every visit. */
export const seeded = (s: number) => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Column-major view and projection matrices with the target pinned to (cx, cy). */
export function matrices(c: Camera, w: number, h: number) {
  const cp = Math.cos(c.pitch), sp = Math.sin(c.pitch), cy = Math.cos(c.yaw), sy = Math.sin(c.yaw);
  const view = new Float32Array([cy, sp * sy, -cp * sy, 0, 0, cp, sp, 0, sy, -sp * cy, cp * cy, 0, 0, 0, -c.dist, 1]);
  const f = c.px * c.dist, n = 0.1, far = 200;
  const proj = new Float32Array([(2 * f) / w, 0, 0, 0, 0, (2 * f) / h, 0, 0, 1 - (2 * c.cx) / w, (2 * c.cy) / h - 1, -(far + n) / (far - n), -1, 0, 0, (-2 * far * n) / (far - n), 0]);
  const eye: [number, number, number] = [-cp * sy * c.dist, sp * c.dist, cp * cy * c.dist];
  return { view, proj, eye };
}
export function project(c: Camera, p: readonly [number, number, number]): [number, number] {
  const { view: v } = matrices(c, 1, 1);
  const x = v[0]! * p[0] + v[4]! * p[1] + v[8]! * p[2], y = v[1]! * p[0] + v[5]! * p[1] + v[9]! * p[2], z = v[2]! * p[0] + v[6]! * p[1] + v[10]! * p[2] - c.dist;
  const k = (c.px * c.dist) / -z;
  return [c.cx + x * k, c.cy - y * k];
}
/** Where the ray through a screen point meets the floor y = 0. */
export function toFloor(c: Camera, sx: number, sy: number): [number, number] {
  const { view: v, eye } = matrices(c, 1, 1);
  const f = c.px * c.dist, a = (sx - c.cx) / f, b = -(sy - c.cy) / f;
  const dx = v[0]! * a + v[1]! * b - v[2]!, dy = v[4]! * a + v[5]! * b - v[6]!, dz = v[8]! * a + v[9]! * b - v[10]!;
  const k = dy < -0.01 ? -eye[1] / dy : 40;
  return [eye[0] + dx * k, eye[2] + dz * k];
}
