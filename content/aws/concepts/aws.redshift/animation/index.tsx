import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.redshift',
  title: 'Redshift data warehouse',
  assumes: 'SQL and OLTP vs OLAP',
  chapters: [{ slug: 'leader-and-slices', title: 'A leader and many slices', load: () => import('./chapters/01-leader-and-slices') }],
});
