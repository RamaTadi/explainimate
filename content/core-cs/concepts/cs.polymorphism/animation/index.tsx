import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.polymorphism',
  title: 'Polymorphism: compile-time vs runtime',
  assumes: 'Python 3 for runtime polymorphism; Java-style code for compile-time overloading',
  chapters: [{ slug: 'one-call-many-forms', title: 'One call, many forms', load: () => import('./chapters/01-one-call-many-forms') }],
});
