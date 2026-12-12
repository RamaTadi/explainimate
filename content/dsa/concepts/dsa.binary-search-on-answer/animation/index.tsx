import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.binary-search-on-answer',
  title: 'Binary search on the answer',
  assumes: 'Python 3; binary search and boundary searches',
  chapters: [{ slug: 'search-the-speeds', title: 'Search the speeds', load: () => import('./chapters/01-search-the-speeds') }],
});
