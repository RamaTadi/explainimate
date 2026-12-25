import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.service-communication',
  title: 'Service-to-service communication',
  assumes: 'web applications',
  chapters: [{ slug: 'call-or-event', title: 'Call or event', load: () => import('./chapters/01-call-or-event') }],
});
