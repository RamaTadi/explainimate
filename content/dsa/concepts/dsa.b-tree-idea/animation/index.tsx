import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.b-tree-idea',
  title: 'B-trees: wide balanced trees for disks',
  assumes: 'binary search trees and why balance matters',
  chapters: [{ slug: 'wide-and-shallow', title: 'Wide and shallow', load: () => import('./chapters/01-wide-and-shallow') }],
});
