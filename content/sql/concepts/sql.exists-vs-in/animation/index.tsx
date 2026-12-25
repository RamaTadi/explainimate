import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.exists-vs-in',
  title: 'EXISTS vs IN',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'list-or-any-row', title: 'A list, or "is there any row?"', load: () => import('./chapters/01-list-or-any-row') }],
});
