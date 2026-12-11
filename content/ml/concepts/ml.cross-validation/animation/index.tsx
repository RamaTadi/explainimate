import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.cross-validation',
  title: 'k-fold cross-validation',
  assumes: 'training, validation and test sets',
  chapters: [{ slug: 'every-fold-takes-a-turn', title: 'Every fold takes a turn', load: () => import('./chapters/01-every-fold-takes-a-turn') }],
});
