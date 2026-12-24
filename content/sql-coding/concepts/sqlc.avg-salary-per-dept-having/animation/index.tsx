import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.avg-salary-per-dept-having',
  title: "Average salary per department for earlier hires, above a limit",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'filter-average-filter', title: "Average salary per department for earlier hires, above a limit", load: () => import('./chapters/01-filter-average-filter') }],
});
