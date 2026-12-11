import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.feature-importance',
  title: 'Feature importance (impurity, permutation)',
  assumes: 'random forests',
  chapters: [{ slug: 'shuffle-and-watch', title: 'Shuffle a column, watch the score', load: () => import('./chapters/01-shuffle-and-watch') }],
});
