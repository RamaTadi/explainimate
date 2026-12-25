import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.thread-queue',
  title: 'queue.Queue: safe hand-off between threads',
  assumes: 'Python 3',
  chapters: [{ slug: 'producers-and-consumers', title: 'Producers and consumers', load: () => import('./chapters/01-producers-and-consumers') }],
});
