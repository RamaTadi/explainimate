import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.min-stack',
  title: 'Stack that returns the minimum in O(1)',
  assumes: 'Python 3; what a stack is',
  chapters: [{ slug: 'carry-the-minimum', title: 'Carry the minimum', load: () => import('./chapters/01-carry-the-minimum') }],
});
