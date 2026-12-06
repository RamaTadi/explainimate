import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.where-vs-group-by',
  title: 'WHERE vs GROUP BY vs HAVING: filter rows, form groups, filter groups',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'rows-groups-groups', title: 'Filter rows, form groups, filter groups', load: () => import('./chapters/01-rows-groups-groups') }],
});
