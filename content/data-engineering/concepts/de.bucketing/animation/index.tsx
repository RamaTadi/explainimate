import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.bucketing',
  title: 'Bucketing (hashing rows into a fixed number of files)',
  assumes: 'PySpark',
  chapters: [{ slug: 'hash-into-buckets', title: 'Hash rows into buckets', load: () => import('./chapters/01-hash-into-buckets') }],
});
