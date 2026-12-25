import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.merge-sorted-lists',
  title: 'Merging two sorted lists',
  assumes: 'Python 3; linked-list nodes with value and next',
  chapters: [{ slug: 'take-the-smaller-head', title: 'Take the smaller head', load: () => import('./chapters/01-take-the-smaller-head') }],
});
