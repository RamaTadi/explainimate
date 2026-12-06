import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.inner-join',
  title: 'INNER JOIN',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'only-matched-pairs', title: 'Only matched pairs survive', load: () => import('./chapters/01-only-matched-pairs') }],
});
