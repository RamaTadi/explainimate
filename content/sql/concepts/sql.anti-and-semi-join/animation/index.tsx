import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.anti-and-semi-join',
  title: 'Anti-join and semi-join: find rows with no match / any match',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'match-or-no-match', title: 'Keep rows with a match, or without one', load: () => import('./chapters/01-match-or-no-match') }],
});
