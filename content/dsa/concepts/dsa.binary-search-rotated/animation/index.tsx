import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.binary-search-rotated',
  title: 'Searching a rotated sorted array',
  assumes: 'Python 3; binary search',
  chapters: [{ slug: 'find-the-sorted-half', title: 'Find the sorted half', load: () => import('./chapters/01-find-the-sorted-half') }],
});
