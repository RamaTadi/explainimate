import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.employees-hired-per-month',
  title: "Count new hires per month, including months with none",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'months-first', title: "Count new hires per month, including months with none", load: () => import('./chapters/01-months-first') }],
});
