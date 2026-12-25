import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.roman-to-integer',
  title: "Convert a Roman numeral to an integer",
  assumes: 'Python 3',
  chapters: [{ slug: 'look-at-the-right-neighbour', title: "Convert a Roman numeral to an integer", load: () => import('./chapters/01-look-at-the-right-neighbour') }],
});
