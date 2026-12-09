import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.roc-curve',
  title: 'ROC curve, AUC and the PR curve',
  assumes: 'a binary classifier that outputs scores between 0 and 1',
  chapters: [{ slug: 'sweep-the-threshold', title: 'Sweep every threshold, measure the area', load: () => import('./chapters/01-sweep-the-threshold') }],
});
