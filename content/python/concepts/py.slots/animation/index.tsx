import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.slots',
  title: '__slots__',
  assumes: 'Python 3',
  chapters: [
    { slug: 'where-attributes-live', title: 'Where do attributes live?', load: () => import('./chapters/01-where-attributes-live') },
    { slug: 'how-it-works', title: 'How slots work', load: () => import('./chapters/02-how-it-works') },
    { slug: 'inheritance-rule', title: 'The one inheritance rule', load: () => import('./chapters/03-inheritance-rule') },
    { slug: 'when-and-answer', title: 'When to use it, and the answer', load: () => import('./chapters/04-when-and-answer') },
  ],
});
