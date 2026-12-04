import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.eq-and-hash',
  title: '__eq__ and __hash__',
  assumes: 'Python 3',
  chapters: [{ slug: 'equal-objects-equal-hashes', title: 'Equal objects, equal hashes', load: () => import('./chapters/01-equal-objects-equal-hashes') }],
});
