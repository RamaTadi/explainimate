import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.context-managers',
  title: 'Context managers and the with statement',
  assumes: 'Python 3',
  chapters: [
    { slug: 'cleanup-that-must-run', title: 'The cleanup that must always run', load: () => import('./chapters/01-cleanup-that-must-run') },
    { slug: 'enter-and-exit', title: 'The protocol: __enter__ and __exit__', load: () => import('./chapters/02-enter-and-exit') },
    { slug: 'exceptions-and-suppression', title: 'Exceptions in, truthy out: suppression', load: () => import('./chapters/03-exceptions-and-suppression') },
    { slug: 'contextmanager-generators', title: '@contextmanager: a generator split at yield', load: () => import('./chapters/04-contextmanager-generators') },
    { slug: 'the-answer', title: 'The interview answer', load: () => import('./chapters/05-the-answer') },
  ],
});
