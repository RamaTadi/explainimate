import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.event-loop-and-epoll',
  title: 'Event loop and I/O multiplexing',
  assumes: 'Python 3 selectors module on Linux',
  chapters: [{ slug: 'one-thread-many-sockets', title: 'One thread, many sockets', load: () => import('./chapters/01-one-thread-many-sockets') }],
});
