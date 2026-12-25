import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.memoization',
  title: 'Memoization: top-down with a cache',
  assumes: 'Python 3; recursion and hash maps',
  chapters: [{ slug: 'cache-the-answers', title: 'Save each answer, look it up next time', load: () => import('./chapters/01-cache-the-answers') }],
});
