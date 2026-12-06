import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.left-join',
  title: 'LEFT JOIN (and RIGHT JOIN as its mirror)',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'keep-every-left-row', title: 'Keep every left row', load: () => import('./chapters/01-keep-every-left-row') }],
});
