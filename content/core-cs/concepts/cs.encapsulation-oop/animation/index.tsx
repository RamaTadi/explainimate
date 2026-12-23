import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.encapsulation-oop',
  title: 'Encapsulation',
  assumes: 'Java-style access modifiers; Python marks internals with a leading underscore by convention',
  chapters: [{ slug: 'private-data-public-methods', title: 'Private data, public methods', load: () => import('./chapters/01-private-data-public-methods') }],
});
