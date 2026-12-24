import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.closest-sat-scores',
  title: "Find the two students with the closest test scores",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Find the two students with the closest test scores", load: () => import('./chapters/01-walkthrough') }],
});
