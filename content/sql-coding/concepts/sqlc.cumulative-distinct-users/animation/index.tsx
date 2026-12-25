import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.cumulative-distinct-users',
  title: "Running count of distinct users per day",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Running count of distinct users per day", load: () => import('./chapters/01-walkthrough') }],
});
