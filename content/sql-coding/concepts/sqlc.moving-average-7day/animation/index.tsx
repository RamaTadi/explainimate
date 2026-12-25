import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.moving-average-7day',
  title: "Compute a 7-day moving average of revenue per product",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'sliding-window', title: "Compute a 7-day moving average of revenue per product", load: () => import('./chapters/01-sliding-window') }],
});
