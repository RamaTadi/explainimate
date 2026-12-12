import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.k-way-merge',
  title: 'Merging K sorted lists with a heap',
  assumes: 'Python 3; heaps (heapq) and merging two sorted lists',
  chapters: [{ slug: 'smallest-front-wins', title: 'The smallest front wins', load: () => import('./chapters/01-smallest-front-wins') }],
});
