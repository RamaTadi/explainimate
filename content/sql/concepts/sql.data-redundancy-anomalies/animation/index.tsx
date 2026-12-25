import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.data-redundancy-anomalies',
  title: 'Redundancy and insert/update/delete anomalies',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'one-big-table', title: 'One big table', load: () => import('./chapters/01-one-big-table') }],
});
