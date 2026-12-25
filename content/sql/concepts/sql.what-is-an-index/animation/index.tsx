import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.what-is-an-index',
  title: 'What an index is (the book index analogy)',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'jump-instead-of-scan', title: 'Jump to the row instead of reading them all', load: () => import('./chapters/01-jump-instead-of-scan') }],
});
