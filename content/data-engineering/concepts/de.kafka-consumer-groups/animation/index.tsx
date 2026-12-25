import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.kafka-consumer-groups',
  title: 'Consumers and consumer groups',
  assumes: 'Apache Kafka',
  chapters: [{ slug: 'share-the-partitions', title: 'Share the partitions', load: () => import('./chapters/01-share-the-partitions') }],
});
