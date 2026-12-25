import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.is-vs-equals',
  title: "is vs == and id()",
  assumes: 'Python 3',
  chapters: [{ slug: 'same-value-or-same-object', title: "Same value or same object?", load: () => import('./chapters/01-same-value-or-same-object') }],
});
