import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.cross-join',
  title: 'CROSS JOIN and the Cartesian product',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'every-combination', title: 'Every row with every row', load: () => import('./chapters/01-every-combination') }],
});
