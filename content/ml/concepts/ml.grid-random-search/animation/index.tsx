import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.grid-random-search',
  title: 'Grid vs random search and tuning',
  assumes: 'cross-validation and model parameters',
  chapters: [{ slug: 'grid-vs-random', title: 'Nine trials, two ways', load: () => import('./chapters/01-grid-vs-random') }],
});
