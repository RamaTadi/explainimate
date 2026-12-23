import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.locality-and-cpu-cache',
  title: 'Locality of reference and CPU caches',
  assumes: 'A row-major 2D array, as in C or NumPy; a toy cache for the counts',
  chapters: [{ slug: 'row-vs-column', title: 'Row by row vs column by column', load: () => import('./chapters/01-row-vs-column') }],
});
