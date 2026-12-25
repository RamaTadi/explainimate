import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.interface-segregation',
  title: 'I: Interface segregation',
  assumes: 'Python 3 classes and abstract base classes',
  chapters: [{ slug: 'split-the-fat-interface', title: 'Split the fat interface', load: () => import('./chapters/01-split-the-fat-interface') }],
});
