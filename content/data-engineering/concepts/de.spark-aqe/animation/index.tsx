import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.spark-aqe',
  title: 'Adaptive query execution',
  assumes: 'Apache Spark; DataFrames',
  chapters: [{ slug: 'replan-at-runtime', title: 'Re-plan with real numbers', load: () => import('./chapters/01-replan-at-runtime') }],
});
