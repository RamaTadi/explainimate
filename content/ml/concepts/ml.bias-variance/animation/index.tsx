import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.bias-variance',
  title: 'Bias, variance and model complexity',
  assumes: 'basic supervised learning',
  chapters: [{ slug: 'darts-and-the-u', title: 'Darts and the U-curve', load: () => import('./chapters/01-darts-and-the-u') }],
});
