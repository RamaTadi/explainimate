import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.bankers-algorithm',
  title: "Banker's algorithm",
  assumes: 'A general-purpose OS allocating several resource types',
  chapters: [{ slug: 'find-a-safe-order', title: 'Find a safe order', load: () => import('./chapters/01-find-a-safe-order') }],
});
