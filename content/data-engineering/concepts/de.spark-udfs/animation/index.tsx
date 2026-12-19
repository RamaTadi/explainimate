import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.spark-udfs',
  title: 'UDFs and why built-ins are faster',
  assumes: 'Apache Spark with Python (PySpark)',
  chapters: [{ slug: 'language-boundary', title: 'Crossing the language boundary', load: () => import('./chapters/01-language-boundary') }],
});
