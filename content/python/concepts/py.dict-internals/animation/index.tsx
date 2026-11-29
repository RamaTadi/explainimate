import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.dict-internals',
  title: 'How a dict works',
  assumes: 'Python 3',
  chapters: [
    { slug: 'instant-lookup', title: 'A dict: keys to values', load: () => import('./chapters/01-instant-lookup') },
    { slug: 'hash-to-slot', title: 'Hashing: key → slot', load: () => import('./chapters/02-hash-to-slot') },
    { slug: 'collisions', title: 'Collisions', load: () => import('./chapters/03-collisions') },
    { slug: 'growing', title: 'Growing the table', load: () => import('./chapters/04-growing') },
    { slug: 'hashable-keys', title: 'Keys must be hashable', load: () => import('./chapters/05-hashable-keys') },
    { slug: 'order-and-sets', title: 'Order, and sets', load: () => import('./chapters/06-order-and-sets') },
    { slug: 'the-answer', title: 'The interview answer', load: () => import('./chapters/07-the-answer') },
  ],
});
