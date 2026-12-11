import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.ab-sample-size',
  title: 'Sample size, power and effect size in A/B tests',
  assumes: 'A/B tests, p-values and power',
  chapters: [{ slug: 'how-many-users', title: 'How many users do we need?', load: () => import('./chapters/01-how-many-users') }],
});
