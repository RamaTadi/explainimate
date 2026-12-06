import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.median-and-percentiles',
  title: 'Median and percentiles',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'the-middle-value', title: 'The middle value', load: () => import('./chapters/01-the-middle-value') }],
});
