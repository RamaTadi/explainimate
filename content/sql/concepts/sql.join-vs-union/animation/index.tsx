import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.join-vs-union',
  title: 'JOIN vs UNION',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'wider-or-taller', title: 'Wider, or taller', load: () => import('./chapters/01-wider-or-taller') }],
});
