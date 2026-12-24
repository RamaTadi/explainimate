import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.highest-salary-per-dept',
  title: "Find the top earner in each department",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'max-then-join', title: "Find each maximum, then find who earns it", load: () => import('./chapters/01-max-then-join') }],
});
