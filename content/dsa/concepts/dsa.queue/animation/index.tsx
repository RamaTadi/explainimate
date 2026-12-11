import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.queue',
  title: 'Queue: FIFO, enqueue/dequeue',
  assumes: 'Python 3; singly linked lists',
  chapters: [{ slug: 'first-in-first-out', title: 'First in, first out', load: () => import('./chapters/01-first-in-first-out') }],
});
