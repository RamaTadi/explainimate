import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.palindromic-expansion',
  title: 'Expand around centre (palindromes)',
  assumes: 'two pointers; Python strings, indexing and slicing',
  chapters: [{ slug: 'grow-from-the-middle', title: 'Grow from the middle', load: () => import('./chapters/01-grow-from-the-middle') }],
});
