import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.statistics-and-planner',
  title: 'Table statistics and why plans go wrong',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'stale-statistics', title: 'A plan built on stale statistics', load: () => import('./chapters/01-stale-statistics') }],
});
