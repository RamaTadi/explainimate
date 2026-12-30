import type { Film } from '../../types';
import { INTRO_CHAPTERS, INTRO_DURATION, INTRO_NOTES } from '../../intro-script';
import { Stage } from './Stage';

export const film: Film = {
  id: 'sketchbook',
  styleName: 'Sketchbook',
  styleBlurb: 'A warm paper notebook where every idea is drawn by hand as you watch, with a curious little box as your guide.',
  title: 'DSA, the big picture',
  duration: INTRO_DURATION,
  chapters: INTRO_CHAPTERS,
  notes: INTRO_NOTES,
  Stage,
};
