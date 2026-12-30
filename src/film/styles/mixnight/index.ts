import type { Film } from '../../types';
import { INTRO_CHAPTERS, INTRO_DURATION, INTRO_NOTES } from '../../intro-script';
import { Stage } from './Stage';

export const film: Film = {
  id: 'mixnight',
  styleName: 'Mix · Night ink',
  styleBlurb: 'Glowing marker-coloured 3D blocks edged in chalk on dark night paper, with the Python code running in a dock underneath.',
  title: 'DSA, the big picture',
  duration: INTRO_DURATION,
  chapters: INTRO_CHAPTERS,
  notes: INTRO_NOTES,
  Stage,
};
