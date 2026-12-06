import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.intersect-except',
  title: 'INTERSECT and EXCEPT',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'overlap-and-leftovers', title: 'The overlap, and the leftovers', load: () => import('./chapters/01-overlap-and-leftovers') }],
});
