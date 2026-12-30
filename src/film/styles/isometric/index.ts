import type { Film } from '../../types';
import { Stage } from './Stage';

// PLACEHOLDER — replaced by the isometric style author.
export const film: Film = {
  id: 'isometric', styleName: 'Isometric', styleBlurb: 'Coming soon.', title: 'DSA, the big picture', duration: 180,
  chapters: [{ at: 0, label: 'Intro' }],
  notes: [{ at: 0, title: 'Placeholder', body: ['Coming soon.'] }],
  Stage,
};
