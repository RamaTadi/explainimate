import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.error-analysis',
  title: 'Error analysis: what to try when a model underperforms',
  assumes: 'confusion matrix and learning curves',
  chapters: [{ slug: 'sort-the-mistakes', title: 'Sort the mistakes, fix the biggest pile', load: () => import('./chapters/01-sort-the-mistakes') }],
});
