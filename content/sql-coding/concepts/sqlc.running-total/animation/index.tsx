import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.running-total',
  title: "Calculate a running total",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'growing-sum', title: "A sum that grows row by row", load: () => import('./chapters/01-growing-sum') }],
});
