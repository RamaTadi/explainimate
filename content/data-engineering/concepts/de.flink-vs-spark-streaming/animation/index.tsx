import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.flink-vs-spark-streaming',
  title: 'Flink vs Spark Streaming (true vs micro-batch)',
  assumes: 'Spark Structured Streaming basics',
  chapters: [{ slug: 'same-events-two-engines', title: 'Same events, two engines', load: () => import('./chapters/01-same-events-two-engines') }],
});
