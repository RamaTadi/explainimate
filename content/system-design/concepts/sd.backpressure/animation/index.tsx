import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.backpressure',
  title: "Backpressure, queue depth and load shedding",
  assumes: "A message queue with worker processes",
  chapters: [{ slug: 'when-the-queue-grows', title: "When the queue grows", load: () => import('./chapters/01-when-the-queue-grows') }],
});
