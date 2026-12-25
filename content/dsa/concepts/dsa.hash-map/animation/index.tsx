import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.hash-map',
  title: 'Hash map: how get/put achieve O(1)',
  assumes: 'hash functions and buckets; Python 3 dict for the code',
  chapters: [{ slug: 'jump-to-the-bucket', title: 'Jump to the bucket', load: () => import('./chapters/01-jump-to-the-bucket') }],
});
