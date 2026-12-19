import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.spark-sql',
  title: 'Spark SQL and temp views',
  assumes: 'basic SQL; Spark DataFrames',
  chapters: [{ slug: 'a-name-for-a-dataframe', title: 'A name for a DataFrame', load: () => import('./chapters/01-a-name-for-a-dataframe') }],
});
