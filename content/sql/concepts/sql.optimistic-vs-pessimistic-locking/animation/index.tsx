import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.optimistic-vs-pessimistic-locking',
  title: 'Optimistic vs pessimistic locking',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'lock-first-or-check-later', title: 'Lock first, or check at write time', load: () => import('./chapters/01-lock-first-or-check-later') }],
});
