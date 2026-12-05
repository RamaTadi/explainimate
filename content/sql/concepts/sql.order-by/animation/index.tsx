import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.order-by',
  title: 'ORDER BY: sorting results',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'rows-reshuffle', title: 'Rows reshuffle by the sort key', load: () => import('./chapters/01-rows-reshuffle') }],
});
