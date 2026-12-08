import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.isolation-levels',
  title: 'The four isolation levels',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'the-grid', title: 'Four levels, three anomalies', load: () => import('./chapters/01-the-grid') }],
});
