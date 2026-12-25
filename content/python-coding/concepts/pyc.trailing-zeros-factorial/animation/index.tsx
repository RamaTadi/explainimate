import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.trailing-zeros-factorial',
  title: "Count the zeros at the end of n factorial",
  assumes: 'Python 3',
  chapters: [{ slug: 'count-the-fives', title: "Count the zeros at the end of n factorial", load: () => import('./chapters/01-count-the-fives') }],
});
