import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.gap-missing-weekdays',
  title: "Find weekdays with no trades",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Find weekdays with no trades", load: () => import('./chapters/01-walkthrough') }],
});
