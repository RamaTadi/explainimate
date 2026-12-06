import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.top-n-per-group',
  title: 'Top-N per group',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'number-then-filter', title: 'Number inside each group, then filter', load: () => import('./chapters/01-number-then-filter') }],
});
