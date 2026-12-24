import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.majority-element',
  title: "Find the majority element",
  assumes: 'Python 3',
  chapters: [{ slug: 'walkthrough', title: "Find the majority element", load: () => import('./chapters/01-walkthrough') }],
});
