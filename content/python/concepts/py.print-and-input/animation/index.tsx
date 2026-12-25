import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.print-and-input',
  title: "print() and input()",
  assumes: 'Python 3',
  chapters: [{ slug: 'input-is-text', title: "input() always returns text", load: () => import('./chapters/01-input-is-text') }],
});
