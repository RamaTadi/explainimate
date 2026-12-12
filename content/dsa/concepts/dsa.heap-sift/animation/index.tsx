import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.heap-sift',
  title: 'Insert and extract: sift up and sift down',
  assumes: 'Python 3; heapq module; a min-heap stored in an array',
  chapters: [{ slug: 'sift-up-and-down', title: 'Sift up and sift down', load: () => import('./chapters/01-sift-up-and-down') }],
});
