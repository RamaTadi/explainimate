import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.recursion',
  title: 'Recursion: base case and recursive case',
  assumes: 'Python 3; functions; what a stack is',
  chapters: [{ slug: 'down-and-back-up', title: 'Down and back up', load: () => import('./chapters/01-down-and-back-up') }],
});
