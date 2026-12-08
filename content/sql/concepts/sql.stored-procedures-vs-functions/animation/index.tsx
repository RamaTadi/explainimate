import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.stored-procedures-vs-functions',
  title: 'Stored procedures and functions',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'value-vs-step', title: 'A value in a query vs a step you call', load: () => import('./chapters/01-value-vs-step') }],
});
