import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.design-hashmap-set',
  title: 'Implementing a hash map yourself',
  assumes: 'Python 3; chaining, load factor and rehashing',
  chapters: [{ slug: 'build-it', title: 'Build it', load: () => import('./chapters/01-build-it') }],
});
