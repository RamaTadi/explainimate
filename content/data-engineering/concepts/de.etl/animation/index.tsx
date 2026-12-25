import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.etl',
  title: 'ETL: extract, transform, load',
  assumes: 'Python 3 and a SQL data warehouse',
  chapters: [{ slug: 'three-steps', title: 'Extract, transform, load', load: () => import('./chapters/01-three-steps') }],
});
