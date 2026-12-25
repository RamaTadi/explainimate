import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.pruning',
  title: 'Pruning the search tree',
  assumes: 'Python 3; backtracking',
  chapters: [{ slug: 'cut-early', title: 'Cut hopeless branches early', load: () => import('./chapters/01-cut-early') }],
});
