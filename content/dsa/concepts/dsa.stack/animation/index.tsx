import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.stack',
  title: 'Stack: LIFO, push/pop/peek',
  assumes: 'Python 3; a dynamic array (Python list)',
  chapters: [{ slug: 'last-in-first-out', title: 'Last in, first out', load: () => import('./chapters/01-last-in-first-out') }],
});
