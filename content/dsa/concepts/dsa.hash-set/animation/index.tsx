import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.hash-set',
  title: 'Hash set: membership and de-duplication',
  assumes: 'Python 3; how a hash map turns a key into a bucket',
  chapters: [{ slug: 'keys-only', title: 'Keys only', load: () => import('./chapters/01-keys-only') }],
});
