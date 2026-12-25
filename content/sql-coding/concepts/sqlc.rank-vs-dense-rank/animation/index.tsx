import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.rank-vs-dense-rank',
  title: "Rank salespeople three ways when sales tie",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'who-is-ahead', title: "Rank salespeople three ways when sales tie", load: () => import('./chapters/01-who-is-ahead') }],
});
