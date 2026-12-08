import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.data-warehouse-basics',
  title: 'Data warehouse, data mart, data lake',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'where-analytics-data-lives', title: 'Where analytics data lives', load: () => import('./chapters/01-where-analytics-data-lives') }],
});
