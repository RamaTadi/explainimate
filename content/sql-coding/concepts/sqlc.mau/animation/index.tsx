import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.mau',
  title: "Count monthly active users",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'month-then-distinct', title: "Count monthly active users", load: () => import('./chapters/01-month-then-distinct') }],
});
