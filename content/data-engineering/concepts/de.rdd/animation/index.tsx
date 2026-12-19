import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.rdd',
  title: 'RDDs',
  assumes: 'Spark lazy evaluation; DataFrames',
  chapters: [{ slug: 'partitions-of-plain-objects', title: 'Partitions of plain objects', load: () => import('./chapters/01-partitions-of-plain-objects') }],
});
