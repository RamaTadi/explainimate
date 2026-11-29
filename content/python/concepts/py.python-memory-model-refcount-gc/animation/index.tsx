import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.python-memory-model-refcount-gc',
  title: 'How Python frees memory: reference counting and the garbage collector',
  assumes: 'Python 3',
  chapters: [
    { slug: 'refcounting', title: 'Reference counting', load: () => import('./chapters/01-refcounting') },
    { slug: 'cycles', title: 'The one thing reference counting can’t do', load: () => import('./chapters/02-cycles') },
    { slug: 'finding-garbage', title: 'How the collector finds garbage', load: () => import('./chapters/03-finding-garbage') },
    { slug: 'generations', title: 'Generations: most objects die young', load: () => import('./chapters/04-generations') },
    { slug: 'the-answer', title: 'The interview answer', load: () => import('./chapters/05-the-answer') },
  ],
});
