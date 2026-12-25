import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.delivery-semantics',
  title: "At-most / at-least / exactly-once delivery and idempotent consumers",
  assumes: "A message queue with acknowledgements",
  chapters: [{ slug: 'when-to-ack', title: "When to ack", load: () => import('./chapters/01-when-to-ack') }],
});
