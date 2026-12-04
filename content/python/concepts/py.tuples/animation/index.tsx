import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.tuples',
  title: "Tuples",
  assumes: 'Python 3',
  chapters: [{ slug: 'a-sealed-row', title: "A sealed row", load: () => import('./chapters/01-a-sealed-row') }],
});
