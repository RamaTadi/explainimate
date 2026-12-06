import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.create-alter-table',
  title: 'CREATE, ALTER and DROP TABLE',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'define-change-remove', title: 'Define, change, remove a table', load: () => import('./chapters/01-define-change-remove') }],
});
