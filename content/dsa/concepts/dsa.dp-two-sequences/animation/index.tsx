import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.dp-two-sequences',
  title: 'Two-sequence DP: LCS and edit distance',
  assumes: 'Python 3; grid DP; subsequences',
  chapters: [{ slug: 'prefix-grid', title: 'A grid of prefixes', load: () => import('./chapters/01-prefix-grid') }],
});
