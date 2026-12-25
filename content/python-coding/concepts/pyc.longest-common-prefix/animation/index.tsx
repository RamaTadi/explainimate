import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.longest-common-prefix',
  title: "Find the longest common prefix of a list of words",
  assumes: 'Python 3',
  chapters: [{ slug: 'walkthrough', title: "Find the longest common prefix of a list of words", load: () => import('./chapters/01-walkthrough') }],
});
