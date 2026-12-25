import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.multiple-comparisons',
  title: 'Multiple comparisons',
  assumes: 'p-values and A/B tests',
  chapters: [{ slug: 'twenty-metrics', title: 'Twenty metrics, one lucky winner', load: () => import('./chapters/01-twenty-metrics') }],
});
