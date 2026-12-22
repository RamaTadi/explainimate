import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.websockets-vs-polling',
  title: 'WebSockets vs polling vs SSE',
  assumes: 'HTTP requests and responses over a TCP connection',
  chapters: [{ slug: 'who-speaks-first', title: 'Getting news from the server', load: () => import('./chapters/01-who-speaks-first') }],
});
