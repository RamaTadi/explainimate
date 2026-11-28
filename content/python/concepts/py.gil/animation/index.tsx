import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.gil',
  title: 'The Global Interpreter Lock (GIL)',
  assumes: 'CPython 3.12 (default build)',
  chapters: [
    { slug: 'why-a-lock', title: 'Why CPython needs a lock', load: () => import('./chapters/01-why-a-lock') },
    { slug: 'one-token', title: 'One token, one running thread', load: () => import('./chapters/02-one-token') },
    { slug: 'switching', title: 'Handing off: the switch interval', load: () => import('./chapters/03-switching') },
    { slug: 'io-vs-cpu', title: 'I/O overlaps, CPU doesn’t', load: () => import('./chapters/04-io-vs-cpu') },
    { slug: 'not-thread-safe', title: 'The GIL is not a thread-safety guarantee', load: () => import('./chapters/05-not-thread-safe') },
    { slug: 'escape-hatches', title: 'Escape hatches and the free-threaded future', load: () => import('./chapters/06-escape-hatches') },
  ],
});
