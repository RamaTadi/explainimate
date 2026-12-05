import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.limit-offset',
  title: 'LIMIT/TOP/OFFSET',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'a-window-on-the-rows', title: 'A window over the sorted rows', load: () => import('./chapters/01-a-window-on-the-rows') }],
});
