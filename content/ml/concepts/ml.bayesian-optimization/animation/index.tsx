import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.bayesian-optimization',
  title: 'Bayesian optimization for tuning',
  assumes: 'grid and random search',
  chapters: [{ slug: 'surrogate-guides-search', title: 'A surrogate guides the search', load: () => import('./chapters/01-surrogate-guides-search') }],
});
