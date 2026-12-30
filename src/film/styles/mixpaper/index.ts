import type { Film } from '../../types';
import { INTRO_CHAPTERS, INTRO_DURATION, INTRO_NOTES } from '../../intro-script';
import { Stage } from './Stage';

export const film: Film = {
  id: 'mixpaper',
  styleName: 'Mix · Paper',
  styleBlurb: 'Inked 3D blocks in marker colours on cream paper, acted out line by line by the Python in the notepad beside them.',
  title: 'DSA, the big picture',
  duration: INTRO_DURATION,
  chapters: INTRO_CHAPTERS,
  notes: INTRO_NOTES,
  Stage,
};
