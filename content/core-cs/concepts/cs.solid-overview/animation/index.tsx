import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.solid-overview',
  title: 'SOLID at a glance',
  assumes: 'Python 3 classes, inheritance and composition',
  chapters: [{ slug: 'five-letters', title: 'Five letters', load: () => import('./chapters/01-five-letters') }],
});
