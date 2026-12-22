import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.http-methods',
  title: 'HTTP methods and idempotency',
  assumes: 'An HTTP request has a method, a path and a body',
  chapters: [{ slug: 'repeat-the-call', title: 'Repeat the call', load: () => import('./chapters/01-repeat-the-call') }],
});
