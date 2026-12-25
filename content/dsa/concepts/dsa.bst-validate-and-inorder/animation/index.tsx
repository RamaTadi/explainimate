import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.bst-validate-and-inorder',
  title: 'BST inorder is sorted; validating a BST',
  assumes: 'Python 3; binary search trees and inorder traversal',
  chapters: [{ slug: 'sorted-and-bounded', title: 'Sorted and bounded', load: () => import('./chapters/01-sorted-and-bounded') }],
});
