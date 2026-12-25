import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.top3-salaries-per-dept',
  title: "Find the top 3 salaries in each department",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'rank-then-filter', title: "Rank inside each department, then filter", load: () => import('./chapters/01-rank-then-filter') }],
});
