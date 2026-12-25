import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.cache-persist',
  title: 'cache vs persist',
  assumes: 'Apache Spark; DataFrames',
  chapters: [{ slug: 'compute-once', title: 'Compute once, reuse', load: () => import('./chapters/01-compute-once') }],
});
