import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.rank-vs-dense-rank',
  title: 'RANK vs DENSE_RANK vs ROW_NUMBER (Nth highest)',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'three-ways-with-ties', title: 'Three ways to number ties', load: () => import('./chapters/01-three-ways-with-ties') }],
});
