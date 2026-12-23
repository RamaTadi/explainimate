import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.two-phase-locking',
  title: 'Two-phase locking',
  assumes: 'a lock-based database scheduler (shared and exclusive locks)',
  chapters: [{ slug: 'grow-then-shrink', title: 'Grow, then shrink', load: () => import('./chapters/01-grow-then-shrink') }],
});
