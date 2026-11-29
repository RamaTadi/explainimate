import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.context-managers',
  title: 'Context managers and the with statement',
  assumes: 'CPython 3.12 (language reference §8.5 “The with statement”, contextlib as shipped in 3.12)',
  chapters: [
    { slug: 'cleanup-that-must-run', title: 'The cleanup that must always run', load: () => import('./chapters/01-cleanup-that-must-run') },
    { slug: 'enter-and-exit', title: 'The protocol: __enter__ and __exit__', load: () => import('./chapters/02-enter-and-exit') },
    { slug: 'desugaring', title: 'What with really expands to', load: () => import('./chapters/03-desugaring') },
    { slug: 'exceptions-and-suppression', title: 'Exceptions in, truthy out: suppression', load: () => import('./chapters/04-exceptions-and-suppression') },
    { slug: 'contextmanager-generators', title: '@contextmanager: a generator split at yield', load: () => import('./chapters/05-contextmanager-generators') },
    { slug: 'exitstack', title: 'ExitStack: a run-time number of contexts', load: () => import('./chapters/06-exitstack') },
    { slug: 'async-with', title: 'async with (Python 3.12)', load: () => import('./chapters/07-async-with') },
    { slug: 'pitfalls-and-answer', title: 'Pitfalls and the interview answer', load: () => import('./chapters/08-pitfalls-and-answer') },
  ],
});
