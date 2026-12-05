import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.in-between-like',
  title: 'IN, BETWEEN and LIKE',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'three-shortcut-gates', title: 'Three shortcut filters', load: () => import('./chapters/01-three-shortcut-gates') }],
});
