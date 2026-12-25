import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.partition-by',
  title: 'PARTITION BY',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'restart-per-group', title: 'Restart in every partition', load: () => import('./chapters/01-restart-per-group') }],
});
