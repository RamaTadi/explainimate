import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.gradient-boosting',
  title: 'Gradient boosting',
  assumes: 'decision trees; boosting; gradient descent and the learning rate',
  chapters: [{ slug: 'fit-the-leftovers', title: 'Fit the leftovers', load: () => import('./chapters/01-fit-the-leftovers') }],
});
