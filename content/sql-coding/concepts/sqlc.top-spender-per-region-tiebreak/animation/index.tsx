import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.top-spender-per-region-tiebreak',
  title: "Find the top spender in each region, ties to the lowest user ID",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Find the top spender in each region, ties to the lowest user ID", load: () => import('./chapters/01-walkthrough') }],
});
