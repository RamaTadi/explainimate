import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.product-except-self',
  title: "Product of every other number, without division",
  assumes: 'Python 3',
  chapters: [{ slug: 'left-times-right', title: "What is before it, times what is after it", load: () => import('./chapters/01-left-times-right') }],
});
