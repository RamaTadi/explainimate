import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.break-continue-else',
  title: "break, continue, pass and loop-else",
  assumes: 'Python 3',
  chapters: [{ slug: 'three-tokens', title: "Skip, stop, or do nothing", load: () => import('./chapters/01-three-tokens') }],
});
