import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.ctr-and-conversion-rate',
  title: "Compute click-through rate and click-to-cart conversion",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'count-people-not-clicks', title: "Compute click-through rate and click-to-cart conversion", load: () => import('./chapters/01-count-people-not-clicks') }],
});
