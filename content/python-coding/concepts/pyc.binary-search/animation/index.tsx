import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.binary-search',
  title: "Binary search in a sorted list",
  assumes: 'Python 3',
  chapters: [{ slug: 'halve-the-range', title: "Binary search in a sorted list", load: () => import('./chapters/01-halve-the-range') }],
});
