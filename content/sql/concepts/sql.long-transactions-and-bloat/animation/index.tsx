import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.long-transactions-and-bloat',
  title: 'Long transactions, dead rows and vacuum',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'dead-rows-pile-up', title: 'How one open transaction makes a table grow', load: () => import('./chapters/01-dead-rows-pile-up') }],
});
