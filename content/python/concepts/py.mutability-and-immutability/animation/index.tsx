import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.mutability-and-immutability',
  title: 'Mutable vs immutable objects',
  assumes: 'CPython 3.12+',
  chapters: [
    { slug: 'two-kinds', title: 'Two kinds of objects', load: () => import('./chapters/01-two-kinds') },
    { slug: 'new-object', title: 'A “change” makes a new object', load: () => import('./chapters/02-new-object') },
    { slug: 'shallow', title: 'Immutability is shallow', load: () => import('./chapters/03-shallow') },
    { slug: 'why-keys-must-not-change', title: 'Why dict keys must not change', load: () => import('./chapters/04-why-keys-must-not-change') },
    { slug: 'building-strings', title: 'Building strings', load: () => import('./chapters/05-building-strings') },
    { slug: 'choosing', title: 'Choosing, and the interview answer', load: () => import('./chapters/06-choosing') },
  ],
});
