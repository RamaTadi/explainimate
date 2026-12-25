import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.tcp-vs-udp',
  title: 'TCP vs UDP',
  assumes: 'TCP/IP networking, Python 3 socket module',
  chapters: [{ slug: 'same-data-lossy-link', title: 'Same data, lossy link', load: () => import('./chapters/01-same-data-lossy-link') }],
});
