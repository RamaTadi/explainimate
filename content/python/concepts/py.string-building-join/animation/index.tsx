import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.string-building-join',
  title: "Why join beats += when building strings",
  assumes: 'Python 3',
  chapters: [{ slug: 'copy-once', title: "Copy everything, or copy once", load: () => import('./chapters/01-copy-once') }],
});
