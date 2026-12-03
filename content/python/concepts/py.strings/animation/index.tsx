import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.strings',
  title: "Strings and indexing",
  assumes: 'Python 3',
  chapters: [{ slug: 'indexing', title: "Characters in numbered slots", load: () => import('./chapters/01-indexing') }],
});
