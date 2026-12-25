import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.stack-vs-heap',
  title: 'Stack vs heap (incl. stack overflow)',
  assumes: 'Python 3 for the example; the stack/heap model is the same in C, Java and most languages',
  chapters: [{ slug: 'frames-and-blocks', title: 'Frames and blocks', load: () => import('./chapters/01-frames-and-blocks') }],
});
