import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.bubble-sort',
  title: 'Bubble sort',
  assumes: 'arrays, in-place swaps; Python lists and loops',
  chapters: [{ slug: 'neighbours-swap', title: 'Neighbours swap, the largest bubbles up', load: () => import('./chapters/01-neighbours-swap') }],
});
