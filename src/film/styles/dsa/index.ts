import type { Film } from '../../types';
import { Stage } from './Stage';
import { CHAPTERS, DURATION, NOTES } from './timeline';

export const film: Film = {
  id: 'dsa',
  styleName: 'Full film · Clay',
  styleBlurb: 'The whole tour, topic by topic: clay blocks on a sandy tabletop, moved line by line by the Python running beside them.',
  title: 'DSA, start to finish',
  duration: DURATION,
  chapters: CHAPTERS,
  notes: NOTES,
  Stage,
};
