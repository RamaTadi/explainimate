import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.partitioning',
  title: 'Partitioning data by a column (Hive-style folders)',
  assumes: 'Parquet files in folders, Python with pandas',
  chapters: [{ slug: 'one-folder-per-day', title: 'One folder per day', load: () => import('./chapters/01-one-folder-per-day') }],
});
