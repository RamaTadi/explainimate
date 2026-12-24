import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.pivot-conditional-agg',
  title: "Turn quarter rows into columns with CASE and SUM",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'rows-to-columns', title: "Turn quarter rows into columns with CASE and SUM", load: () => import('./chapters/01-rows-to-columns') }],
});
