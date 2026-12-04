import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.composition-vs-inheritance',
  title: 'Composition vs inheritance',
  assumes: 'Python 3',
  chapters: [{ slug: 'is-a-or-has-a', title: 'Is-a or has-a', load: () => import('./chapters/01-is-a-or-has-a') }],
});
