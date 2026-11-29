import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.mro-c3',
  title: 'Method resolution order (C3) and super()',
  assumes: 'CPython 3.12 (Python 3: every class is new-style; O stands for object)',
  chapters: [
    { slug: 'diamond-puzzle', title: 'The diamond puzzle', load: () => import('./chapters/01-diamond-puzzle') },
    { slug: 'why-not-dfs', title: 'Why not just depth-first?', load: () => import('./chapters/02-why-not-dfs') },
    { slug: 'rules-and-merge', title: 'Three promises and one formula', load: () => import('./chapters/03-rules-and-merge') },
    { slug: 'diamond-merge', title: 'C3 on the diamond, step by step', load: () => import('./chapters/04-diamond-merge') },
    { slug: 'bigger-merge', title: 'A bigger merge', load: () => import('./chapters/05-bigger-merge') },
    { slug: 'inconsistent', title: 'No consistent order: TypeError', load: () => import('./chapters/06-inconsistent') },
    { slug: 'super-follows-mro', title: 'super() is not “my parent”', load: () => import('./chapters/07-super-follows-mro') },
    { slug: 'cooperative-kwargs', title: 'Cooperative __init__ with **kwargs', load: () => import('./chapters/08-cooperative-kwargs') },
  ],
});
