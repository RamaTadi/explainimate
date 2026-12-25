import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.partitioning-vs-bucketing',
  title: 'Partitioning vs bucketing',
  assumes: 'Spark SQL or any data lake engine',
  chapters: [{ slug: 'folders-vs-buckets', title: 'Folders vs buckets', load: () => import('./chapters/01-folders-vs-buckets') }],
});
