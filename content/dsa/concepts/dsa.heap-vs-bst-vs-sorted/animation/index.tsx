import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.heap-vs-bst-vs-sorted',
  title: 'Heap vs BST vs sorted array',
  assumes: 'Python 3; heaps, binary search trees and binary search',
  chapters: [{ slug: 'same-data-three-ways', title: 'Same data, three structures', load: () => import('./chapters/01-same-data-three-ways') }],
});
