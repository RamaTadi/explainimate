import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.daily-amount-last-7-days-utc',
  title: "Total order amount per day for the last 7 days",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'calendar-days', title: "Total order amount per day for the last 7 days", load: () => import('./chapters/01-calendar-days') }],
});
