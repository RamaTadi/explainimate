import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.operators',
  title: "Arithmetic, comparison and logical operators",
  assumes: 'Python 3',
  chapters: [{ slug: 'operators', title: "Maths, comparisons and logic", load: () => import('./chapters/01-operators') }],
});
