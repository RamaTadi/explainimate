import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.fibonacci-n',
  title: "First n Fibonacci numbers",
  assumes: 'Python 3',
  chapters: [{ slug: 'two-variables', title: "Two variables that move along the sequence", load: () => import('./chapters/01-two-variables') }],
});
