import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.casting-and-implicit-conversion',
  title: 'CAST and implicit conversion',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'changing-types', title: 'Changing a value\'s type', load: () => import('./chapters/01-changing-types') }],
});
