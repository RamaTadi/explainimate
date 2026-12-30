import type { Film } from '../../types';
import { INTRO_CHAPTERS, INTRO_DURATION, INTRO_NOTES } from '../../intro-script';
import { Stage } from './Stage';

export const film: Film = {
  id: 'isometric',
  styleName: 'Isometric 3D',
  styleBlurb: 'A tabletop world of soft, matte 3D blocks, with a slow camera gliding from one idea to the next.',
  title: 'DSA, the big picture',
  duration: INTRO_DURATION,
  chapters: INTRO_CHAPTERS,
  notes: INTRO_NOTES,
  Stage,
};
