import type { FilmNote } from '../../types';
import { SEGMENTS } from './segments';

/* Global clock of the film, worked out from the light metas only: nothing heavy is loaded for it. */

let sum = 0;
/** Film second at which each segment starts. */
export const STARTS = SEGMENTS.map((s) => { const a = sum; sum += s.meta.duration; return a; });
export const DURATION = sum;
export const CHAPTERS = SEGMENTS.map((s, i) => ({ at: STARTS[i]!, label: s.meta.chapterLabel, id: s.meta.id }));
export const NOTES: FilmNote[] = SEGMENTS.flatMap((s, i) => s.meta.notes.map((n) => ({ ...n, at: n.at + STARTS[i]! })));

/** Which segment plays at film time t, and how far into it we are. */
export function locate(t: number) {
  let index = 0;
  while (index < STARTS.length - 1 && STARTS[index + 1]! <= t) index++;
  return { index, local: Math.max(0, t - STARTS[index]!) };
}
