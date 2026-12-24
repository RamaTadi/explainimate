import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.kth-largest',
  title: "Find the Kth largest element in an unsorted list",
  assumes: 'Python 3',
  chapters: [{ slug: 'keep-only-k', title: "Find the Kth largest element in an unsorted list", load: () => import('./chapters/01-keep-only-k') }],
});
