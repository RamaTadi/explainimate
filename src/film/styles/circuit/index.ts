import type { Film } from '../../types';
import { INTRO_CHAPTERS, INTRO_DURATION, INTRO_NOTES } from '../../intro-script';
import { Stage } from './Stage';

export const film: Film = {
  id: 'circuit',
  styleName: 'Circuit',
  styleBlurb: 'A living machine: one glowing circuit board where light pulses carry every idea from chip to chip.',
  title: 'DSA, the big picture',
  duration: INTRO_DURATION,
  chapters: INTRO_CHAPTERS,
  notes: INTRO_NOTES,
  Stage,
};
