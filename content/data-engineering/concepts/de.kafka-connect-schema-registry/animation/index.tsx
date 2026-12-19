import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.kafka-connect-schema-registry',
  title: 'Kafka Connect and Schema Registry',
  assumes: 'Kafka topics, and Avro schemas with schema evolution',
  chapters: [{ slug: 'rows-in-schemas-checked', title: 'Rows in, schemas checked', load: () => import('./chapters/01-rows-in-schemas-checked') }],
});
