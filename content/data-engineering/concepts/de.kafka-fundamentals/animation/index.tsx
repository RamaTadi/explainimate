import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.kafka-fundamentals',
  title: 'What Kafka is',
  assumes: 'Apache Kafka',
  chapters: [{ slug: 'kafka-in-the-middle', title: 'Kafka in the middle', load: () => import('./chapters/01-kafka-in-the-middle') }],
});
