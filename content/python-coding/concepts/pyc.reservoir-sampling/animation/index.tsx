import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.reservoir-sampling',
  title: "Pick one random item from a stream",
  assumes: 'Python 3',
  chapters: [{ slug: 'keep-one', title: "Keep the i-th item with chance 1/i", load: () => import('./chapters/01-keep-one') }],
});
