import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.hash-function',
  title: 'Hash functions: key to bucket index',
  assumes: 'arrays and indexing; the % (remainder) operator',
  chapters: [{ slug: 'key-to-bucket', title: 'From key to bucket', load: () => import('./chapters/01-key-to-bucket') }],
});
