import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.spark-vs-mapreduce',
  title: 'Spark vs Hadoop MapReduce',
  assumes: 'general data engineering; the Hadoop model',
  chapters: [{ slug: 'disk-or-memory', title: 'Disk or memory between steps', load: () => import('./chapters/01-disk-or-memory') }],
});
