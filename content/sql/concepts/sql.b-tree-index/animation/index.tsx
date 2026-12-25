import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.b-tree-index',
  title: 'How a B-tree index finds a row',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'root-to-leaf', title: 'Root to leaf, one choice per level', load: () => import('./chapters/01-root-to-leaf') }],
});
