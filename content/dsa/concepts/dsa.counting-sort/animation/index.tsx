import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.counting-sort',
  title: 'Counting sort (non-comparison sorting)',
  assumes: 'frequency counting with a count array; Python lists and loops',
  chapters: [{ slug: 'tally-and-rewrite', title: 'Tally, then rewrite in order', load: () => import('./chapters/01-tally-and-rewrite') }],
});
