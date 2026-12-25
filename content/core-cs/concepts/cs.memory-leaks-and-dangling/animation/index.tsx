import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.memory-leaks-and-dangling',
  title: 'Memory leaks, dangling pointers, segfaults',
  assumes: 'C-like code to make pointers visible; Python 3 for the garbage-collected case',
  chapters: [{ slug: 'lost-and-stale-pointers', title: 'Lost and stale pointers', load: () => import('./chapters/01-lost-and-stale-pointers') }],
});
