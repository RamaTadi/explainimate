import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.tree-overfitting',
  title: 'Tree depth, pruning and overfitting',
  assumes: 'decision trees and overfitting',
  chapters: [{ slug: 'grow-then-prune', title: 'Grow, overfit, prune', load: () => import('./chapters/01-grow-then-prune') }],
});
