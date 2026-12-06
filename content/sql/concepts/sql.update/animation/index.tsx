import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.update',
  title: 'UPDATE (and the missing WHERE disaster)',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'set-and-where', title: 'SET the values, WHERE picks the rows', load: () => import('./chapters/01-set-and-where') }],
});
