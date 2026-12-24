import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.optimize-slow-query',
  title: "Make a slow query fast: free the indexed column",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'full-scan-to-index-range', title: "From reading everything to reading a range", load: () => import('./chapters/01-full-scan-to-index-range') }],
});
