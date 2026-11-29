import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.mutable-default-args',
  title: 'Mutable default arguments',
  assumes: 'Python 3',
  chapters: [
    { slug: 'the-surprise', title: 'The bug that looks impossible', load: () => import('./chapters/01-the-surprise') },
    { slug: 'def-runs-once', title: '`def` runs once', load: () => import('./chapters/02-def-runs-once') },
    { slug: 'inside-each-call', title: 'Inside each call', load: () => import('./chapters/03-inside-each-call') },
    { slug: 'the-fix', title: 'The fix — and the fix’s trap', load: () => import('./chapters/04-the-fix') },
    { slug: 'in-the-wild', title: 'It isn’t only lists', load: () => import('./chapters/05-in-the-wild') },
  ],
});
