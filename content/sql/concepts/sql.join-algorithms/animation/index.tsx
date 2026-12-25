import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.join-algorithms',
  title: 'Nested loop, hash and merge joins',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'three-ways-to-join', title: 'Three ways to run a join', load: () => import('./chapters/01-three-ways-to-join') }],
});
