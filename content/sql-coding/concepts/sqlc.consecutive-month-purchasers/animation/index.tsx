import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.consecutive-month-purchasers',
  title: "Find customers who bought in two months in a row",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Find customers who bought in two months in a row", load: () => import('./chapters/01-walkthrough') }],
});
