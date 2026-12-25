import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.two-sum',
  title: "Two Sum: find two numbers that add to a target",
  assumes: 'Python 3',
  chapters: [{ slug: 'look-up-the-partner', title: "Look up the partner instead of searching for it", load: () => import('./chapters/01-look-up-the-partner') }],
});
