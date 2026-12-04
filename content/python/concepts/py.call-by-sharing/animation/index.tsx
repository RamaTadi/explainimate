import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.call-by-sharing',
  title: "Argument passing: call-by-sharing",
  assumes: 'Python 3',
  chapters: [{ slug: 'pass-by-assignment', title: "How arguments are passed", load: () => import('./chapters/01-pass-by-assignment') }],
});
