import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.date-spine-and-missing-rows',
  title: 'Filling missing dates/rows (date spine)',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'calendar-left-join', title: 'A calendar on the left, sales on the right', load: () => import('./chapters/01-calendar-left-join') }],
});
