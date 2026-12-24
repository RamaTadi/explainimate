import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.days-between-first-last-post',
  title: "Days between a user's first and last post in a year",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'min-max-gap', title: "Filter the year, then last minus first", load: () => import('./chapters/01-min-max-gap') }],
});
