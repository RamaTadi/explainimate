import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.schemas-and-users-permissions',
  title: 'Schemas, users, GRANT and REVOKE',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'doors-to-tables', title: 'Opening and closing doors to tables', load: () => import('./chapters/01-doors-to-tables') }],
});
