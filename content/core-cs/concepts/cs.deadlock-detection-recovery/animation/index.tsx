import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.deadlock-detection-recovery',
  title: 'Deadlock detection and recovery',
  assumes: 'Threads or database transactions waiting on locks',
  chapters: [{ slug: 'find-the-cycle', title: 'Find the cycle, break it', load: () => import('./chapters/01-find-the-cycle') }],
});
