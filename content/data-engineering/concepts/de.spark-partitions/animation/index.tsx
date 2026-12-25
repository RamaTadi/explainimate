import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.spark-partitions',
  title: 'Spark partitions, repartition vs coalesce',
  assumes: 'Apache Spark; DataFrames',
  chapters: [{ slug: 'cores-and-partitions', title: 'Partitions keep the cores busy', load: () => import('./chapters/01-cores-and-partitions') }],
});
