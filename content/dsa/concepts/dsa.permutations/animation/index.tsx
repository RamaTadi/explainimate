import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.permutations',
  title: 'Generating permutations',
  assumes: 'Python 3; backtracking',
  chapters: [{ slug: 'pick-an-unused-element', title: 'Pick an unused element', load: () => import('./chapters/01-pick-an-unused-element') }],
});
