import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.call-by-sharing',
  title: 'Argument passing: call-by-sharing',
  assumes: 'CPython 3.12+ (the semantics are the same in every Python 3)',
  chapters: [
    { slug: 'value-or-reference', title: 'By value or by reference?', load: () => import('./chapters/01-value-or-reference') },
    { slug: 'what-a-call-does', title: 'What a call actually does', load: () => import('./chapters/02-what-a-call-does') },
    { slug: 'rebinding-a-parameter', title: 'Rebinding a parameter', load: () => import('./chapters/03-rebinding-a-parameter') },
    { slug: 'immutables-are-not-by-value', title: '“Immutables are passed by value”', load: () => import('./chapters/04-immutables-are-not-by-value') },
    { slug: 'designing-functions', title: 'Designing functions, and the answer', load: () => import('./chapters/05-designing-functions') },
  ],
});
