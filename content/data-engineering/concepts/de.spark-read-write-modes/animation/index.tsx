import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.spark-read-write-modes',
  title: 'Reading and writing: schema inference, save modes, partitionBy',
  assumes: 'Apache Spark; DataFrames',
  chapters: [{ slug: 'four-save-modes', title: 'Schemas, save modes and folders', load: () => import('./chapters/01-four-save-modes') }],
});
