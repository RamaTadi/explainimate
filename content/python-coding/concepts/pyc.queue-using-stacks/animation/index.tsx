import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.queue-using-stacks',
  title: "Build a queue from two stacks",
  assumes: 'Python 3',
  chapters: [{ slug: 'walkthrough', title: "Build a queue from two stacks", load: () => import('./chapters/01-walkthrough') }],
});
