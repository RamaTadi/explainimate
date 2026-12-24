import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.percent-of-total',
  title: "Each category's share of total sales",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Each category's share of total sales", load: () => import('./chapters/01-walkthrough') }],
});
