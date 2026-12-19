import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.kafka-vs-rabbitmq',
  title: 'Kafka vs RabbitMQ / SQS',
  assumes: 'Apache Kafka, RabbitMQ, a cloud queue such as SQS',
  chapters: [{ slug: 'broker-vs-log', title: 'Broker vs log', load: () => import('./chapters/01-broker-vs-log') }],
});
