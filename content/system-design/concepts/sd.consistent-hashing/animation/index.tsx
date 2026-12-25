import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.consistent-hashing',
  title: 'Consistent hashing',
  assumes: 'hash partitioning across several servers',
  chapters: [{ slug: 'the-hash-ring', title: 'The hash ring', load: () => import('./chapters/01-the-hash-ring') }],
});
