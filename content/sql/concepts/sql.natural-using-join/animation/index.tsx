import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.natural-using-join',
  title: 'NATURAL JOIN and USING (and why NATURAL is risky)',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'three-ways-to-match', title: 'ON, USING and NATURAL', load: () => import('./chapters/01-three-ways-to-match') }],
});
