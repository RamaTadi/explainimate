import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.f-strings',
  title: "f-strings and formatting",
  assumes: 'Python 3',
  chapters: [{ slug: 'filling-the-holes', title: "Filling the holes", load: () => import('./chapters/01-filling-the-holes') }],
});
