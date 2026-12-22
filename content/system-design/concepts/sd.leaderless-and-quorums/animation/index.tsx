import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.leaderless-and-quorums',
  title: 'Leaderless replication and quorums',
  assumes: 'a key-value store with three copies of every key',
  chapters: [{ slug: 'overlapping-quorums', title: 'Overlapping quorums', load: () => import('./chapters/01-overlapping-quorums') }],
});
