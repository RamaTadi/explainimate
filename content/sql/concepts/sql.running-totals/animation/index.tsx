import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.running-totals',
  title: 'Running totals and cumulative aggregates',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'total-so-far', title: 'The total so far', load: () => import('./chapters/01-total-so-far') }],
});
