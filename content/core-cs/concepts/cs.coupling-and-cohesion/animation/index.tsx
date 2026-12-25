import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.coupling-and-cohesion',
  title: 'Coupling and cohesion',
  assumes: 'Python 3 classes and objects',
  chapters: [{ slug: 'untangle', title: 'Untangle the classes', load: () => import('./chapters/01-untangle') }],
});
