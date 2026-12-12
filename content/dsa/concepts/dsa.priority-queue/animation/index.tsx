import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.priority-queue',
  title: 'Priority queue: the interface',
  assumes: 'Python 3; heapq module; a basic queue',
  chapters: [{ slug: 'most-urgent-first', title: 'Most urgent first', load: () => import('./chapters/01-most-urgent-first') }],
});
