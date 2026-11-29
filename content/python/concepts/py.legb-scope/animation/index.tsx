import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.legb-scope',
  title: 'Scopes: LEGB, global and nonlocal',
  assumes: 'Python 3',
  chapters: [
    { slug: 'the-line-below', title: 'The line below breaks the line above', load: () => import('./chapters/01-the-line-below') },
    { slug: 'legb', title: 'LEGB: four places to look', load: () => import('./chapters/02-legb') },
    { slug: 'decided-before-it-runs', title: 'Decided before it runs', load: () => import('./chapters/03-decided-before-it-runs') },
    { slug: 'global-nonlocal', title: 'global and nonlocal', load: () => import('./chapters/04-global-nonlocal') },
    { slug: 'loops-and-comprehensions', title: 'Loops vs comprehensions', load: () => import('./chapters/05-loops-and-comprehensions') },
    { slug: 'the-answer', title: 'The interview answer', load: () => import('./chapters/06-the-answer') },
  ],
});
