import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.window-vs-group-by',
  title: 'Window function vs GROUP BY plus join',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'two-routes', title: 'Two routes to the same report', load: () => import('./chapters/01-two-routes') }],
});
