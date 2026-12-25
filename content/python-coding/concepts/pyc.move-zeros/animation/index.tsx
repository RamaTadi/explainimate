import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.move-zeros',
  title: "Move all zeros to the end of a list",
  assumes: 'Python 3',
  chapters: [{ slug: 'walkthrough', title: "Move all zeros to the end of a list", load: () => import('./chapters/01-walkthrough') }],
});
