import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.window-functions-intro',
  title: 'Window functions: OVER()',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'keep-every-row', title: 'Keep every row', load: () => import('./chapters/01-keep-every-row') }],
});
