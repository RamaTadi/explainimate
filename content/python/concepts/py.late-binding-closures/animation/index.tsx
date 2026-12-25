import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.late-binding-closures',
  title: "Late-binding closures",
  assumes: 'Python 3',
  chapters: [{ slug: 'shared-cell', title: "Why every lambda sees the last value", load: () => import('./chapters/01-shared-cell') }],
});
