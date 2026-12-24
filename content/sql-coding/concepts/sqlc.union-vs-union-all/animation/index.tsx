import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.union-vs-union-all',
  title: "Combine names from two tables: UNION vs UNION ALL",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'stack-then-compare', title: "Combine names from two tables: UNION vs UNION ALL", load: () => import('./chapters/01-stack-then-compare') }],
});
