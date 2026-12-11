import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.call-stack',
  title: 'The call stack and stack overflow',
  assumes: 'Python 3; functions and recursion',
  chapters: [{ slug: 'frames-pile-up', title: 'Frames pile up', load: () => import('./chapters/01-frames-pile-up') }],
});
