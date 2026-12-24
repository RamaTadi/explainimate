import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.pythagorean-triplet',
  title: "Check whether a list contains a Pythagorean triplet",
  assumes: 'Python 3',
  chapters: [{ slug: 'walkthrough', title: "Check whether a list contains a Pythagorean triplet", load: () => import('./chapters/01-walkthrough') }],
});
