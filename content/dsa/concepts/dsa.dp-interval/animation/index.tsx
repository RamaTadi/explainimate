import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.dp-interval',
  title: 'Interval DP',
  assumes: 'Python 3; two-sequence DP (2D tables); prefix sums',
  chapters: [{ slug: 'try-every-split', title: 'Try every split', load: () => import('./chapters/01-try-every-split') }],
});
