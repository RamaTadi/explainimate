import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.spark-structured-streaming',
  title: 'Spark Structured Streaming basics',
  assumes: 'Spark DataFrames (PySpark) and stream processing basics',
  chapters: [{ slug: 'the-unbounded-table', title: 'The unbounded table', load: () => import('./chapters/01-the-unbounded-table') }],
});
