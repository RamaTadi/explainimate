import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.generators-and-iteration-protocol',
  title: 'Generators and the iteration protocol',
  assumes: 'Python 3',
  chapters: [
    { slug: 'what-for-does', title: 'What `for` really does', load: () => import('./chapters/01-what-for-does') },
    { slug: 'iterable-vs-iterator', title: 'Iterable vs iterator', load: () => import('./chapters/02-iterable-vs-iterator') },
    { slug: 'a-function-that-pauses', title: 'A function that pauses', load: () => import('./chapters/03-a-function-that-pauses') },
    { slug: 'how-it-ends', title: 'How a generator ends', load: () => import('./chapters/04-how-it-ends') },
    { slug: 'lazy-pipelines', title: 'Lazy pipelines: tiny memory', load: () => import('./chapters/05-lazy-pipelines') },
  ],
});
