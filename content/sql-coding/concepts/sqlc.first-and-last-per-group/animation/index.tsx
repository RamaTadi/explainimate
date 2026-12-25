import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.first-and-last-per-group',
  title: "First and last order amount of each customer",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "First and last order amount of each customer", load: () => import('./chapters/01-walkthrough') }],
});
