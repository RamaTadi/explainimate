import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.group-by-multiple-columns',
  title: 'Grouping by several columns and expressions',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'one-group-per-combination', title: 'One group per combination', load: () => import('./chapters/01-one-group-per-combination') }],
});
