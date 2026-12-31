import type { Film } from '../../types';
import { Stage } from './Stage';
import { CHAPTERS, DURATION, NOTES } from './timeline';

export const film: Film = {
  id: 'dsa',
  styleName: 'Data Structures & Algorithms (DSA)',
  styleBlurb: '36 topics from RAM to bit operations. Watch each idea move while the Python runs beside it, and pause anywhere to read the notes.',
  title: 'Data Structures & Algorithms, start to finish',
  duration: DURATION,
  chapters: CHAPTERS,
  notes: NOTES,
  Stage,
};
