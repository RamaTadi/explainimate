import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.cursors',
  title: 'Cursors and set-based thinking',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'row-by-row-vs-set', title: 'Row by row vs one statement', load: () => import('./chapters/01-row-by-row-vs-set') }],
});
