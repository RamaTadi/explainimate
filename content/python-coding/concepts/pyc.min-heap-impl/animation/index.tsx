import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.min-heap-impl',
  title: "Write a min-heap from scratch",
  assumes: 'Python 3',
  chapters: [{ slug: 'walkthrough', title: "Write a min-heap from scratch", load: () => import('./chapters/01-walkthrough') }],
});
