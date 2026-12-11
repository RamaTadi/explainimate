import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.ab-test-basics',
  title: 'A/B testing basics: control, treatment, randomization',
  assumes: 'p-values and significance',
  chapters: [{ slug: 'split-and-compare', title: 'Split at random, then compare', load: () => import('./chapters/01-split-and-compare') }],
});
