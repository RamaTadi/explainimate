import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.dp-lis-nlogn',
  title: 'LIS in O(n log n) with binary search',
  assumes: 'Python 3; longest increasing subsequence in O(n²); binary search',
  chapters: [{ slug: 'smallest-tails', title: 'Smallest tails', load: () => import('./chapters/01-smallest-tails') }],
});
