import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.conformed-and-degenerate-dimensions',
  title: 'Conformed, degenerate and junk dimensions',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'shared-and-inside', title: 'Shared, kept inside, or bundled', load: () => import('./chapters/01-shared-and-inside') }],
});
