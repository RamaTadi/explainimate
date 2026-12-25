import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.intersect-except',
  title: "Find customers who ordered in both months, or only in January",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'two-lists', title: "Find customers who ordered in both months, or only in January", load: () => import('./chapters/01-two-lists') }],
});
