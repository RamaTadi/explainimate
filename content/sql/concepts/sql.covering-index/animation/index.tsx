import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.covering-index',
  title: 'Covering indexes and index-only scans',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'never-visit-the-table', title: 'Answered from the index alone', load: () => import('./chapters/01-never-visit-the-table') }],
});
