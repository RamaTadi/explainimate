import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.linked-list-cycle',
  title: "Detect whether a linked list has a cycle",
  assumes: 'Python 3',
  chapters: [{ slug: 'walkthrough', title: "Detect whether a linked list has a cycle", load: () => import('./chapters/01-walkthrough') }],
});
