import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.date-time-functions',
  title: 'Date and time: extract, truncate, intervals',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'calendar-math', title: 'Doing arithmetic with dates', load: () => import('./chapters/01-calendar-math') }],
});
