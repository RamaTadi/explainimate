import type { Film } from '../../types';
import { INTRO_CHAPTERS, INTRO_DURATION, INTRO_NOTES } from '../../intro-script';
import { Stage } from './Stage';

export const film: Film = {
  id: 'mixclay',
  styleName: 'Mix · Clay',
  styleBlurb: 'Hand-shaped clay blocks on a sandy tabletop, moved line by line by the Python running on a small monitor beside them.',
  title: 'DSA, the big picture',
  duration: INTRO_DURATION,
  chapters: INTRO_CHAPTERS,
  notes: INTRO_NOTES,
  Stage,
};
