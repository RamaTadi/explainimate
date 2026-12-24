import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.weighted-average-rating',
  title: "Compute a weighted average rating per product",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'multiply-add-divide', title: "Compute a weighted average rating per product", load: () => import('./chapters/01-multiply-add-divide') }],
});
