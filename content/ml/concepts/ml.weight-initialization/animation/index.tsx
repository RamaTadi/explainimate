import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.weight-initialization',
  title: 'Weight initialization (Xavier / He)',
  assumes: 'a deep neural network and the vanishing gradient problem',
  chapters: [{ slug: 'start-at-the-right-scale', title: 'Start at the right scale', load: () => import('./chapters/01-start-at-the-right-scale') }],
});
