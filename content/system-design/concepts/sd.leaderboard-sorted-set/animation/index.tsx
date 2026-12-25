import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.leaderboard-sorted-set',
  title: 'Leaderboards with sorted sets',
  assumes: 'an in-memory key-value store with sorted sets, such as Redis',
  chapters: [{ slug: 'always-in-order', title: 'Always in order', load: () => import('./chapters/01-always-in-order') }],
});
