import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.recursion-vs-iteration',
  title: 'Recursion vs iteration',
  assumes: 'Python 3; recursion and the call stack',
  chapters: [{ slug: 'frames-vs-one-variable', title: 'Frames vs one variable', load: () => import('./chapters/01-frames-vs-one-variable') }],
});
