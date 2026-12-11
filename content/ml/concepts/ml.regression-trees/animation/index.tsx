import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.regression-trees',
  title: 'Regression trees',
  assumes: 'decision trees',
  chapters: [{ slug: 'staircase', title: 'A staircase of averages', load: () => import('./chapters/01-staircase') }],
});
