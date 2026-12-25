import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.scd-type-3',
  title: 'SCD Type 3 (previous-value column)',
  assumes: 'a star schema in a SQL warehouse',
  chapters: [{ slug: 'shift-into-previous', title: 'Shift into the previous column', load: () => import('./chapters/01-shift-into-previous') }],
});
