import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.case-expression',
  title: 'CASE WHEN',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'the-if-else-ladder', title: 'Each row walks the ladder', load: () => import('./chapters/01-the-if-else-ladder') }],
});
