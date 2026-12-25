import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.hdfs-and-hadoop-legacy',
  title: 'Hadoop, HDFS and MapReduce in one page',
  assumes: 'general data engineering; the Hadoop model',
  chapters: [{ slug: 'split-copy-map-reduce', title: 'Split, copy, map, reduce', load: () => import('./chapters/01-split-copy-map-reduce') }],
});
