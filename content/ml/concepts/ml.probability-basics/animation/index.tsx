import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.probability-basics',
  title: 'Probability basics',
  assumes: 'school arithmetic with fractions; Python 3 for the code',
  chapters: [{ slug: 'long-run-frequency', title: 'How often, in the long run', load: () => import('./chapters/01-long-run-frequency') }],
});
