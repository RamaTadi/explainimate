import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.producers-and-consumers',
  title: "Producers, consumers, competing consumers",
  assumes: "A message queue with worker processes",
  chapters: [{ slug: 'share-the-queue', title: "Share the queue", load: () => import('./chapters/01-share-the-queue') }],
});
