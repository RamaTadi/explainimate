import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.hash-collisions',
  title: 'Collisions: chaining and open addressing',
  assumes: 'how a hash map uses hash(key) % buckets',
  chapters: [{ slug: 'two-keys-one-bucket', title: 'Two keys, one bucket', load: () => import('./chapters/01-two-keys-one-bucket') }],
});
