import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.ports-and-sockets',
  title: 'Ports and sockets',
  assumes: 'TCP/IP networking, Python 3 socket module',
  chapters: [{ slug: 'which-program-gets-it', title: 'Which program gets it?', load: () => import('./chapters/01-which-program-gets-it') }],
});
