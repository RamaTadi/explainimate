import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.shallow-vs-deep-copy',
  title: 'Shallow vs deep copy',
  assumes: 'CPython 3.12+ (copy module semantics are stable across Python 3)',
  chapters: [
    { slug: 'three-copies', title: 'Three ways to “copy” a list', load: () => import('./chapters/01-three-copies') },
    { slug: 'shallow-copy', title: 'Shallow copy: one level deep', load: () => import('./chapters/02-shallow-copy') },
    { slug: 'shallow-in-disguise', title: 'Shallow copies in disguise', load: () => import('./chapters/03-shallow-in-disguise') },
    { slug: 'grid-bug', title: 'The grid bug: [[0] * 3] * 3', load: () => import('./chapters/04-grid-bug') },
    { slug: 'deep-copy-walk', title: 'Deep copy: a recursive walk', load: () => import('./chapters/05-deep-copy-walk') },
    { slug: 'memo-sharing-cycles', title: 'The memo: sharing and cycles', load: () => import('./chapters/06-memo-sharing-cycles') },
    { slug: 'limits-and-answer', title: 'Limits, customising, and the answer', load: () => import('./chapters/07-limits-and-answer') },
  ],
});
