import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.blocking-vs-non-blocking-io',
  title: 'Blocking vs non-blocking, sync vs async I/O',
  assumes: 'Python 3 sockets on a typical operating system',
  chapters: [{ slug: 'waiting-for-data', title: 'Waiting for data', load: () => import('./chapters/01-waiting-for-data') }],
});
