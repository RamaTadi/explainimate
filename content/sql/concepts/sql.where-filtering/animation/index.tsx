import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.where-filtering',
  title: 'WHERE: filtering rows, with AND/OR/NOT',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'the-filter-gate', title: 'Only true rows pass the gate', load: () => import('./chapters/01-the-filter-gate') }],
});
