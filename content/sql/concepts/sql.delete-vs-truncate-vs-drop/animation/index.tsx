import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.delete-vs-truncate-vs-drop',
  title: 'DELETE vs TRUNCATE vs DROP',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'how-much-goes', title: 'Some rows, all rows, or the table', load: () => import('./chapters/01-how-much-goes') }],
});
