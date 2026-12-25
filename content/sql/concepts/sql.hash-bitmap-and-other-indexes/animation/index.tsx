import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.hash-bitmap-and-other-indexes',
  title: 'Hash, bitmap, full-text and partial indexes',
  assumes: 'standard SQL (PostgreSQL); bitmap indexes as in Oracle',
  chapters: [{ slug: 'beyond-the-b-tree', title: 'Beyond the B-tree', load: () => import('./chapters/01-beyond-the-b-tree') }],
});
