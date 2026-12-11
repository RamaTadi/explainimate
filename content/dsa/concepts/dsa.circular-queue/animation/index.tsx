import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.circular-queue',
  title: 'Circular buffer queue',
  assumes: 'Python 3; queues (FIFO) and arrays',
  chapters: [{ slug: 'wrap-around', title: 'Wrap around', load: () => import('./chapters/01-wrap-around') }],
});
