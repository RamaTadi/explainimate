import type * as THREE from 'three';
import type { FilmNote } from '../../types';
import type { Kit, V3 } from './kit';

/* The contract of one topic. Every time in a segment is LOCAL: 0 is the start of the segment, `duration` its end. */

/** The light half (segments/<id>/meta.ts): loaded up front, so it must not import three.js or the scene. */
export interface SegmentMeta {
  id: string;
  /** Written big on the opening poster; keep every word under about 10 letters. */
  title: string;
  /** Small line under the poster title, at most about 34 characters. */
  tagline: string;
  /** Name on the scrubber. */
  chapterLabel: string;
  /** Seconds, normally 150-210. */
  duration: number;
  /** Tutorial-blog entries. The first is at 0. */
  notes: FilmNote[];
}

export type Watch = [name: string, value: string][];
/** At `at`, code line `line` (1-based) runs. Line 0 means the console: `in` is typed there. `out` is printed. `watch` replaces the variable chips. */
export interface Step { at: number; line: number; out?: string; in?: string; watch?: Watch }
/** One file on the monitor. A segment may show several, one after the other (`to` of one = `from` of the next). */
export interface Program {
  from: number; to: number; file: string; code: string[];
  /** Lines a..b (1-based) are typed during [from, to]. */
  typing: { from: number; to: number; a: number; b: number }[];
  steps: Step[];
}
/** Text shown from `from` to `to`. "[r:text]" colours a run: t teal, o ochre, p plum, s sage, r rust. */
export type Cue = [from: number, to: number, text: string];
/** Camera script: time, stop number, look-at point (local to the stop), azimuth and elevation in degrees, distance.
 *  `phone` multiplies the distance on small screens (default 0.94): use about 1.15 for tall pictures, since the title and note cover more there. */
export type Shot = [t: number, stop: number, x: number, y: number, z: number, az: number, el: number, dist: number, phone?: number];

export interface Ctx {
  /** Makes (and later frees) every mesh, material and label of this segment. */
  kit: Kit;
  /** Add your objects here. Stop 0 is at x = 0, stop n at x = n * GAP. */
  root: THREE.Group;
}
export interface Live {
  /** Sets EVERY animated property from t alone; called with any t in any order. */
  render: (ctx: Ctx, t: number) => void;
  /** Where the thread from the running code line should land (in root coordinates), or null for no thread. */
  focus?: (t: number) => V3 | null;
}
/** The heavy half (segments/<id>/scene.ts): `export const scene: SegmentScene`. */
export interface SegmentScene {
  program: Program[];
  /** Pinned heading at the top. */
  titles: Cue[];
  /** Sticky note at the bottom: the narration. */
  captions: Cue[];
  shots: Shot[];
  build: (ctx: Ctx) => Live;
}

/** Distance between two stops on the tabletop. */
export const GAP = 58;

export interface SegmentEntry { meta: SegmentMeta; load: () => Promise<{ scene: SegmentScene }> }
