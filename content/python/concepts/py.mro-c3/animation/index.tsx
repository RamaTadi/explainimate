import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.mro-c3',
  title: 'Method resolution order (MRO) and super()',
  assumes: 'Python 3',
  chapters: [
    { slug: 'diamond-puzzle', title: 'The diamond puzzle', load: () => import('./chapters/01-diamond-puzzle') },
    { slug: 'rules-and-merge', title: 'Three promises and one formula', load: () => import('./chapters/02-rules-and-merge') },
    { slug: 'diamond-merge', title: 'C3 on the diamond, step by step', load: () => import('./chapters/03-diamond-merge') },
    { slug: 'inconsistent', title: 'No consistent order: TypeError', load: () => import('./chapters/04-inconsistent') },
    { slug: 'super-follows-mro', title: 'super() is not “my parent”', load: () => import('./chapters/05-super-follows-mro') },
    { slug: 'cooperative-kwargs', title: 'Cooperative __init__ with **kwargs', load: () => import('./chapters/06-cooperative-kwargs') },
  ],
});
