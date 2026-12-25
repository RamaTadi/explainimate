import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.swap-without-temp',
  title: "Swap two numbers without a third variable",
  assumes: 'Python 3',
  chapters: [{ slug: 'two-ways-to-swap', title: "Swap two numbers without a third variable", load: () => import('./chapters/01-two-ways-to-swap') }],
});
