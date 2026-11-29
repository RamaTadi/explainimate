import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.descriptors',
  title: 'Descriptors and attribute lookup',
  assumes: 'Python 3',
  chapters: [
    { slug: 'two-lookups', title: 'Two lookups that disagree', load: () => import('./chapters/01-two-lookups') },
    { slug: 'the-protocol', title: 'The descriptor protocol', load: () => import('./chapters/02-the-protocol') },
    { slug: 'lookup-order', title: 'The full lookup order', load: () => import('./chapters/03-lookup-order') },
    { slug: 'setting', title: 'Writing and deleting', load: () => import('./chapters/04-setting') },
    { slug: 'methods', title: 'Methods are descriptors', load: () => import('./chapters/05-methods') },
    { slug: 'the-answer', title: 'The interview answer', load: () => import('./chapters/06-the-answer') },
  ],
});
