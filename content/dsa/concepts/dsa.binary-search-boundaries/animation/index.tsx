import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.binary-search-boundaries',
  title: 'First/last occurrence, lower/upper bound',
  assumes: 'Python 3; binary search',
  chapters: [{ slug: 'keep-going-after-a-match', title: 'Keep going after a match', load: () => import('./chapters/01-keep-going-after-a-match') }],
});
