import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.kafka-topics-partitions',
  title: 'Topics and partitions',
  assumes: 'Apache Kafka',
  chapters: [{ slug: 'split-the-topic', title: 'Split the topic', load: () => import('./chapters/01-split-the-topic') }],
});
