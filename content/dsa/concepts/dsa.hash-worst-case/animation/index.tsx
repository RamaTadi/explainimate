import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.hash-worst-case',
  title: 'Why hash maps can degrade to O(n)',
  assumes: 'how a hash map uses buckets and chaining',
  chapters: [{ slug: 'one-crowded-bucket', title: 'One crowded bucket', load: () => import('./chapters/01-one-crowded-bucket') }],
});
