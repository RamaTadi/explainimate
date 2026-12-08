import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.slowly-changing-dimensions',
  title: 'SCD Types 1, 2 and 3',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'customer-moves', title: 'A customer moves city', load: () => import('./chapters/01-customer-moves') }],
});
