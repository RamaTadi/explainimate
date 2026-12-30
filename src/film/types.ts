import type { ComponentType } from 'react';

/** One tutorial-blog entry shown in the side panel. It is active from `at` until the next entry's `at`. */
export interface FilmNote {
  /** Start time in seconds. Entries must be sorted ascending; the first is at 0. */
  at: number;
  /** Short heading, e.g. "RAM is a long row of numbered boxes". */
  title: string;
  /** 1-3 short paragraphs of plain, beginner-friendly text. Define every term. Plain strings, no markdown. */
  body: string[];
  /** Optional: where this shows up in everyday digital life — makes the learner curious. */
  realWorld?: string;
}

export interface StageProps {
  /** Current film time in seconds. The stage MUST be a pure function of `t` (plus its own caches): seeking, pausing and scrubbing all just change `t`. */
  t: number;
  /** True while the film is playing (use it only to pause ambient loops, never to advance state). */
  playing: boolean;
  /** Pixel size of the stage box (16:9). */
  width: number;
  height: number;
  /** True if the user prefers reduced motion. */
  reducedMotion: boolean;
}

export interface Film {
  /** Matches the folder name under src/film/styles/. */
  id: string;
  /** Style name shown on the picker card, e.g. "Blueprint". */
  styleName: string;
  /** One sentence describing this visual take. */
  styleBlurb: string;
  title: string;
  /** Total length in seconds (the intros are 180). */
  duration: number;
  /** Named chapters for the scrubber: start times in seconds. */
  chapters: { at: number; label: string }[];
  notes: FilmNote[];
  /** The visual stage. Client component. Fills width x height. */
  Stage: ComponentType<StageProps>;
}
