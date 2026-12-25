import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.liskov-substitution',
  title: 'L: Liskov substitution',
  assumes: 'Python 3 classes and inheritance',
  chapters: [{ slug: 'square-meets-rectangle', title: 'Square meets Rectangle', load: () => import('./chapters/01-square-meets-rectangle') }],
});
