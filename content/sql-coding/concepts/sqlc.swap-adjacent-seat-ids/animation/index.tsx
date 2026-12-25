import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.swap-adjacent-seat-ids',
  title: "Swap the students in every pair of seats",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Swap the students in every pair of seats", load: () => import('./chapters/01-walkthrough') }],
});
