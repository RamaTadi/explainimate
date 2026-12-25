import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.functools-partial',
  title: "functools.partial",
  assumes: 'Python 3',
  chapters: [{ slug: 'pre-fill-an-argument', title: "Pre-fill an argument", load: () => import('./chapters/01-pre-fill-an-argument') }],
});
