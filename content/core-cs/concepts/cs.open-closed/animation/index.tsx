import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.open-closed',
  title: 'O: Open/closed',
  assumes: 'Python 3 classes and polymorphism',
  chapters: [{ slug: 'add-a-shape', title: 'Add a shape', load: () => import('./chapters/01-add-a-shape') }],
});
