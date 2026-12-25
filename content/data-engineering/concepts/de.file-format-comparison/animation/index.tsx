import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.file-format-comparison',
  title: 'CSV vs JSON vs Parquet vs Avro: choosing',
  assumes: 'Python 3 with pandas, pyarrow and fastavro for the example sizes',
  chapters: [{ slug: 'four-formats', title: 'One table, four formats', load: () => import('./chapters/01-four-formats') }],
});
