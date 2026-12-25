import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.vip-weekly-critical-tasks',
  title: "Flag VIP users: over 20 critical tasks in every week of the month",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'every-week-means-min', title: "Flag VIP users: over 20 critical tasks in every week of the month", load: () => import('./chapters/01-every-week-means-min') }],
});
