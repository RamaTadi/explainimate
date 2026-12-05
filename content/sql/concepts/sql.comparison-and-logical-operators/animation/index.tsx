import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.comparison-and-logical-operators',
  title: 'Comparison operators, AND/OR/NOT and precedence',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'and-before-or', title: 'AND is grouped before OR', load: () => import('./chapters/01-and-before-or') }],
});
