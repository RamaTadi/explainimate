import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.kafka-brokers-replication',
  title: 'Brokers, replication, leader and ISR',
  assumes: 'Apache Kafka',
  chapters: [{ slug: 'leader-and-followers', title: 'Leader and followers', load: () => import('./chapters/01-leader-and-followers') }],
});
