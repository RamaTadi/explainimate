import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.distinct',
  title: 'DISTINCT: removing duplicate rows',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'duplicates-merge', title: 'Duplicate rows merge into one', load: () => import('./chapters/01-duplicates-merge') }],
});
