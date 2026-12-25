import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.idempotency',
  title: "Idempotency",
  assumes: "An HTTP API",
  chapters: [{ slug: 'charge-once', title: "Charge once", load: () => import('./chapters/01-charge-once') }],
});
