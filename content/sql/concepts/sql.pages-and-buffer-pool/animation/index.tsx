import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.pages-and-buffer-pool',
  title: 'Pages and the buffer pool',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'hit-or-miss', title: 'Hit in memory, miss to disk', load: () => import('./chapters/01-hit-or-miss') }],
});
