import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.spark-fault-tolerance',
  title: 'Lineage and fault tolerance',
  assumes: 'RDDs; Spark jobs, stages and tasks',
  chapters: [{ slug: 'replay-the-recipe', title: 'Replay the recipe', load: () => import('./chapters/01-replay-the-recipe') }],
});
