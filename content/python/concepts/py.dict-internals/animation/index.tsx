import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.dict-internals',
  title: 'How dict works internally',
  assumes: 'CPython 3.12, 64-bit build (Objects/dictobject.c)',
  chapters: [
    { slug: 'two-arrays', title: 'A hash table in two arrays', load: () => import('./chapters/01-two-arrays') },
    { slug: 'hash-to-slot', title: 'From key to slot: hashing', load: () => import('./chapters/02-hash-to-slot') },
    { slug: 'probing', title: 'Collisions: perturbed probing', load: () => import('./chapters/03-probing') },
    { slug: 'deletion', title: 'Deleting: dummy slots', load: () => import('./chapters/04-deletion') },
    { slug: 'resize', title: 'Growing at 2/3 full', load: () => import('./chapters/05-resize') },
    { slug: 'order', title: 'Insertion order, guaranteed', load: () => import('./chapters/06-order') },
    { slug: 'key-sharing', title: 'Key-sharing dicts for instances', load: () => import('./chapters/07-key-sharing') },
    { slug: 'hash-eq-contract', title: 'The __hash__ / __eq__ contract', load: () => import('./chapters/08-hash-eq-contract') },
  ],
});
