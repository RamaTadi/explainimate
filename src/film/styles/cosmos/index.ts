import type { Film } from '../../types';
import { INTRO_CHAPTERS, INTRO_DURATION, INTRO_NOTES } from '../../intro-script';
import { Stage } from './Stage';

export const film: Film = {
  id: 'cosmos',
  styleName: 'Cosmos',
  styleBlurb: 'A 3D flight through deep space where memory is a ring of stations, arrays are planets in line and a hash map is a gravity well.',
  title: 'DSA, the big picture',
  duration: INTRO_DURATION,
  chapters: INTRO_CHAPTERS,
  notes: INTRO_NOTES,
  Stage,
};
