import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.unique-constraint',
  title: 'UNIQUE constraint',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'no-two-the-same', title: 'No two the same', load: () => import('./chapters/01-no-two-the-same') }],
});
