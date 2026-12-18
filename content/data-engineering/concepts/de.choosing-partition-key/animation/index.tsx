import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.choosing-partition-key',
  title: 'Choosing a partition key (cardinality)',
  assumes: 'a partitioned table of Parquet files',
  chapters: [{ slug: 'three-candidates', title: 'Three candidate keys', load: () => import('./chapters/01-three-candidates') }],
});
