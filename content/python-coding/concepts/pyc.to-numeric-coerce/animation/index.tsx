import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.to-numeric-coerce',
  title: "Turn a messy text column into numbers",
  assumes: 'Python 3',
  chapters: [{ slug: 'convert-or-mark-missing', title: "Turn a messy text column into numbers", load: () => import('./chapters/01-convert-or-mark-missing') }],
});
