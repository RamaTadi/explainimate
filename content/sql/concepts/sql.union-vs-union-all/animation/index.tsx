import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.union-vs-union-all',
  title: 'UNION and UNION ALL',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'stack-the-results', title: 'Stack two results', load: () => import('./chapters/01-stack-the-results') }],
});
