import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.full-outer-join',
  title: 'FULL OUTER JOIN',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'keep-both-sides', title: 'Keep the loners from both sides', load: () => import('./chapters/01-keep-both-sides') }],
});
