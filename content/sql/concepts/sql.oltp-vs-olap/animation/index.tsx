import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.oltp-vs-olap',
  title: 'OLTP vs OLAP',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'two-jobs', title: 'Two jobs, two shapes', load: () => import('./chapters/01-two-jobs') }],
});
