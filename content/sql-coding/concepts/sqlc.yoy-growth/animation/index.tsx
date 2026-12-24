import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.yoy-growth',
  title: "Compute year-over-year growth in spend per product",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'bring-last-year-over', title: "Compute year-over-year growth in spend per product", load: () => import('./chapters/01-bring-last-year-over') }],
});
