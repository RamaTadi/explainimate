import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.learning-rate',
  title: 'Learning rate and schedules',
  assumes: 'gradient descent on a simple loss; Python 3 for the code',
  chapters: [{ slug: 'three-step-sizes', title: 'Too small, about right, too big', load: () => import('./chapters/01-three-step-sizes') }],
});
