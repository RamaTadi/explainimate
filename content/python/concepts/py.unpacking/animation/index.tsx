import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.unpacking',
  title: "Unpacking and swapping values",
  assumes: 'Python 3',
  chapters: [{ slug: 'slide-into-names', title: "Values slide into names", load: () => import('./chapters/01-slide-into-names') }],
});
