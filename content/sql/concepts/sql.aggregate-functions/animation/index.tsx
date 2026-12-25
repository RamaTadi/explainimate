import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.aggregate-functions',
  title: 'COUNT, SUM, AVG, MIN, MAX',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'many-rows-one-value', title: 'Many rows in, one value out', load: () => import('./chapters/01-many-rows-one-value') }],
});
