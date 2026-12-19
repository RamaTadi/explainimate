import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.kafka-producer',
  title: 'Producers, keys and partition choice',
  assumes: 'Apache Kafka and Python 3',
  chapters: [{ slug: 'key-to-partition', title: 'Key to partition', load: () => import('./chapters/01-key-to-partition') }],
});
