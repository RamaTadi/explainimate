import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.year-over-year-and-retention',
  title: 'Year-over-year change, cohorts and retention',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'compare-with-before', title: 'Compare each period with an earlier one', load: () => import('./chapters/01-compare-with-before') }],
});
