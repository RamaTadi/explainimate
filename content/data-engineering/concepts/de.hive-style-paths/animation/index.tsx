import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.hive-style-paths',
  title: 'Hive-style directory layout (dt=2025-01-01/)',
  assumes: 'Parquet files in folders',
  chapters: [{ slug: 'reading-a-path', title: 'Reading a partition path', load: () => import('./chapters/01-reading-a-path') }],
});
