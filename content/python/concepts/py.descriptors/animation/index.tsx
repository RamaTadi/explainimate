import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.descriptors',
  title: 'Descriptors and attribute lookup',
  assumes: 'CPython 3.12 (behavior identical in 3.13 except where noted)',
  chapters: [
    { slug: 'two-lookups', title: 'Two lookups that disagree', load: () => import('./chapters/01-two-lookups') },
    { slug: 'the-protocol', title: 'The descriptor protocol', load: () => import('./chapters/02-the-protocol') },
    { slug: 'lookup-order', title: 'The full lookup order', load: () => import('./chapters/03-lookup-order') },
    { slug: 'setting', title: 'Writing and deleting', load: () => import('./chapters/04-setting') },
    { slug: 'methods', title: 'Methods are descriptors', load: () => import('./chapters/05-methods') },
    { slug: 'set-name', title: '__set_name__: reusable fields', load: () => import('./chapters/06-set-name') },
    { slug: 'gotchas-and-answer', title: 'Gotchas, and the interview answer', load: () => import('./chapters/07-gotchas-and-answer') },
  ],
});
