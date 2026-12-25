import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.counting-inversions',
  title: 'Counting inversions with merge sort',
  assumes: 'merge sort and merging two sorted lists; Python',
  chapters: [{ slug: 'count-while-merging', title: 'Count while merging', load: () => import('./chapters/01-count-while-merging') }],
});
