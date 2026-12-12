import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.dp-on-trees',
  title: 'DP on trees',
  assumes: 'Python 3; recursion on binary trees and 1D DP',
  chapters: [{ slug: 'take-or-skip', title: 'Take or skip, from the leaves up', load: () => import('./chapters/01-take-or-skip') }],
});
