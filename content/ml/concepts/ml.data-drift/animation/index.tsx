import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.data-drift',
  title: 'Data drift and concept drift',
  assumes: 'a deployed ML model',
  chapters: [{ slug: 'the-world-moves', title: 'The world moves, the model does not', load: () => import('./chapters/01-the-world-moves') }],
});
