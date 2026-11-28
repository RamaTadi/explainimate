import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.python-memory-model-refcount-gc',
  title: 'Python’s memory model: references, refcounting and the cycle GC',
  assumes: 'CPython 3.12',
  chapters: [
    { slug: 'names-and-objects', title: 'Names are references', load: () => import('./chapters/01-names-and-objects') },
    { slug: 'refcounting', title: 'Reference counting', load: () => import('./chapters/02-refcounting') },
    { slug: 'cycles', title: 'The one thing refcounting can’t do', load: () => import('./chapters/03-cycles') },
    { slug: 'finding-garbage', title: 'How the cycle collector finds garbage', load: () => import('./chapters/04-finding-garbage') },
    { slug: 'generations', title: 'Generations: most objects die young', load: () => import('./chapters/05-generations') },
    { slug: 'identity-traps', title: 'Identity traps: `is`, small ints, immortals', load: () => import('./chapters/06-identity-traps') },
  ],
});
