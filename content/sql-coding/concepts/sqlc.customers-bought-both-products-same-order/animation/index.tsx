import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.customers-bought-both-products-same-order',
  title: "Find customers who bought A and B in the same order",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'one-group-per-order', title: "One group per order", load: () => import('./chapters/01-one-group-per-order') }],
});
