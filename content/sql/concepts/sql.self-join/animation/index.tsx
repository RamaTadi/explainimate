import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.self-join',
  title: 'Self join (employee-manager)',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'one-table-two-roles', title: 'One table, two roles', load: () => import('./chapters/01-one-table-two-roles') }],
});
