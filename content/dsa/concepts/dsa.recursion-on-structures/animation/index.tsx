import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.recursion-on-structures',
  title: 'Recursion on lists, arrays and strings',
  assumes: 'Python 3; base case and recursive case',
  chapters: [{ slug: 'shrink-the-input', title: 'Shrink the input', load: () => import('./chapters/01-shrink-the-input') }],
});
