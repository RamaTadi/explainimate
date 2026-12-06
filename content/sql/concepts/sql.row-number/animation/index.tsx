import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.row-number',
  title: 'ROW_NUMBER',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'number-each-partition', title: 'Number the rows in each partition', load: () => import('./chapters/01-number-each-partition') }],
});
