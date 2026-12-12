import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.dp-string-partition',
  title: 'Word break and palindrome DP',
  assumes: 'Python 3; 1D DP (state and transition); hash sets',
  chapters: [{ slug: 'reachable-cuts', title: 'Reachable cuts', load: () => import('./chapters/01-reachable-cuts') }],
});
