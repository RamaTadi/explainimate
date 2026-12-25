import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.selection-sort',
  title: 'Selection sort',
  assumes: 'arrays, in-place swaps; Python lists and loops',
  chapters: [{ slug: 'pick-the-minimum', title: 'Pick the minimum, swap it to the front', load: () => import('./chapters/01-pick-the-minimum') }],
});
