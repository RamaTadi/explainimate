import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.spark-memory-and-spill',
  title: 'Executor memory, spill and out-of-memory errors',
  assumes: 'Spark executors; the shuffle',
  chapters: [{ slug: 'when-a-partition-does-not-fit', title: 'When a partition does not fit', load: () => import('./chapters/01-when-a-partition-does-not-fit') }],
});
