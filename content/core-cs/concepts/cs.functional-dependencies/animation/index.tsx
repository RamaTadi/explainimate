import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.functional-dependencies',
  title: 'Functional dependencies and closure',
  assumes: 'relational database theory',
  chapters: [{ slug: 'closure', title: 'Grow the closure until a key appears', load: () => import('./chapters/01-closure') }],
});
