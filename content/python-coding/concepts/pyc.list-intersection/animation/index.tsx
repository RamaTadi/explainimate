import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.list-intersection',
  title: "Find the common elements of two lists",
  assumes: 'Python 3',
  chapters: [{ slug: 'take-each-match-once', title: "Find the common elements of two lists", load: () => import('./chapters/01-take-each-match-once') }],
});
