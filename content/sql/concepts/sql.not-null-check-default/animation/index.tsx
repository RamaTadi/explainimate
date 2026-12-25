import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.not-null-check-default',
  title: 'NOT NULL, CHECK and DEFAULT',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'three-guards', title: 'Three guards on every insert', load: () => import('./chapters/01-three-guards') }],
});
