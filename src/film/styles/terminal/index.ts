import { INTRO_CHAPTERS, INTRO_DURATION, INTRO_NOTES } from '../../intro-script';
import type { Film } from '../../types';
import { Stage } from './Stage';

export const film: Film = {
  id: 'terminal',
  styleName: 'Terminal',
  styleBlurb: 'Real Python types itself out, runs line by line, and a live memory inspector shows what every line does.',
  title: 'DSA, the big picture',
  duration: INTRO_DURATION,
  chapters: INTRO_CHAPTERS,
  notes: INTRO_NOTES,
  Stage,
};
