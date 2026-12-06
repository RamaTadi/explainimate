import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.full-scan-vs-index-scan',
  title: 'Full table scan vs index scan',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'read-all-or-jump', title: 'Read every page, or jump to a few', load: () => import('./chapters/01-read-all-or-jump') }],
});
