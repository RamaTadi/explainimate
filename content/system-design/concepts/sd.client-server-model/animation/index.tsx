import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.client-server-model',
  title: 'Client and server',
  assumes: 'the web (HTTP)',
  chapters: [{ slug: 'request-and-response', title: 'Request and response', load: () => import('./chapters/01-request-and-response') }],
});
