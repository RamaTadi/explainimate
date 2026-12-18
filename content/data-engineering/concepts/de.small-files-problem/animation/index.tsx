import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.small-files-problem',
  title: 'The small files problem and compaction',
  assumes: 'PySpark over Parquet files in object storage',
  chapters: [{ slug: 'tiny-files-slow-scans', title: 'Tiny files, slow scans', load: () => import('./chapters/01-tiny-files-slow-scans') }],
});
