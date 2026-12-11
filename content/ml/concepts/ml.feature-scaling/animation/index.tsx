import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.feature-scaling',
  title: 'Scaling: standardization, min-max and log transforms',
  assumes: 'mean and standard deviation; gradient descent as walking downhill on a loss map',
  chapters: [{ slug: 'round-the-bowl', title: 'Round the bowl', load: () => import('./chapters/01-round-the-bowl') }],
});
