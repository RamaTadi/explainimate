import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.auto-increment-and-uuid',
  title: 'Auto-increment IDs vs UUIDs (and sequences)',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'counter-or-random', title: 'A counter or a random id', load: () => import('./chapters/01-counter-or-random') }],
});
