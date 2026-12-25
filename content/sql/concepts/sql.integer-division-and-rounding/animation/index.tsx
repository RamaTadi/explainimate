import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.integer-division-and-rounding',
  title: 'Integer division, ROUND and DECIMAL precision',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'where-the-fraction-goes', title: 'Where the fraction goes', load: () => import('./chapters/01-where-the-fraction-goes') }],
});
