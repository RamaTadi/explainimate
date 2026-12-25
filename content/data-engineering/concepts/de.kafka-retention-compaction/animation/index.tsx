import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.kafka-retention-compaction',
  title: 'Retention and log compaction',
  assumes: 'Kafka topics, partitions and offsets',
  chapters: [{ slug: 'what-kafka-keeps', title: 'What Kafka keeps', load: () => import('./chapters/01-what-kafka-keeps') }],
});
