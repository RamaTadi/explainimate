import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.clustering-and-sorting',
  title: 'Sorting and clustering data inside files (Z-order idea)',
  assumes: 'Parquet files read by Spark or a lakehouse engine',
  chapters: [{ slug: 'narrow-ranges-skip-files', title: 'Narrow ranges skip files', load: () => import('./chapters/01-narrow-ranges-skip-files') }],
});
