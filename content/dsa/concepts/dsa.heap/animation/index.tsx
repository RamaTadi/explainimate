import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.heap',
  title: 'Heap: a complete tree stored in an array',
  assumes: 'Python 3; heapq module; binary trees and arrays',
  chapters: [{ slug: 'tree-in-an-array', title: 'A tree inside an array', load: () => import('./chapters/01-tree-in-an-array') }],
});
