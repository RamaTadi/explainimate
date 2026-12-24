import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.where-vs-on-left-join',
  title: "Count paid orders per customer, keeping customers with zero",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Count paid orders per customer, keeping customers with zero", load: () => import('./chapters/01-walkthrough') }],
});
