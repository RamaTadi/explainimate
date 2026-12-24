import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.customers-with-no-orders',
  title: "Find customers who never placed an order",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'keep-the-unmatched', title: "Find customers who never placed an order", load: () => import('./chapters/01-keep-the-unmatched') }],
});
