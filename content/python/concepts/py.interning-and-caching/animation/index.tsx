import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.interning-and-caching',
  title: '`is` vs `==`: identity and equality',
  assumes: 'Python 3',
  chapters: [
    { slug: 'two-questions', title: 'Two different questions', load: () => import('./chapters/01-two-questions') },
    { slug: 'when-to-use-is', title: 'When to use `is`', load: () => import('./chapters/02-when-to-use-is') },
    { slug: 'the-trap', title: 'The trap: small numbers', load: () => import('./chapters/03-the-trap') },
    { slug: 'the-answer', title: 'The interview answer', load: () => import('./chapters/04-the-answer') },
  ],
});
