import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.reservoir-sampling',
  title: 'Reservoir sampling',
  assumes: 'Python 3; basic probability (a chance between 0 and 1)',
  chapters: [{ slug: 'keep-with-k-over-i', title: 'Keep with chance k/i', load: () => import('./chapters/01-keep-with-k-over-i') }],
});
