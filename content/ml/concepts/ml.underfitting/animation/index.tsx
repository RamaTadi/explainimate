import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.underfitting',
  title: 'Underfitting',
  assumes: 'basic supervised learning',
  chapters: [{ slug: 'too-simple', title: 'Too simple to learn', load: () => import('./chapters/01-too-simple') }],
});
