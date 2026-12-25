import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.trips-cancellation-rate',
  title: "Daily cancellation rate without banned users",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Daily cancellation rate without banned users", load: () => import('./chapters/01-walkthrough') }],
});
