import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.fill-missing-dates',
  title: "Daily sales per store, with 0 for empty days",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Daily sales per store, with 0 for empty days", load: () => import('./chapters/01-walkthrough') }],
});
