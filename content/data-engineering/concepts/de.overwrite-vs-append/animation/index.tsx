import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.overwrite-vs-append',
  title: 'Overwrite vs append vs merge',
  assumes: 'Spark SQL on a date-partitioned table',
  chapters: [{ slug: 'rerun-three-ways', title: 'Rerun a load three ways', load: () => import('./chapters/01-rerun-three-ways') }],
});
