import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.late-binding-closures',
  title: 'Late-binding closures',
  assumes: 'CPython 3.12+',
  chapters: [
    { slug: 'the-trap', title: 'Three functions, one answer', load: () => import('./chapters/01-the-trap') },
    { slug: 'one-cell', title: 'One cell, three functions', load: () => import('./chapters/02-one-cell') },
    { slug: 'module-level', title: 'At module level: a global lookup', load: () => import('./chapters/03-module-level') },
    { slug: 'fixes', title: 'Three fixes', load: () => import('./chapters/04-fixes') },
    { slug: 'in-the-wild', title: 'In the wild, and the answer', load: () => import('./chapters/05-in-the-wild') },
  ],
});
