import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.gini-entropy',
  title: 'Gini impurity and entropy / information gain',
  assumes: 'decision trees',
  chapters: [{ slug: 'pick-the-purest-split', title: 'Pick the purest split', load: () => import('./chapters/01-pick-the-purest-split') }],
});
