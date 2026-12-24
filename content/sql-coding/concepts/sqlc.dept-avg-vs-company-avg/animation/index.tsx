import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.dept-avg-vs-company-avg',
  title: "Compare each department's average pay with the company average",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'two-window-averages', title: "Two averages on every row, then compare", load: () => import('./chapters/01-two-window-averages') }],
});
