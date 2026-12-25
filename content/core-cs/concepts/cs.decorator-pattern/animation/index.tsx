import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.decorator-pattern',
  title: 'Decorator',
  assumes: 'Python 3 classes',
  chapters: [{ slug: 'wrap-and-add', title: 'Wrap and add', load: () => import('./chapters/01-wrap-and-add') }],
});
