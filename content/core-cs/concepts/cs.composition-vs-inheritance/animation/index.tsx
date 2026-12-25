import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.composition-vs-inheritance',
  title: 'Composition over inheritance',
  assumes: 'Python 3 classes and inheritance',
  chapters: [{ slug: 'plug-in-parts', title: 'Plug in parts', load: () => import('./chapters/01-plug-in-parts') }],
});
