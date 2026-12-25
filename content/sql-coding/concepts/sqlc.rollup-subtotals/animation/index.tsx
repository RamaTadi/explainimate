import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.rollup-subtotals',
  title: "Show sales with subtotals and a grand total",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Show sales with subtotals and a grand total", load: () => import('./chapters/01-walkthrough') }],
});
