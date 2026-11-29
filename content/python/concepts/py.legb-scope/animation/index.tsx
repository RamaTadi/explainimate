import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.legb-scope',
  title: 'Scopes: LEGB, global and nonlocal',
  assumes: 'CPython 3.12 (bytecode is simplified 3.12 dis output; opcode names and details differ in other versions)',
  chapters: [
    { slug: 'the-line-below', title: 'The line below breaks the line above', load: () => import('./chapters/01-the-line-below') },
    { slug: 'legb', title: 'LEGB: four places to look', load: () => import('./chapters/02-legb') },
    { slug: 'compile-time', title: 'Decided before the code runs', load: () => import('./chapters/03-compile-time') },
    { slug: 'bytecode', title: 'Seeing it in bytecode', load: () => import('./chapters/04-bytecode') },
    { slug: 'global-nonlocal', title: 'global and nonlocal', load: () => import('./chapters/05-global-nonlocal') },
    { slug: 'class-bodies', title: 'Class bodies are not enclosing scopes', load: () => import('./chapters/06-class-bodies') },
    { slug: 'comprehensions', title: 'Comprehensions and loops', load: () => import('./chapters/07-comprehensions') },
    { slug: 'cheat-sheet', title: 'The interview answer', load: () => import('./chapters/08-cheat-sheet') },
  ],
});
