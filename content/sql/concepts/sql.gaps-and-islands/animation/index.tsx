import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.gaps-and-islands',
  title: 'Gaps and islands (consecutive runs)',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'day-minus-row-number', title: 'Day minus row number marks each streak', load: () => import('./chapters/01-day-minus-row-number') }],
});
