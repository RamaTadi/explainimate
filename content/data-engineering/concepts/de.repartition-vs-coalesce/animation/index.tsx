import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.repartition-vs-coalesce',
  title: 'repartition vs coalesce',
  assumes: 'Apache Spark; DataFrames',
  chapters: [{ slug: 'merge-or-reshuffle', title: 'Merge or reshuffle', load: () => import('./chapters/01-merge-or-reshuffle') }],
});
