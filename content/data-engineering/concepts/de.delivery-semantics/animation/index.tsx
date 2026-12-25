import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.delivery-semantics',
  title: 'At-most-once, at-least-once, exactly-once',
  assumes: 'Kafka producers, consumers and offsets',
  chapters: [{ slug: 'the-lost-ack', title: 'The lost ack', load: () => import('./chapters/01-the-lost-ack') }],
});
