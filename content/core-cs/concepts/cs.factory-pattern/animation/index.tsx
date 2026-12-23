import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.factory-pattern',
  title: 'Factory',
  assumes: 'Python 3 classes',
  chapters: [{ slug: 'one-place-decides', title: 'One place decides', load: () => import('./chapters/01-one-place-decides') }],
});
