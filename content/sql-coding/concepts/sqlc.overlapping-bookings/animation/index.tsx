import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.overlapping-bookings',
  title: "Find bookings of the same room that overlap",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'two-range-tests', title: "Find bookings of the same room that overlap", load: () => import('./chapters/01-two-range-tests') }],
});
