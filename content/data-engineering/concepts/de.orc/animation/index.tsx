import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.orc',
  title: 'ORC (and why Parquet usually wins)',
  assumes: 'Python 3 with pandas and pyarrow',
  chapters: [{ slug: 'two-columnar-cousins', title: 'Two columnar cousins', load: () => import('./chapters/01-two-columnar-cousins') }],
});
