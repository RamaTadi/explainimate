import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.repeat-customers-not-this-month',
  title: "Find customers who ordered twice last quarter but not this month",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'two-counts-per-customer', title: "Find customers who ordered twice last quarter but not this month", load: () => import('./chapters/01-two-counts-per-customer') }],
});
