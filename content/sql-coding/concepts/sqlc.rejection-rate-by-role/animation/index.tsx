import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.rejection-rate-by-role',
  title: "Compute the rejection rate for each role",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Compute the rejection rate for each role", load: () => import('./chapters/01-walkthrough') }],
});
