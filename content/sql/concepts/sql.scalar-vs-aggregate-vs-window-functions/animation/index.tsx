import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.scalar-vs-aggregate-vs-window-functions',
  title: 'Scalar vs aggregate vs window functions',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'three-kinds', title: 'Three kinds of function', load: () => import('./chapters/01-three-kinds') }],
});
