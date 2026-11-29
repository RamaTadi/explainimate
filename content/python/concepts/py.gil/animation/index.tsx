import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.gil',
  title: 'The Global Interpreter Lock (GIL)',
  assumes: 'Python 3',
  chapters: [
    { slug: 'why-a-lock', title: 'Why Python needs a lock', load: () => import('./chapters/01-why-a-lock') },
    { slug: 'one-token', title: 'One token, one running thread', load: () => import('./chapters/02-one-token') },
    { slug: 'io-vs-cpu', title: 'Waiting overlaps, computing doesn’t', load: () => import('./chapters/03-io-vs-cpu') },
    { slug: 'not-thread-safe', title: 'The GIL is not a thread-safety guarantee', load: () => import('./chapters/04-not-thread-safe') },
    { slug: 'escape-hatches', title: 'Ways around the GIL', load: () => import('./chapters/05-escape-hatches') },
  ],
});
