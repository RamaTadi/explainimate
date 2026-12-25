import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.word-ladder',
  title: "Find the shortest word ladder between two words",
  assumes: 'Python 3',
  chapters: [{ slug: 'walkthrough', title: "Find the shortest word ladder between two words", load: () => import('./chapters/01-walkthrough') }],
});
