import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.init-and-self',
  title: '__init__ and self',
  assumes: 'Python 3',
  chapters: [{ slug: 'filling-in-the-new-object', title: 'Filling in the new object', load: () => import('./chapters/01-filling-in-the-new-object') }],
});
