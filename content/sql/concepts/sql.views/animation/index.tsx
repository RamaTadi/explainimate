import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.views',
  title: 'Views and materialized views',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'saved-query-vs-snapshot', title: 'A saved query vs a saved result', load: () => import('./chapters/01-saved-query-vs-snapshot') }],
});
