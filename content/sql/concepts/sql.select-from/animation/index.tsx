import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.select-from',
  title: 'SELECT, FROM and column aliases',
  assumes: 'standard SQL, e.g. PostgreSQL',
  chapters: [{ slug: 'pick-columns', title: 'Pick the columns you need', load: () => import('./chapters/01-pick-columns') }],
});
