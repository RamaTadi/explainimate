import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.bubble-sort',
  title: "Write bubble sort",
  assumes: 'Python 3',
  chapters: [{ slug: 'swap-neighbours', title: "The largest value moves to the end", load: () => import('./chapters/01-swap-neighbours') }],
});
