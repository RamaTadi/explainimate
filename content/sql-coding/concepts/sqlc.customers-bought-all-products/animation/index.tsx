import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.customers-bought-all-products',
  title: "Find customers who bought every product",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'tick-every-product', title: "Find customers who bought every product", load: () => import('./chapters/01-tick-every-product') }],
});
