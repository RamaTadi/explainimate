import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.product-pairs-bought-together',
  title: "Count how often two products are bought together",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'pairs-then-count', title: "Count how often two products are bought together", load: () => import('./chapters/01-pairs-then-count') }],
});
