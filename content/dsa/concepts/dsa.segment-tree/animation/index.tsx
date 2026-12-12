import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.segment-tree',
  title: 'Segment tree',
  assumes: 'Python 3; binary trees and prefix sums',
  chapters: [{ slug: 'sums-of-blocks', title: 'Sums of blocks', load: () => import('./chapters/01-sums-of-blocks') }],
});
