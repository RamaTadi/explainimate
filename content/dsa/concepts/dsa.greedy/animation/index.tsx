import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.greedy',
  title: 'Greedy: take the best now',
  assumes: 'Python 3; sorting',
  chapters: [{ slug: 'best-now', title: 'Take the best now, never look back', load: () => import('./chapters/01-best-now') }],
});
