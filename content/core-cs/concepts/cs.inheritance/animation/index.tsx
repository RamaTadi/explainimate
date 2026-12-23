import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.inheritance',
  title: 'Inheritance',
  assumes: 'Python 3 classes; Java and C++ rules noted where they differ',
  chapters: [{ slug: 'parent-child-diamond', title: 'Parent, child and the diamond', load: () => import('./chapters/01-parent-child-diamond') }],
});
