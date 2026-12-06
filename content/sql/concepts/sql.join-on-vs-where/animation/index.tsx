import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.join-on-vs-where',
  title: 'ON vs WHERE in outer joins',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'where-undoes-left-join', title: 'A WHERE that undoes the LEFT JOIN', load: () => import('./chapters/01-where-undoes-left-join') }],
});
