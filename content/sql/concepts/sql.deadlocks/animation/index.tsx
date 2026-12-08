import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.deadlocks',
  title: 'Deadlocks: how they form and how to avoid',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'cycle-of-waits', title: 'A cycle of waits', load: () => import('./chapters/01-cycle-of-waits') }],
});
