import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.returning-and-affected-rows',
  title: 'RETURNING and checking affected rows',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'what-changed', title: 'Which rows changed, and how many', load: () => import('./chapters/01-what-changed') }],
});
