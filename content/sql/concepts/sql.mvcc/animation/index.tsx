import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.mvcc',
  title: 'MVCC: readers do not block writers',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'row-versions', title: 'Every update writes a new version', load: () => import('./chapters/01-row-versions') }],
});
