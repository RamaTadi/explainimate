import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.what-is-a-transaction',
  title: 'Transactions: what they are and why',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'all-or-nothing', title: 'All or nothing', load: () => import('./chapters/01-all-or-nothing') }],
});
