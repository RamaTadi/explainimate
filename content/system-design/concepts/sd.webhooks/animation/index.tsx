import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.webhooks',
  title: 'Webhooks: delivery, retries and verification',
  assumes: 'HTTP requests, retries and idempotency',
  chapters: [{ slug: 'call-me-back', title: 'Call me back', load: () => import('./chapters/01-call-me-back') }],
});
