import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.query-optimization-checklist',
  title: 'Slow-query checklist (select only needed columns, filter early, index, avoid N+1)',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'one-change-at-a-time', title: 'One change at a time', load: () => import('./chapters/01-one-change-at-a-time') }],
});
