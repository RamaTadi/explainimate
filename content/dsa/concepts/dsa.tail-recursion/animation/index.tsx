import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.tail-recursion',
  title: 'Tail recursion (the idea)',
  assumes: 'Python 3; recursion and the call stack',
  chapters: [{ slug: 'reuse-the-frame', title: 'Reuse the frame', load: () => import('./chapters/01-reuse-the-frame') }],
});
