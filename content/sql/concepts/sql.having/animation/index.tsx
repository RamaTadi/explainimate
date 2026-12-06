import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.having',
  title: 'HAVING: filtering groups',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'drop-whole-groups', title: 'A second filter, for whole groups', load: () => import('./chapters/01-drop-whole-groups') }],
});
