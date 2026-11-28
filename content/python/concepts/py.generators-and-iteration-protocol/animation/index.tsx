import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.generators-and-iteration-protocol',
  title: 'Generators and the iteration protocol',
  assumes: 'CPython 3.12',
  chapters: [
    { slug: 'what-for-does', title: 'What `for` really does', load: () => import('./chapters/01-what-for-does') },
    { slug: 'iterable-vs-iterator', title: 'Iterable vs iterator', load: () => import('./chapters/02-iterable-vs-iterator') },
    { slug: 'a-function-that-pauses', title: 'A function that pauses', load: () => import('./chapters/03-a-function-that-pauses') },
    { slug: 'how-it-ends', title: 'How a generator ends', load: () => import('./chapters/04-how-it-ends') },
    { slug: 'lazy-pipelines', title: 'Lazy pipelines: O(1) memory', load: () => import('./chapters/05-lazy-pipelines') },
    { slug: 'send-and-yield-from', title: 'send(), yield from, and the road to async', load: () => import('./chapters/06-send-and-yield-from') },
  ],
});
