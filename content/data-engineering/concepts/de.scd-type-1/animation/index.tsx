import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.scd-type-1',
  title: 'SCD Type 1 (overwrite)',
  assumes: 'a star schema in a SQL warehouse',
  chapters: [{ slug: 'overwrite-in-place', title: 'Overwrite in place', load: () => import('./chapters/01-overwrite-in-place') }],
});
