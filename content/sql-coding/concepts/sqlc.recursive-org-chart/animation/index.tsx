import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.recursive-org-chart',
  title: "List everyone under a manager in an org chart",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'level-by-level', title: "List everyone under a manager in an org chart", load: () => import('./chapters/01-level-by-level') }],
});
