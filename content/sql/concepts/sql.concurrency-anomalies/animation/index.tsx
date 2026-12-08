import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.concurrency-anomalies',
  title: 'Dirty, non-repeatable and phantom reads; lost update',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'four-anomalies', title: 'Four ways transactions interfere', load: () => import('./chapters/01-four-anomalies') }],
});
