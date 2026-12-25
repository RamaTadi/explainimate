import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.acid-atomicity-consistency',
  title: 'Atomicity and consistency',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'undo-and-refuse', title: 'Undo the half-done, refuse the invalid', load: () => import('./chapters/01-undo-and-refuse') }],
});
