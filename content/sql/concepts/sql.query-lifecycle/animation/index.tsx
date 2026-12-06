import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.query-lifecycle',
  title: 'Parse, plan, execute: the journey of a query',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'three-stations', title: 'Three stations between text and rows', load: () => import('./chapters/01-three-stations') }],
});
