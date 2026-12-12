import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.sliding-window',
  title: 'Variable-size window: expand and shrink',
  assumes: 'Python 3; fixed-size sliding windows; hash sets; Big-O notation',
  chapters: [{ slug: 'expand-and-shrink', title: 'Expand and shrink', load: () => import('./chapters/01-expand-and-shrink') }],
});
