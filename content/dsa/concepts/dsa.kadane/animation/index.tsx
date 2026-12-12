import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.kadane',
  title: 'Maximum subarray (Kadane)',
  assumes: 'Python 3; arrays and loops; Big-O notation',
  chapters: [{ slug: 'drop-the-negative-past', title: 'Drop the negative past', load: () => import('./chapters/01-drop-the-negative-past') }],
});
