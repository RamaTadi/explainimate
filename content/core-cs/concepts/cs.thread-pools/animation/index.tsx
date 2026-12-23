import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.thread-pools',
  title: 'Thread pools and CPU-bound vs I/O-bound work',
  assumes: 'Python 3 on a multi-core machine',
  chapters: [{ slug: 'queue-and-workers', title: 'A queue and a few workers', load: () => import('./chapters/01-queue-and-workers') }],
});
