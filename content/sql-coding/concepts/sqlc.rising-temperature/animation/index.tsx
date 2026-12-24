import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.rising-temperature',
  title: "Find the days that were warmer than the day before",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Find the days that were warmer than the day before", load: () => import('./chapters/01-walkthrough') }],
});
