import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.string-compression',
  title: "Compress a string by counting repeats",
  assumes: 'Python 3',
  chapters: [{ slug: 'walkthrough', title: "Compress a string by counting repeats", load: () => import('./chapters/01-walkthrough') }],
});
