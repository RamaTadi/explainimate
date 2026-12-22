import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.http-basics',
  title: 'HTTP request and response (incl. headers)',
  assumes: 'TCP gives a reliable connection between two machines',
  chapters: [{ slug: 'request-and-response', title: 'A request goes out, a response comes back', load: () => import('./chapters/01-request-and-response') }],
});
