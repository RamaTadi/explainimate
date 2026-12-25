import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.index-cost-tradeoff',
  title: 'Cost of indexes: why not index everything',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'every-index-is-a-write', title: 'Every index is another write', load: () => import('./chapters/01-every-index-is-a-write') }],
});
