import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.message-ordering',
  title: 'Ordering and partitions in queues',
  assumes: 'a message queue with producers and consumers',
  chapters: [{ slug: 'order-per-key', title: 'Order per key', load: () => import('./chapters/01-order-per-key') }],
});
