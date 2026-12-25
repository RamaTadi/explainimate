import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.dunder-methods',
  title: 'Special methods and operator overloading',
  assumes: 'Python 3',
  chapters: [{ slug: 'operators-are-method-calls', title: 'Operators are method calls', load: () => import('./chapters/01-operators-are-method-calls') }],
});
