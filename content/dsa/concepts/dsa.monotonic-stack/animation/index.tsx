import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.monotonic-stack',
  title: 'Monotonic stack: next greater element',
  assumes: 'Python 3; what a stack is; Big-O notation',
  chapters: [{ slug: 'knock-out-the-smaller', title: 'Knock out the smaller', load: () => import('./chapters/01-knock-out-the-smaller') }],
});
