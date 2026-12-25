import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.ntile-percent-rank',
  title: 'NTILE, PERCENT_RANK and CUME_DIST',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'buckets-and-positions', title: 'Buckets and positions', load: () => import('./chapters/01-buckets-and-positions') }],
});
