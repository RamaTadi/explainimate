import type { Film } from '../../types';
import { Stage } from './Stage';

// PLACEHOLDER — replaced by the city style author.
export const film: Film = {
  id: 'city', styleName: 'City', styleBlurb: 'Coming soon.', title: 'DSA, the big picture', duration: 180,
  chapters: [{ at: 0, label: 'Intro' }],
  notes: [{ at: 0, title: 'Placeholder', body: ['Coming soon.'] }],
  Stage,
};
