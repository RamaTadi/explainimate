import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.list-internals',
  title: "How a list works",
  assumes: 'Python 3',
  chapters: [{ slug: 'row-of-slots', title: "A growable row of slots", load: () => import('./chapters/01-row-of-slots') }],
});
