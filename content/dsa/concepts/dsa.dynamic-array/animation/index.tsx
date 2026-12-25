import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.dynamic-array',
  title: 'Dynamic arrays: resizing by doubling',
  assumes: 'what an array is; Python 3 for the code',
  chapters: [{ slug: 'grow-by-doubling', title: 'Grow by doubling', load: () => import('./chapters/01-grow-by-doubling') }],
});
