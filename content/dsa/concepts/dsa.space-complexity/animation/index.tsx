import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.space-complexity',
  title: 'Space complexity and auxiliary space',
  assumes: 'what Big-O means; Python lists and loops',
  chapters: [{ slug: 'extra-memory', title: 'Count the extra boxes', load: () => import('./chapters/01-extra-memory') }],
});
