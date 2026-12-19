import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.spark-joins-basic',
  title: 'Joins in Spark and why they shuffle',
  assumes: 'Apache Spark; DataFrames',
  chapters: [{ slug: 'shuffle-then-match', title: 'Shuffle, then match', load: () => import('./chapters/01-shuffle-then-match') }],
});
