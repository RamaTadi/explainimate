import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.pareto-products-80-percent',
  title: "Find the top products that make up 80% of sales",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Find the top products that make up 80% of sales", load: () => import('./chapters/01-walkthrough') }],
});
