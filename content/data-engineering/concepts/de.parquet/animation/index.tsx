import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.parquet',
  title: 'Parquet',
  assumes: 'Python 3 with pandas and pyarrow',
  chapters: [{ slug: 'inside-a-parquet-file', title: 'Inside a Parquet file', load: () => import('./chapters/01-inside-a-parquet-file') }],
});
