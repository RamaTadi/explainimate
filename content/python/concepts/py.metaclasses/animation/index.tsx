import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.metaclasses',
  title: "Metaclasses and class creation",
  assumes: 'Python 3',
  chapters: [{ slug: 'class-builds-class', title: "Who builds a class?", load: () => import('./chapters/01-class-builds-class') }],
});
