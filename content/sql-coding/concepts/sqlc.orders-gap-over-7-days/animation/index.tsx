import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.orders-gap-over-7-days',
  title: "Find orders placed more than 7 days after the customer's previous order",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Find orders placed more than 7 days after the customer's previous order", load: () => import('./chapters/01-walkthrough') }],
});
